// Test-only: serves the build with cloud features, the real backup and Ask services (with an in-memory store
// and a fake model).
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createAskService } from '../../api/src/lib/ask.mjs';
import { createBackupService, memoryStore } from '../../api/src/lib/backup.mjs';

const root = join(import.meta.dirname, '..', '..', 'dist-sync');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
const store = memoryStore();
const handle = createBackupService({ store, limitPerMinute: 1000 });

const prompts = [];
const askService = createAskService({
  env: { GROQ_API_KEY: 'test', AI_PER_MINUTE: '1000' },
  fetchImpl: async (_url, init) => {
    prompts.push(JSON.parse(init.body).messages);
    const content = '**Your seventh house says the next two years are good for marriage.**\n\n**What your chart says**\n• **2029** is strong.\n\nNEXT: When should I start looking? | Will it be a love marriage?';
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }));
  },
});

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const json = (status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(body ? JSON.stringify(body) : undefined);
  };
  if (url.pathname === '/__backups') return json(200, [...store.items.values()].map((i) => i.record.version));
  if (url.pathname === '/__prompts') return json(200, prompts);
  let body = '';
  if (url.pathname.startsWith('/api/')) for await (const chunk of request) body += chunk;
  if (url.pathname === '/api/ask') {
    const reply = request.method === 'GET' ? { status: 200, body: { ready: askService.ready() } } : await askService.ask({ text: body, client: 'test' });
    return json(reply.status, reply.body);
  }
  const match = url.pathname.match(/^\/api\/backup\/(.+)$/);
  if (match) {
    const reply = await handle({ method: request.method, id: match[1], key: request.headers['x-backup-key'], body });
    return json(reply.status, reply.body);
  }
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
  let file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(4174);
