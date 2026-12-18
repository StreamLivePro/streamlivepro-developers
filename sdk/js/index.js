// StreamLive Pro API client. Zero dependencies, Node.js 18 or later (or any runtime with fetch).
// API reference: https://streamlivepro.io/developers/api?lang=en   OpenAPI: https://streamlivepro.io/openapi.json
import { randomUUID } from 'node:crypto';

export const DEFAULT_BASE_URL = 'https://streamlivepro.io/api/v1';

export class StreamLiveProError extends Error {
  constructor(status, body) {
    const e = (body && body.error) || {};
    super(`${status} ${e.code || 'error'}: ${e.message || 'request failed'}`);
    this.name = 'StreamLiveProError';
    this.status = status;
    this.code = e.code;
    this.type = e.type;
    this.requestId = e.request_id;
    this.docUrl = e.doc_url;
    this.body = body;
  }
}

export class StreamLivePro {
  /** @param {{ apiKey?: string, baseUrl?: string }} [opts] apiKey defaults to the SLP_API_KEY environment variable */
  constructor(opts = {}) {
    this.apiKey = opts.apiKey || (typeof process !== 'undefined' ? process.env.SLP_API_KEY : undefined);
    if (!this.apiKey) throw new Error('StreamLive Pro: pass { apiKey } or set SLP_API_KEY (create a key in Settings > Connected apps and API)');
    this.baseUrl = (opts.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
  }

  /** Low-level call. Writes that spend from the plan get an Idempotency-Key automatically unless you pass one. */
  async request(method, path, { body, query, idempotencyKey } = {}) {
    const url = new URL(this.baseUrl + path);
    for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    const headers = { Authorization: `Bearer ${this.apiKey}`, Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (method !== 'GET' && method !== 'DELETE') headers['Idempotency-Key'] = idempotencyKey || randomUUID();
    const res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    const text = await res.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text }; }
    if (!res.ok) throw new StreamLiveProError(res.status, json);
    return json;
  }

  account() { return this.request('GET', '/me'); }
  usage() { return this.request('GET', '/usage'); }
  connections() { return this.request('GET', '/connections'); }
  readiness() { return this.request('GET', '/readiness'); }
  listLives(query) { return this.request('GET', '/lives', { query }); }
  createLive(body, idempotencyKey) { return this.request('POST', '/lives', { body, idempotencyKey }); }
  endLive(id) { return this.request('POST', `/lives/${encodeURIComponent(id)}/end`); }
  listClips(query) { return this.request('GET', '/clips', { query }); }
  listPosts(query) { return this.request('GET', '/posts', { query }); }
  getPost(id) { return this.request('GET', `/posts/${encodeURIComponent(id)}`); }
  /** Publish now, or schedule with publish_at. body: { clip_id | upload_id, destination_ids, title, description?, publish_at? } */
  createPost(body, idempotencyKey) { return this.request('POST', '/posts', { body, idempotencyKey }); }
  /** Shorts from an ended live (live_id) or a finished upload (clip_id / upload_id). */
  makeShorts(body, idempotencyKey) { return this.request('POST', '/shorts', { body, idempotencyKey }); }
  getShortsJob(id) { return this.request('GET', `/shorts/${encodeURIComponent(id)}`); }
  analyticsSummary(query) { return this.request('GET', '/analytics/summary', { query }); }
  searchHelp(q) { return this.request('GET', '/help/search', { query: { q } }); }

  /** Upload a file in parts (Node.js). Returns the completed upload, with its clip_id. */
  async uploadFile(filePath, { contentType = 'video/mp4', filename } = {}) {
    const { open, stat } = await import('node:fs/promises');
    const { basename } = await import('node:path');
    const size = (await stat(filePath)).size;
    const up = await this.request('POST', '/uploads', { body: { size, content_type: contentType, filename: filename || basename(filePath) } });
    let urls = up.part_urls || [];
    const parts = [];
    const fh = await open(filePath, 'r');
    try {
      for (let n = 1; n <= up.parts_total; n++) {
        if (!urls.find((u) => u.part_number === n)) {
          const nums = Array.from({ length: Math.min(50, up.parts_total - n + 1) }, (_, i) => n + i);
          urls = (await this.request('POST', `/uploads/${up.id}/parts`, { body: { part_numbers: nums } })).part_urls;
        }
        const len = Math.min(up.part_size, size - (n - 1) * up.part_size);
        const buf = Buffer.alloc(len);
        await fh.read(buf, 0, len, (n - 1) * up.part_size);
        const r = await fetch(urls.find((u) => u.part_number === n).url, { method: 'PUT', body: buf });
        if (!r.ok) throw new Error(`upload part ${n}: HTTP ${r.status}`);
        parts.push({ part_number: n, etag: r.headers.get('etag') });
      }
    } finally { await fh.close(); }
    return this.request('POST', `/uploads/${up.id}/complete`, { body: { parts } });
  }
}

export default StreamLivePro;
