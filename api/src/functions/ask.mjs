import { app } from '@azure/functions';
import { MAX_ASK_BODY, createAskService } from '../lib/ask.mjs';
import { blobStore } from '../lib/blobStore.mjs';
import { allowedCaller, clientAddress, corsHeaders, readCapped } from '../lib/request.mjs';

let service;
const askService = () => (service ??= createAskService({
  env: process.env,
  reports: process.env.BACKUP_STORAGE_CONNECTION ? blobStore(process.env.BACKUP_STORAGE_CONNECTION, 'reports') : undefined,
}));

function endpoint(run) {
  return async (request, context) => {
    const headers = corsHeaders(request.headers.get('origin'));
    // Stops other websites posting questions on a visitor's behalf (and spending the free quota).
    if (request.method === 'POST' && !allowedCaller(request.headers)) return { status: 403, headers, jsonBody: { error: 'Not allowed' } };
    try {
      const reply = await run(request, clientAddress(request.headers.get('x-forwarded-for')));
      return { status: reply.status, headers, ...(reply.body ? { jsonBody: reply.body } : {}) };
    } catch (error) {
      context.error('Ask failed', error.message);
      return { status: 500, headers, jsonBody: { error: 'Failed' } };
    }
  };
}

app.http('ask', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'ask',
  handler: endpoint(async (request, client) => (request.method === 'GET'
    ? { status: 200, body: { ready: askService().ready() } }
    : askService().ask({ text: await readCapped(request.body, MAX_ASK_BODY), client }))),
});

app.http('report', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'report',
  handler: endpoint(async (request, client) => askService().report({ text: await readCapped(request.body, MAX_ASK_BODY), client })),
});
