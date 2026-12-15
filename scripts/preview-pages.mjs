import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';

const base = process.env.PAGES_BASE_PATH ?? '/gitsop';
const port = Number(process.env.PORT ?? 3051);
const types = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

await stat('out/index.html');
createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const path = decodeURIComponent(url.pathname);
    if (path === base && base) return response.writeHead(301, { Location: base + '/' + url.search }).end();
    if (!path.startsWith(base + '/') || path.split('/').includes('..')) {
      return response.writeHead(404).end();
    }
    const file = join('out', path.slice(base.length), path.endsWith('/') ? 'index.html' : '');
    if ((await stat(file)).isDirectory()) {
      return response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
    }
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log('Static preview at http://127.0.0.1:' + port + base + '/');
});
