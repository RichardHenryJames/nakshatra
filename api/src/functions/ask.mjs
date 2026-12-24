import { app } from '@azure/functions';
import { MAX_ASK_BODY, createAskService } from '../lib/ask.mjs';
import { blobStore } from '../lib/blobStore.mjs';
import { clientAddress, corsHeaders, readCapped } from '../lib/request.mjs';

let service;
const askService = () => (service ??= createAskService({
  env: process.env,
  reports: process.env.BACKUP_STORAGE_CONNECTION ? blobStore(process.env.BACKUP_STORAGE_CONNECTION, 'reports') : undefined,
}));

function endpoint(run) {
  return async (request, context) => {
    const headers = corsHeaders(request.headers.get('origin'));
    if (request.method === 'OPTIONS') {
      return {
        status: 204,
        headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
      };
    }
    // A JSON type forces a CORS check, so other websites cannot post questions on a visitor's behalf.
    if (request.method === 'POST' && !request.headers.get('content-type')?.startsWith('application/json')) {
      return { status: 415, headers, jsonBody: { error: 'Send JSON' } };
    }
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
  methods: ['GET', 'POST', 'OPTIONS'],
  authLevel: 'anonymous',
  route: 'ask',
  handler: endpoint(async (request, client) => (request.method === 'GET'
    ? { status: 200, body: { ready: askService().ready() } }
    : askService().ask({ text: await readCapped(request.body, MAX_ASK_BODY), client }))),
});

app.http('report', {
  methods: ['POST', 'OPTIONS'],
  authLevel: 'anonymous',
  route: 'report',
  handler: endpoint(async (request, client) => askService().report({ text: await readCapped(request.body, MAX_ASK_BODY), client })),
});
