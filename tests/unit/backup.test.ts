import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error plain ES module without type declarations
import { createBackupService, MAX_BODY, memoryStore } from '../../api/src/lib/backup.mjs';
// @ts-expect-error plain ES module without type declarations
import { allowedCaller, clientAddress, readCapped } from '../../api/src/lib/request.mjs';
import { createRecoveryCode, normalizeCode } from '../../src/cloud/code';
import { defaultData, type AppData } from '../../src/state/model';
import { reducer } from '../../src/state/store';

const ID = 'a'.repeat(32);
const KEY = 'b'.repeat(64);
const payload = { iv: 'AAAAAAAAAAAAAAAA', data: 'c2VjcmV0' };
const put = (version: number, extra = {}) => ({ method: 'PUT', id: ID, key: KEY, body: JSON.stringify({ version, payload, ...extra }) });

const data: AppData = {
  ...defaultData('en'),
  profiles: [{
    id: 'me', name: 'Asha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact',
    place: { name: 'Patna', country: 'India', lat: 25.6, lon: 85.1, tz: 'Asia/Kolkata' },
  }],
  activeProfileId: 'me',
};

// The client reads the endpoint when it loads, so each test imports it with the service in place.
async function client(handle: ReturnType<typeof createBackupService>) {
  vi.resetModules();
  vi.stubEnv('VITE_SYNC_ENDPOINT', '/api');
  vi.stubGlobal('fetch', async (url: string, init: { method: string; headers: Record<string, string>; body?: string }) => {
    // Anything but a plain-text POST would need a preflight, which the host refuses to the apps.
    if (init.method !== 'POST' || Object.keys(init.headers).join() !== 'Content-Type' || !init.headers['Content-Type'].startsWith('text/plain')) {
      throw new Error('Not a simple request');
    }
    const reply = await handle({ method: init.method, id: url.split('/').pop(), body: init.body });
    return new Response(reply.body ? JSON.stringify(reply.body) : null, { status: reply.status });
  });
  return import('../../src/cloud/backup');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('recovery codes', () => {
  it('are 100 random bits that survive being retyped', () => {
    const code = createRecoveryCode();
    expect(code).toMatch(/^([0-9A-HJKMNP-TV-Z]{5}-){3}[0-9A-HJKMNP-TV-Z]{5}$/);
    expect(createRecoveryCode()).not.toBe(code);
    expect(normalizeCode(code.toLowerCase().replace(/-/g, ' '))).toBe(code);
    expect(normalizeCode('OOOOO IIIII LLLLL 00000')).toBe('00000-11111-11111-00000');
    expect(normalizeCode('too short')).toBeNull();
  });
});

describe('end-to-end encryption', () => {
  it('only opens with the same code and never includes it', async () => {
    const { backupContent, seal, unseal } = await client(createBackupService({ store: memoryStore() }));
    const code = createRecoveryCode();
    const withBackup = { ...data, settings: { ...data.settings, cloudBackup: { code, version: 1, syncedAt: 0, hash: '' } } };
    expect(JSON.stringify(backupContent(withBackup))).not.toContain(code);
    const sealed = await seal(code, withBackup);
    expect(sealed.id).toMatch(/^[0-9a-f]{32}$/);
    expect(sealed.key).toMatch(/^[0-9a-f]{64}$/);
    expect(Buffer.from(sealed.payload.data, 'base64').toString('latin1')).not.toContain('Asha');
    expect(await unseal(code, sealed.payload, 'en')).toEqual(backupContent(withBackup));
    await expect(unseal(createRecoveryCode(), sealed.payload, 'en')).rejects.toThrow();
  });

  it('refuses a backup it cannot fully read, rather than restoring less', async () => {
    const { seal, unseal } = await client(createBackupService({ store: memoryStore() }));
    const code = createRecoveryCode();
    const future = { ...data, version: 2 } as unknown as AppData;
    await expect(unseal(code, (await seal(code, future)).payload, 'en')).rejects.toMatchObject({ reason: 'incompatible' });
  });

  it('notices real changes only', async () => {
    const { fingerprint } = await client(createBackupService({ store: memoryStore() }));
    const tagged = { ...data, generation: 3, settings: { ...data.settings, cloudBackup: { code: 'x', version: 9, syncedAt: 1, hash: 'y' } } };
    expect(fingerprint(tagged)).toBe(fingerprint(data));
    expect(fingerprint({ ...data, settings: { ...data.settings, chartStyle: 'south' } })).not.toBe(fingerprint(data));
  });
});

describe('backup client', () => {
  it('queues uploads so two at once never conflict, and reports a deletion elsewhere', async () => {
    const store = memoryStore();
    const { uploadBackup, deleteBackup, BackupError } = await client(createBackupService({ store }));
    const code = createRecoveryCode();
    const first = await uploadBackup(code, data, 0);
    // Both start from the same known version, as a manual and an automatic upload can.
    const [a, b] = await Promise.all([uploadBackup(code, data, first.version), uploadBackup(code, data, first.version)]);
    expect([a.version, b.version]).toEqual([first.version + 1, first.version + 2]);
    store.items.clear();
    await expect(uploadBackup(code, data, b.version)).rejects.toMatchObject({ reason: 'conflict', remote: 0 });
    expect((await uploadBackup(code, data, 0)).version).toBeGreaterThan(b.version);
    await deleteBackup(code);
    expect(store.items.size).toBe(0);
    expect(new BackupError('conflict').remote).toBe(0);
  });

  it('ignores replies that arrive after data was deleted', () => {
    const reset = reducer(data, { type: 'reset' });
    const restored = reducer(reset, { type: 'restore', data, generation: data.generation ?? 0 });
    expect(restored.profiles).toEqual([]);
    const stored = reducer(reset, { type: 'backupStored', code: 'c', version: 1, at: 1, hash: 'h', generation: data.generation ?? 0 });
    expect(stored.settings.cloudBackup).toBeUndefined();
    expect(reducer(data, { type: 'backupSynced', code: 'gone', version: 2, at: 1, hash: 'h' }).settings.cloudBackup).toBeUndefined();
    const fresh = reducer(data, { type: 'restore', data: { ...data, profiles: [] }, generation: data.generation ?? 0 });
    expect(fresh.profiles).toEqual([]);
  });
});

describe('backup service', () => {
  it('stores, returns and deletes a backup for the holder of its key only', async () => {
    const store = memoryStore();
    const handle = createBackupService({ store });
    expect(await handle({ method: 'GET', id: ID, key: KEY })).toMatchObject({ status: 404 });
    const created = await handle(put(0, { platform: 'android', app: '1.1.0' }));
    expect(created.status).toBe(200);
    expect(await handle({ method: 'GET', id: ID, key: KEY })).toMatchObject({ status: 200, body: { version: created.body.version, payload } });
    for (const method of ['GET', 'PUT', 'DELETE']) {
      expect(await handle({ method, id: ID, key: 'c'.repeat(64), body: '{}' })).toMatchObject({ status: 403 });
    }
    const { record } = await store.read(ID);
    expect(record.keyHash).not.toContain(KEY);
    expect(record).toMatchObject({ platform: 'android', app: '1.1.0' });
    expect(await handle({ method: 'DELETE', id: ID, key: KEY })).toMatchObject({ status: 204 });
    expect(await handle({ method: 'GET', id: ID, key: KEY })).toMatchObject({ status: 404 });
  });

  it('refuses stale writes, even against a re-created backup', async () => {
    let time = Date.UTC(2026, 0, 1);
    const handle = createBackupService({ store: memoryStore(), now: () => new Date((time += 1000)) });
    const { body: { version } } = await handle(put(0));
    expect(await handle(put(0))).toMatchObject({ status: 409, body: { version } });
    expect(await handle(put(version))).toMatchObject({ status: 200, body: { version: version + 1 } });
    await handle({ method: 'DELETE', id: ID, key: KEY });
    const again = await handle(put(0));
    expect(again.body.version).toBeGreaterThan(version + 1);
    expect(await handle(put(version))).toMatchObject({ status: 409 });
  });

  it('refuses bad input, oversized bodies, floods and too many new backups', async () => {
    let time = Date.UTC(2026, 0, 1);
    const handle = createBackupService({ store: memoryStore(), limitPerMinute: 8, maxNewPerDay: 1, now: () => new Date(time) });
    await handle(put(0));
    expect(await handle({ ...put(0), id: 'd'.repeat(32) })).toMatchObject({ status: 429 });
    expect(await handle({ method: 'PUT', id: ID, key: KEY, body: '{"version":2,"payload":{"iv":"x","data":"<>"}}' })).toMatchObject({ status: 400 });
    expect(await handle({ method: 'PUT', id: ID, key: KEY, body: 'x'.repeat(MAX_BODY + 1) })).toMatchObject({ status: 413 });
    expect(await handle({ method: 'GET', id: '../../etc', key: KEY })).toMatchObject({ status: 404 });
    expect(await handle({ method: 'GET', id: ID, key: '' })).toMatchObject({ status: 401 });
    const body = vi.fn(async () => '{}');
    expect(await handle({ method: 'PUT', id: ID, key: 'e'.repeat(64), body })).toMatchObject({ status: 403 });
    for (let i = 0; i < 100; i++) await handle({ method: 'PUT', id: ID, key: KEY, body });
    expect(body).toHaveBeenCalledTimes(1);
    // Refused requests are not counted, so the client is served again a minute later.
    time += 61_000;
    expect(await handle({ method: 'GET', id: ID, key: KEY })).toMatchObject({ status: 200 });
  });

  it('turns away other websites, not the site, the apps or non-browsers', () => {
    const from = (origin?: string, site?: string) => allowedCaller(new Headers({ ...(origin && { origin }), ...(site && { 'sec-fetch-site': site }) }));
    expect([from('https://localhost', 'cross-site'), from('app://nakshatra'), from('https://any.site', 'same-origin'), from()]).toEqual([true, true, true, true]);
    expect([from('https://evil.example', 'cross-site'), from('null')]).toEqual([false, false]);
  });

  it('identifies callers by the address Azure saw, not one they claim', () => {
    expect(clientAddress('6.6.6.6, 4.213.232.70:34172, 13.75.34.193:5512')).toBe('4.213.232.70');
    expect(clientAddress('4.213.232.67:35513, 13.75.34.193:12509')).toBe('4.213.232.67');
    expect(clientAddress('[2001:db8::1]:443, 13.75.34.193:1')).toBe('2001:db8::1');
    expect(clientAddress(null)).toBe('unknown');
  });

  it('stops reading a body past the limit', async () => {
    async function* chunks() {
      yield Buffer.from('abc');
      yield Buffer.from('def');
    }
    expect(await readCapped(chunks(), 6)).toBe('abcdef');
    expect(await readCapped(chunks(), 5)).toBeNull();
  });
});
