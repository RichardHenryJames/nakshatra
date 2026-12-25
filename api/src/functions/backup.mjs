import { app } from '@azure/functions';
import { MAX_BODY, createBackupService } from '../lib/backup.mjs';
import { blobStore } from '../lib/blobStore.mjs';
import { allowedCaller, clientAddress, corsHeaders, readCapped } from '../lib/request.mjs';

let service;
// Room for the {method, key, body} wrapper of a POST.
const MAX_REQUEST = MAX_BODY + 1024;

app.http('backup', {
  methods: ['GET', 'PUT', 'DELETE', 'POST'],
  authLevel: 'anonymous',
  route: 'backup/{id}',
  handler: async (request, context) => {
    const headers = corsHeaders(request.headers.get('origin'));
    if (!allowedCaller(request.headers)) return { status: 403, headers, jsonBody: { error: 'Not allowed' } };
    try {
      if (!process.env.BACKUP_STORAGE_CONNECTION) return { status: 503, headers, jsonBody: { error: 'Backup is not configured' } };
      service ??= createBackupService({ store: blobStore(process.env.BACKUP_STORAGE_CONNECTION) });
      if (Number(request.headers.get('content-length') ?? 0) > MAX_REQUEST) return { status: 413, headers, jsonBody: { error: 'Too large' } };
      const reply = await service({
        method: request.method,
        id: request.params.id,
        // Static Web Apps replaces the Authorization header, so the key travels in its own.
        key: request.headers.get('x-backup-key'),
        // Read only after the rate limit (and, for PUT, key) checks, and never beyond the size limit.
        body: ['PUT', 'POST'].includes(request.method) ? () => readCapped(request.body, MAX_REQUEST) : undefined,
        client: clientAddress(request.headers.get('x-forwarded-for')),
      });
      return { status: reply.status, headers, ...(reply.body ? { jsonBody: reply.body } : {}) };
    } catch (error) {
      context.error('Backup failed', error);
      return { status: 500, headers, jsonBody: { error: 'Backup failed' } };
    }
  },
});
