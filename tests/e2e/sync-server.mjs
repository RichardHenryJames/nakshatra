// Test-only: serves the backup-enabled build and the real backup service with an in-memory store.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createBackupService, memoryStore } from '../../api/src/lib/backup.mjs';

const root = join(import.meta.dirname, '..', '..', 'dist-sync');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
const store = memoryStore();
const handle = createBackupService({ store, limitPerMinute: 1000 });

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/__backups') {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    return response.end(JSON.stringify([...store.items.values()].map((i) => i.record.version)));
  }
  const match = url.pathname.match(/^\/api\/backup\/(.+)$/);
  if (match) {
    let body = '';
    for await (const chunk of request) body += chunk;
    const reply = await handle({ method: request.method, id: match[1], key: request.headers['x-backup-key'], body });
    response.writeHead(reply.status, { 'Content-Type': 'application/json' });
    return response.end(reply.body ? JSON.stringify(reply.body) : undefined);
  }
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
  let file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(4174);
