import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf' };

// This preview intentionally serves static build output, never the Vite SPA
// fallback. Unsupported edge rules fail visibly instead of pretending to pass.
export function matchSource(source, pathname) {
  if (source === '/:path*') return { path: pathname.slice(1) };
  if (source.endsWith('/(.*)')) return pathname.startsWith(source.slice(0, -4)) ? {} : null;
  if (source.includes(':') || source.includes('(')) throw new Error(`Unsupported preview source pattern: ${source}`);
  return source === pathname ? {} : null;
}

export async function createPreviewServer({ directory = path.join(projectRoot, 'dist'), config = null } = {}) {
  const output = await realpath(directory);
  const settings = config || JSON.parse(await readFile(path.join(projectRoot, 'vercel.json'), 'utf8'));
  if (settings.rewrites?.length) throw new Error('Static SEO preview refuses rewrites; verify any new rewrite explicitly.');
  const withinOutput = filename => filename === output || filename.startsWith(`${output}${path.sep}`);
  const existingFile = async filename => {
    if (!withinOutput(filename)) return null;
    try {
      const physical = await realpath(filename);
      return withinOutput(physical) && (await stat(physical)).isFile() ? physical : null;
    } catch { return null; }
  };
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://preview.local');
      const pathname = url.pathname;
      const decoded = decodeURIComponent(pathname);
      if (decoded.includes('\0') || decoded.split('/').includes('..')) {
        response.writeHead(400); response.end('Invalid path'); return;
      }
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405, { Allow: 'GET, HEAD' }); response.end('Static preview only'); return;
      }
      const redirect = (destination, status = 308) => {
        const target = new URL(destination, url);
        if (!target.search) target.search = url.search;
        const location = /^https?:\/\//.test(destination) ? target.href : `${target.pathname}${target.search}${target.hash}`;
        response.writeHead(status, { Location: location }); response.end();
      };
      if (settings.trailingSlash === false && pathname !== '/' && pathname.endsWith('/')) {
        redirect(pathname.replace(/\/+$/, '')); return;
      }
      for (const rule of settings.redirects || []) {
        const captures = matchSource(rule.source, pathname);
        if (!captures) continue;
        const has = rule.has || [];
        if (has.some(condition => condition.type !== 'host')) throw new Error('Preview only supports host conditions.');
        if (!has.every(condition => (request.headers.host || '').split(':')[0] === condition.value)) continue;
        redirect(rule.destination.replaceAll(':path*', captures.path || ''), rule.statusCode || (rule.permanent ? 308 : 307)); return;
      }
      let filename = path.resolve(output, `.${decoded}`);
      if (settings.cleanUrls && decoded.endsWith('.html') && await existingFile(filename)) {
        redirect(decoded === '/index.html' ? '/' : pathname.slice(0, -5)); return;
      }
      const isApi = /^\/(?:api|_api)(?:\/|$)/.test(decoded);
      let file = isApi ? null : await existingFile(filename);
      if (!file && !isApi && settings.cleanUrls && !path.extname(decoded)) file = await existingFile(`${filename}.html`);
      if (!file && !isApi && decoded === '/') file = await existingFile(path.join(output, 'index.html'));
      let status = 200;
      if (!file) { status = 404; file = isApi ? null : await existingFile(path.join(output, '404.html')); }
      const headers = { 'Content-Type': file ? types[path.extname(file)] || 'application/octet-stream' : 'text/plain; charset=utf-8' };
      for (const rule of settings.headers || []) {
        if (matchSource(rule.source, pathname)) for (const header of rule.headers || []) headers[header.key] = header.value;
      }
      response.writeHead(status, headers);
      response.end(request.method === 'HEAD' ? undefined : file ? await readFile(file) : 'Not found');
    } catch (error) {
      if (error instanceof URIError) { response.writeHead(400); response.end('Invalid path'); }
      else { response.writeHead(500); response.end('Preview configuration error'); console.error(error.message); }
    }
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const value = (flag, fallback) => args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback;
  const host = value('--host', '127.0.0.1');
  const port = Number(value('--port', '4173'));
  const server = await createPreviewServer({ directory: path.resolve(value('--dist', path.join(projectRoot, 'dist'))) });
  server.listen(port, host, () => console.log(`Static SEO preview: http://${host}:${server.address().port}`));
}
