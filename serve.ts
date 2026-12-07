// serve.ts — a tiny static server for play-testing the game locally.
// Serves game/ at http://localhost:8080 so the page loads exactly as a
// static host would serve it. Node 22, standard library only.
//
//   node serve.ts
//   node serve.ts 8123        (another port)

import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const PORT = Number(process.argv[2] ?? 8080);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  const file = resolve(join(ROOT, normalize(path)));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('forbidden');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file)
    .on('error', () => {
      res.writeHead(404);
      res.end('not found');
    })
    .pipe(res);
});

server.listen(PORT, () => {
  console.log(`Serving game/ at http://localhost:${PORT} — open it in a desktop browser to play.`);
});
