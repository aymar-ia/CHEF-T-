/**
 * Serveur statique local pour prévisualiser le build web (dist/).
 * Usage : bun run tools/serve.ts   →   http://127.0.0.1:8081
 * Sert les fichiers du build et retombe sur index.html (SPA).
 */
import { join, normalize, sep } from 'node:path';

const root = join(import.meta.dir, '..', 'dist');
const port = Number(process.env.PORT ?? 8081);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
};

function extOf(path: string): string {
  const index = path.lastIndexOf('.');
  return index === -1 ? '' : path.slice(index).toLowerCase();
}

const server = Bun.serve({
  port,
  hostname: '127.0.0.1',
  async fetch(request) {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';

    const filePath = normalize(join(root, pathname));
    if (!filePath.startsWith(root + sep) && filePath !== root) {
      return new Response('Forbidden', { status: 403 });
    }

    let file = Bun.file(filePath);
    if (!(await file.exists())) {
      file = Bun.file(join(root, 'index.html'));
    }

    const headers = new Headers();
    const type = MIME[extOf(filePath)];
    if (type) headers.set('content-type', type);
    headers.set('cache-control', 'no-store');

    return new Response(file, { headers });
  },
});

console.log(`Chef T — build servi sur http://127.0.0.1:${server.port}`);
