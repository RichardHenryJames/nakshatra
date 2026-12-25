// Stores end-to-end encrypted backups. It never sees plaintext, names or recovery codes: only an
// unguessable id, a proof-of-ownership key (kept as a hash) and ciphertext.
import { createHash, timingSafeEqual } from 'node:crypto';

export const MAX_BODY = 1_500_000;
const ID = /^[0-9a-f]{32}$/;
const KEY = /^[0-9a-f]{64}$/;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const sha256 = (value) => createHash('sha256').update(value).digest();

function unwrap(text) {
  try {
    const { method, key, body } = JSON.parse(text);
    return { method, key, body };
  } catch {
    return {};
  }
}

/**
 * @param store read(id) → {record, etag} | null; write(id, record, etag) → false if changed meanwhile; remove(id).
 * @param maxNewPerDay caps new backups, so abuse cannot keep filling storage.
 */
export function createBackupService({ store, now = () => new Date(), limitPerMinute = 30, maxNewPerDay = 200 }) {
  const hits = new Map();
  const created = { day: '', count: 0 };

  // Best effort per instance: blunts scripted abuse without a shared cache.
  const limited = (client) => {
    const time = now().getTime();
    const recent = (hits.get(client) ?? []).filter((t) => time - t < 60_000);
    const over = recent.length >= limitPerMinute;
    if (!over) recent.push(time);
    hits.set(client, recent);
    if (hits.size > 10_000) hits.clear();
    return over;
  };

  const overDailyCreations = () => {
    const day = now().toISOString().slice(0, 10);
    if (created.day !== day) Object.assign(created, { day, count: 0 });
    return ++created.count > maxNewPerDay;
  };

  /**
   * @param body a string, or a function reading it (only called once the caller is allowed to write).
   * A POST carries {method, key, body} instead, so the apps can send "simple" requests (see request.mjs).
   */
  return async function handle({ method, id, key, body, client = 'unknown' }) {
    if (limited(client)) return { status: 429, body: { error: 'Too many requests' } };
    if (!ID.test(id ?? '')) return { status: 404, body: { error: 'Not found' } };
    if (method === 'POST') ({ method, key, body } = unwrap(typeof body === 'function' ? await body() : body));
    if (typeof key !== 'string' || !KEY.test(key)) return { status: 401, body: { error: 'Missing key' } };

    const existing = await store.read(id);
    if (existing && !timingSafeEqual(sha256(key), Buffer.from(existing.record.keyHash, 'hex'))) {
      return { status: 403, body: { error: 'Wrong key' } };
    }
    const record = existing?.record;

    if (method === 'GET') {
      if (!record) return { status: 404, body: { error: 'Not found' } };
      const { version, updatedAt, payload } = record;
      return { status: 200, body: { version, updatedAt, payload } };
    }

    if (method === 'DELETE') {
      if (record) await store.remove(id);
      return { status: 204 };
    }

    if (method !== 'PUT') return { status: 405, body: { error: 'Method not allowed' } };

    const text = typeof body === 'function' ? await body() : body;
    if (typeof text !== 'string' || text.length > MAX_BODY) return { status: 413, body: { error: 'Too large' } };
    let input;
    try {
      input = JSON.parse(text);
    } catch {
      return { status: 400, body: { error: 'Invalid JSON' } };
    }
    const { version, payload, app, platform } = input ?? {};
    const valid = Number.isInteger(version) && version >= 0
      && typeof payload?.iv === 'string' && payload.iv.length === 16 && BASE64.test(payload.iv)
      && typeof payload.data === 'string' && BASE64.test(payload.data);
    if (!valid) return { status: 400, body: { error: 'Invalid request' } };

    const current = record?.version ?? 0;
    if (version !== current) return { status: 409, body: { version: current, updatedAt: record?.updatedAt ?? null } };
    if (!record && overDailyCreations()) return { status: 429, body: { error: 'Daily limit reached' } };

    const time = now();
    const updatedAt = time.toISOString();
    const next = {
      keyHash: sha256(key).toString('hex'),
      // A new (or re-created) backup starts from the clock, so a stale device can never match it.
      version: record ? current + 1 : time.getTime(),
      createdAt: record?.createdAt ?? updatedAt,
      updatedAt,
      app: String(app ?? '').slice(0, 20),
      platform: String(platform ?? '').slice(0, 20),
      payload: { iv: payload.iv, data: payload.data },
    };
    if (!(await store.write(id, next, existing?.etag ?? null))) return { status: 409, body: { version: current } };
    return { status: 200, body: { version: next.version, updatedAt } };
  };
}

export function memoryStore() {
  const items = new Map();
  let tag = 0;
  return {
    items,
    read: async (id) => items.get(id) ?? null,
    write: async (id, record, etag) => {
      if ((items.get(id)?.etag ?? null) !== etag) return false;
      items.set(id, { record, etag: `"${++tag}"` });
      return true;
    },
    remove: async (id) => void items.delete(id),
  };
}
