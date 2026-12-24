import { app } from '@azure/functions';
import { MAX_BODY, createBackupService } from '../lib/backup.mjs';
import { blobStore } from '../lib/blobStore.mjs';
import { clientAddress, readCapped } from '../lib/request.mjs';

// The website calls /api on its own origin; the Android and desktop apps are cross-origin.
const ORIGINS = new Set((process.env.ALLOWED_ORIGINS ?? 'app://nakshatra,https://localhost').split(',').map((o) => o.trim()));

let service;

app.http('backup', {
  methods: ['GET', 'PUT', 'DELETE', 'OPTIONS'],
  authLevel: 'anonymous',
  route: 'backup/{id}',
  handler: async (request, context) => {
    const origin = request.headers.get('origin');
    const headers = {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(origin && ORIGINS.has(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
    };
    if (request.method === 'OPTIONS') {
      return {
        status: 204,
        headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, PUT, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, X-Backup-Key', 'Access-Control-Max-Age': '86400' },
      };
    }
    try {
      if (!process.env.BACKUP_STORAGE_CONNECTION) return { status: 503, headers, jsonBody: { error: 'Backup is not configured' } };
      service ??= createBackupService({ store: blobStore(process.env.BACKUP_STORAGE_CONNECTION) });
      if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return { status: 413, headers, jsonBody: { error: 'Too large' } };
      const reply = await service({
        method: request.method,
        id: request.params.id,
        // Static Web Apps replaces the Authorization header, so the key travels in its own.
        key: request.headers.get('x-backup-key'),
        // Read only after the rate limit and key checks, and never beyond the size limit.
        body: request.method === 'PUT' ? () => readCapped(request.body, MAX_BODY) : undefined,
        client: clientAddress(request.headers.get('x-forwarded-for')),
      });
      return { status: reply.status, headers, ...(reply.body ? { jsonBody: reply.body } : {}) };
    } catch (error) {
      context.error('Backup failed', error);
      return { status: 500, headers, jsonBody: { error: 'Backup failed' } };
    }
  },
});
