// A small server to look at the maps while you work on them: npm start [port]
// The styles carry their public address; here it is swapped for this one, so you always see your own files.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const PUBLIC = 'https://cdn.jsdelivr.net/gh/vaypoint-maps/stylized-maps@1';
const KINDS = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
};
const port = Number(process.argv[2] ?? 5390);
const maplibre = process.env.MAPLIBRE; // a folder with maplibre-gl, to work without the network

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\]|\.\.)+/, '');
  const file = maplibre && /^ml[/\\]/.test(path) ? join(maplibre, path.slice(3)) : join(process.cwd(), path || 'index.html');
  try {
    let body = await readFile(file);
    if (/^(styles[/\\].+|looks)\.json$/.test(path)) body = body.toString().replaceAll(PUBLIC, `http://localhost:${port}`);
    res.writeHead(200, { 'content-type': KINDS[extname(file)] ?? 'application/octet-stream', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'access-control-allow-origin': '*' });
    res.end('Not here');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
