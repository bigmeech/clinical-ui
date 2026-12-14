import http from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const { UI_USERNAME, UI_PASSWORD, API_UPSTREAM, PORT = '8080' } = process.env;
if (!UI_USERNAME || !UI_PASSWORD || !API_UPSTREAM) throw new Error('UI_USERNAME, UI_PASSWORD and API_UPSTREAM are required');
const upstream = new URL(API_UPSTREAM);
if (upstream.protocol !== 'http:') throw new Error('API_UPSTREAM must use private HTTP networking');
const root = resolve('dist');
const expected = Buffer.from(`Basic ${Buffer.from(`${UI_USERNAME}:${UI_PASSWORD}`).toString('base64')}`);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const server = http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.url === '/healthz' && (req.method === 'GET' || req.method === 'HEAD')) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }
  const supplied = Buffer.from(req.headers.authorization || '');
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Clinical AI development", charset="UTF-8"' });
    return res.end('Authentication required');
  }
  if (req.url.startsWith('/api/')) {
    const headers = { ...req.headers, host: upstream.host };
    delete headers.authorization;
    const proxy = http.request({ hostname: upstream.hostname, port: upstream.port || 80, path: req.url, method: req.method, headers }, (response) => {
      res.writeHead(response.statusCode || 502, { ...response.headers, 'cache-control': 'no-store' });
      response.pipe(res);
    });
    proxy.setTimeout(180000, () => proxy.destroy(new Error('Upstream timeout')));
    proxy.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end('Backend unavailable'); });
    req.on('aborted', () => proxy.destroy());
    req.pipe(proxy);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    let info = await stat(file).catch(() => null);
    if (!info?.isFile()) {
      if (extname(pathname)) { res.writeHead(404); return res.end(); }
      file = resolve(root, 'index.html');
      info = await stat(file);
    }
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Content-Length': info.size });
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file);
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  } catch { res.writeHead(400); res.end('Invalid request'); }
});
server.listen(Number(PORT), () => console.log(`UI gateway listening on ${PORT}`));
