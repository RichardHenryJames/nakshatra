/** End-to-end encrypted backup: the server only ever sees ciphertext under an unguessable id. */
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { losesData, parseData, type AppData } from '../state/model';
import type { Lang } from '../oracle/engine';

const ENDPOINT = (import.meta.env.VITE_SYNC_ENDPOINT as string | undefined)?.replace(/\/+$/, '');
export const backupAvailable = !!ENDPOINT;

export type BackupFailure = 'notFound' | 'network' | 'server' | 'conflict' | 'tooLarge' | 'incompatible';

export class BackupError extends Error {
  constructor(readonly reason: BackupFailure, /** The server's version, for conflicts (0: deleted). */ readonly remote = 0) {
    super(reason);
  }
}

// Uploads and deletions run one at a time, so they never race each other.
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result.catch(() => {});
  return result;
}
/** Versions this device wrote, which the app state may not have caught up with yet. */
const written = new Map<string, number>();

const text = new TextEncoder();
const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function derive(code: string) {
  const material = await crypto.subtle.importKey('raw', text.encode(code.replace(/-/g, '')), 'HKDF', false, ['deriveBits', 'deriveKey']);
  const params = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: text.encode('nakshatra-backup-v1'), info: text.encode(info) });
  return {
    id: hex(await crypto.subtle.deriveBits(params('id'), material, 128)),
    key: hex(await crypto.subtle.deriveBits(params('auth'), material, 256)),
    cipher: await crypto.subtle.deriveKey(params('encrypt'), material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']),
  };
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const piped = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

/** Everything that gets backed up: the recovery code and local counters stay out. */
export function backupContent(data: AppData): AppData {
  const settings = { ...data.settings };
  delete settings.cloudBackup;
  const content = { ...data, settings };
  delete content.generation;
  return content;
}

/** FNV-1a: cheap change detection, not security. */
export function fingerprint(data: AppData): string {
  let hash = 0x811c9dc5;
  for (const c of JSON.stringify(backupContent(data))) hash = Math.imul(hash ^ c.codePointAt(0)!, 0x01000193);
  return (hash >>> 0).toString(16);
}

export async function seal(code: string, data: AppData): Promise<{ id: string; key: string; payload: { iv: string; data: string } }> {
  const { id, key, cipher } = await derive(code);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = await pipe(text.encode(JSON.stringify(backupContent(data))), new CompressionStream('gzip'));
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: text.encode(id) }, cipher, plain as BufferSource);
  return { id, key, payload: { iv: toBase64(iv), data: toBase64(new Uint8Array(sealed)) } };
}

export async function unseal(code: string, payload: { iv: string; data: string }, lang: Lang): Promise<AppData> {
  const { id, cipher } = await derive(code);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(payload.iv), additionalData: text.encode(id) }, cipher, fromBase64(payload.data));
  const json = new TextDecoder().decode(await pipe(new Uint8Array(plain), new DecompressionStream('gzip')));
  const parsed = parseData(json, lang);
  // A newer app may write data this version cannot fully read; restoring that would destroy it.
  if (losesData(json, parsed) || !parsed.profiles.length) throw new BackupError('incompatible');
  return backupContent(parsed);
}

interface Reply { status: number; body: Record<string, unknown> | null }

async function call(method: 'GET' | 'PUT' | 'DELETE', id: string, key: string, body?: object): Promise<Reply> {
  const url = `${ENDPOINT}/backup/${id}`;
  const headers: Record<string, string> = { 'X-Backup-Key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) };
  try {
    if (Capacitor.isNativePlatform()) {
      // Native HTTP is not bound by the WebView's cross-origin rules.
      const reply = await CapacitorHttp.request({ method, url, headers, data: body, connectTimeout: 15_000, readTimeout: 30_000 });
      return { status: reply.status, body: typeof reply.data === 'object' ? reply.data : null };
    }
    const reply = await fetch(url, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
    return { status: reply.status, body: reply.status === 204 ? null : await reply.json().catch(() => null) };
  } catch {
    throw new BackupError('network');
  }
}

function failure(status: number): BackupError {
  if (status === 403 || status === 404) return new BackupError('notFound');
  if (status === 409) return new BackupError('conflict');
  if (status === 413) return new BackupError('tooLarge');
  return new BackupError('server');
}

export interface Saved { version: number; at: number }

export function uploadBackup(code: string, data: AppData, knownVersion: number): Promise<Saved> {
  return exclusive(async () => {
    const { id, key, payload } = await seal(code, data);
    const version = Math.max(knownVersion, written.get(code) ?? 0);
    const reply = await call('PUT', id, key, { version, payload, app: __APP_VERSION__, platform: Capacitor.getPlatform() });
    if (reply.status === 409) {
      written.delete(code);
      throw new BackupError('conflict', Number(reply.body?.version) || 0);
    }
    if (reply.status !== 200 || typeof reply.body?.version !== 'number') throw failure(reply.status);
    written.set(code, reply.body.version);
    return { version: reply.body.version, at: Date.parse(String(reply.body.updatedAt)) || Date.now() };
  });
}

export async function fetchBackup(code: string, lang: Lang): Promise<Saved & { data: AppData }> {
  const { id, key } = await derive(code);
  const reply = await call('GET', id, key);
  if (reply.status !== 200 || !reply.body) throw failure(reply.status);
  const { version, updatedAt, payload } = reply.body as { version: number; updatedAt: string; payload: { iv: string; data: string } };
  try {
    return { version, at: Date.parse(updatedAt), data: await unseal(code, payload, lang) };
  } catch (error) {
    throw error instanceof BackupError ? error : new BackupError('server');
  }
}

/** The version on the server, or 0 when there is none. */
export async function remoteVersion(code: string): Promise<number> {
  const { id, key } = await derive(code);
  const reply = await call('GET', id, key);
  if (reply.status === 404) return 0;
  if (reply.status !== 200 || typeof reply.body?.version !== 'number') throw failure(reply.status);
  return reply.body.version;
}

export function deleteBackup(code: string): Promise<void> {
  // Queued behind any upload in flight, so it cannot recreate the copy afterwards.
  return exclusive(async () => {
    const { id, key } = await derive(code);
    const reply = await call('DELETE', id, key);
    if (reply.status !== 204 && reply.status !== 404) throw failure(reply.status);
    written.delete(code);
  });
}
