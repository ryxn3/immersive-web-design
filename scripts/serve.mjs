#!/usr/bin/env node
// Tiny static server with no dependencies. Needed because browsers block local .glb files and modules on file://.
// Usage: node serve.mjs [folder] [port]
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = await realpath(resolve(process.argv[2] ?? '.'));
const port = Number(process.argv[3] ?? 5173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm' };

createServer(async (req, res) => {
  try {
    let file = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    file = await realpath(file);
    if (file !== root && !file.startsWith(root + sep)) throw new Error('outside root');
    const { size } = await stat(file);
    const head = { 'content-type': types[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
    const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''); // video seeking needs ranges
    if (r && +r[1] < size) {
      const start = +r[1], end = r[2] ? Math.min(+r[2], size - 1) : size - 1;
      res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
      createReadStream(file, { start, end }).pipe(res);
    } else { res.writeHead(200, { ...head, 'content-length': size }); createReadStream(file).pipe(res); }
  } catch { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Serving ${root} at http://localhost:${port}`));
