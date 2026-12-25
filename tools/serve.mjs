// Preview the book on this computer:  node tools/serve.mjs   then open http://localhost:4173
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..'), port = process.env.PORT || 4173;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (/[\\/]$/.test(path)) path += 'index.html';
  const file = join(root, path);
  try {
    if (!file.startsWith(root)) throw 0;
    const body = await readFile(file);
    const head = { 'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' }, range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    if (!range) { res.writeHead(200, head).end(body); return; }
    const from = +range[1], to = Math.min(body.length - 1, range[2] ? +range[2] : body.length - 1);
    res.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1));
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`));
