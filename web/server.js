import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

// Serve only the pages and their data, gzipped once at startup.
const files = {
  '/index.html': 'text/html; charset=utf-8',
  '/free.html': 'text/html; charset=utf-8',
  '/solutions.json': 'application/json',
  '/daily.json': 'application/json',
};
const aliases = { '/': '/index.html', '/free': '/free.html' };
const cache = {};
for (const [path, type] of Object.entries(files)) {
  const body = readFileSync(join(import.meta.dirname, path));
  cache[path] = { type, body, gz: gzipSync(body) };
}

createServer((req, res) => {
  let path = new URL(req.url, 'http://x').pathname;
  path = aliases[path] || path;
  const f = cache[path];
  if (!f) { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return; }
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  res.writeHead(200, {
    'content-type': f.type,
    'cache-control': 'no-cache',
    vary: 'accept-encoding',
    ...(gz && { 'content-encoding': 'gzip' }),
  });
  res.end(gz ? f.gz : f.body);
}).listen(process.env.PORT || 3000);
