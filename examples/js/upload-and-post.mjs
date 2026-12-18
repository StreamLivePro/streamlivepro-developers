// Upload a video in parts, then publish it on channels.
// Node.js 18 or later, no packages:  SLP_API_KEY=... node upload-and-post.mjs talk.mp4 dest_a,dest_b "Title"
import { open, stat } from 'node:fs/promises';
import { basename } from 'node:path';
import { randomUUID } from 'node:crypto';

const API = 'https://streamlivepro.io/api/v1';
const KEY = process.env.SLP_API_KEY;
if (!KEY) throw new Error('set SLP_API_KEY to your StreamLive Pro API key');
const [file, dests, title] = process.argv.slice(2);
if (!file || !dests || !title) throw new Error('usage: node upload-and-post.mjs <video.mp4> <dest_a,dest_b> <title>');

async function api(method, path, body, idem) {
  const headers = { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
  if (idem) headers['Idempotency-Key'] = idem;
  const res = await fetch(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${json.error?.code}: ${json.error?.message}`);
  return json;
}

const size = (await stat(file)).size;
// 1. start: the plan storage and the size cap are checked before any byte moves
const up = await api('POST', '/uploads', { size, content_type: 'video/mp4', filename: basename(file) }, randomUUID());
const fh = await open(file, 'r');
const parts = [];
let urls = up.part_urls;
for (let n = 1; n <= up.parts_total; n++) {
  if (!urls.find((u) => u.part_number === n)) {
    const nums = Array.from({ length: Math.min(50, up.parts_total - n + 1) }, (_, i) => n + i);
    urls = (await api('POST', `/uploads/${up.id}/parts`, { part_numbers: nums })).part_urls;
  }
  const len = Math.min(up.part_size, size - (n - 1) * up.part_size);
  const buf = Buffer.alloc(len);
  await fh.read(buf, 0, len, (n - 1) * up.part_size);
  // 2. send: each part goes straight to its own URL, with no Authorization header
  const r = await fetch(urls.find((u) => u.part_number === n).url, { method: 'PUT', body: buf });
  if (!r.ok) throw new Error(`part ${n}: ${r.status}`);
  parts.push({ part_number: n, etag: r.headers.get('etag') });
}
await fh.close();
// 3. complete
const done = await api('POST', `/uploads/${up.id}/complete`, { parts }, randomUUID());
console.log('uploaded', done.clip_id);
// publish now on the chosen channels (add publish_at to schedule)
const post = await api('POST', '/posts', { clip_id: done.clip_id, destination_ids: dests.split(','), title }, randomUUID());
console.log(post.id, post.status, post.next || '');
