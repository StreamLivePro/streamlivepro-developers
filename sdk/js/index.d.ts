export declare const DEFAULT_BASE_URL: string;
export declare class StreamLiveProError extends Error {
  status: number; code?: string; type?: string; requestId?: string; docUrl?: string; body: unknown;
}
type Json = Record<string, any>;
export declare class StreamLivePro {
  constructor(opts?: { apiKey?: string; baseUrl?: string });
  request(method: string, path: string, opts?: { body?: Json; query?: Json; idempotencyKey?: string }): Promise<Json>;
  account(): Promise<Json>;
  usage(): Promise<Json>;
  connections(): Promise<Json>;
  readiness(): Promise<Json>;
  listLives(query?: Json): Promise<Json>;
  createLive(body: Json, idempotencyKey?: string): Promise<Json>;
  endLive(id: string): Promise<Json>;
  listClips(query?: Json): Promise<Json>;
  listPosts(query?: Json): Promise<Json>;
  getPost(id: string): Promise<Json>;
  createPost(body: Json, idempotencyKey?: string): Promise<Json>;
  makeShorts(body: Json, idempotencyKey?: string): Promise<Json>;
  getShortsJob(id: string): Promise<Json>;
  analyticsSummary(query?: Json): Promise<Json>;
  searchHelp(q: string): Promise<Json>;
  uploadFile(filePath: string, opts?: { contentType?: string; filename?: string }): Promise<Json>;
}
export default StreamLivePro;
