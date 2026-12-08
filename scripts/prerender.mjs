import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@sanity/client';
import puppeteer from 'puppeteer';
import * as queries from '../src/lib/sanityQueries.js';
import { getCanonicalRoutes, getLegacyRedirects, normalizePath, SITE_URL } from '../src/lib/seoRoutes.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const fail = (message) => { throw new Error(`[prerender] ${message}`); };
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const outputFile = route => path.join(output, route === '/' ? 'index.html' : `${decodeURIComponent(route.slice(1))}.html`);

const client = createClient({ projectId: '5nzj8z3i', dataset: 'production', apiVersion: '2024-05-27', useCdn: false, perspective: 'published', timeout: 45000, maxRetries: 2 });
const template = await readFile(path.join(output, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) fail('Run build:client before prerendering; index.html must be the fresh Vite shell.');

// One public, published query per exported content source. Never embed credentials,
// drafts, leads, or administrative API responses in public build artifacts.
const content = {};
const entries = Object.entries(queries).filter(([, query]) => typeof query === 'string');
for (let offset = 0; offset < entries.length; offset += 4) {
  await Promise.all(entries.slice(offset, offset + 4).map(async ([name, query]) => {
    const result = await client.fetch(query, {}, { perspective: 'published' });
    content[name] = result;
  }));
}
const bootstrap = Object.fromEntries(entries.map(([name, query]) => [query + JSON.stringify({}), content[name]]));
if (!Array.isArray(content.CASE_STUDIES_QUERY) || !content.CASE_STUDIES_QUERY.some(item => item?.client?.trim())) fail('Published case studies are unavailable; refusing an incomplete build.');
if (!Array.isArray(content.GET_JOURNAL_ARTICLES) || !content.GET_JOURNAL_ARTICLES.some(item => item?.id && item?.title)) fail('Published journal articles are unavailable; refusing an incomplete build.');
if (!content.GET_SITE_SETTINGS || !Object.keys(content.GET_SITE_SETTINGS).length) fail('Site settings are unavailable; refusing an incomplete build.');

const manifestInput = { caseStudies: content.CASE_STUDIES_QUERY, journalArticles: content.GET_JOURNAL_ARTICLES, routesInfo: content.GET_ROUTES_INFO };
const routes = getCanonicalRoutes(manifestInput);
const redirects = getLegacyRedirects(manifestInput);
const bootstrapSource = `window.__PBH_SANITY__=${safeJson(bootstrap)};\n`;
const digest = createHash('sha256').update(bootstrapSource).digest('hex').slice(0, 16);
const bootstrapPath = `/assets/content-${digest}.js`;
await writeFile(path.join(output, bootstrapPath), bootstrapSource);
const seededTemplate = template.replace('</head>', `<script src="${bootstrapPath}"></script>\n</head>`);
const clientOnlyPaths = new Set(['/build-my-brand-blueprint']);
const captureRoutes = [...routes.filter(route => !clientOnlyPaths.has(route.path)), { path: '/404', indexable: false }];
const knownPaths = new Set(captureRoutes.map(route => route.path));
const mimeTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

// The temporary capture server has a strict list of known page routes. Production
// uses clean static files and native 404 handling, never this server or a SPA catchall.
const server = createServer(async (request, response) => {
  try {
    const pathname = normalizePath(new URL(request.url, 'http://localhost').pathname);
    if (knownPaths.has(pathname)) {
      response.writeHead(200, { 'Content-Type': mimeTypes['.html'] });
      response.end(seededTemplate);
      return;
    }
    const filename = path.resolve(output, `.${decodeURIComponent(pathname)}`);
    if (!filename.startsWith(`${output}${path.sep}`)) { response.writeHead(404); response.end(); return; }
    const body = await readFile(filename);
    response.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filename)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

let launchOptions;
if (process.platform === 'linux' && process.env.VERCEL) {
  // Vercel's build image lacks desktop Chrome's shared libraries. This pinned
  // serverless browser includes the Linux libraries needed by the build host.
  const { default: chromium } = await import('@sparticuz/chromium');
  launchOptions = { executablePath: await chromium.executablePath(), headless: 'shell', args: chromium.args };
} else {
  const managedChrome = await Promise.resolve(puppeteer.executablePath()).catch(() => null);
  const executableCandidates = [process.env.PUPPETEER_EXECUTABLE_PATH, managedChrome, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
  const executablePath = executableCandidates.find(filename => existsSync(filename));
  if (!executablePath) { server.close(); fail('Chrome is unavailable. Run `npm run build:browser` before building.'); }
  launchOptions = { executablePath, headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] };
}

let browser;
const rendered = [];
try {
  browser = await puppeteer.launch(launchOptions);
  for (const route of captureRoutes) {
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.evaluateOnNewDocument(() => {
      window.__PBH_PRERENDER__ = true;
      // Reveal all already-rendered sections in the isolated capture browser.
      // Native scrolling repaints every animated section and is very expensive
      // on Vercel's software renderer. This override is never published to users.
      window.IntersectionObserver = class {
        constructor(callback, options = {}) {
          this.callback = callback;
          this.targets = new Set();
          this.root = options.root || null;
          this.rootMargin = options.rootMargin || '0px';
          this.thresholds = [options.threshold || 0].flat();
        }
        observe(target) {
          this.targets.add(target);
          queueMicrotask(() => {
            if (!this.targets.has(target)) return;
            const rect = target.getBoundingClientRect();
            this.callback([{ target, isIntersecting: true, isVisible: true, intersectionRatio: 1,
              boundingClientRect: rect, intersectionRect: rect, rootBounds: null, time: performance.now() }], this);
          });
        }
        unobserve(target) { this.targets.delete(target); }
        disconnect() { this.targets.clear(); }
        takeRecords() { return []; }
      };
      localStorage.setItem('pbh_cookie_consent_v1', JSON.stringify({ version: 1, analytics: false, functional: false, media: false, expiresAt: Date.now() + 86400000 }));
    });
    await page.setRequestInterception(true);
    page.on('request', request => {
      // Content has already been fetched. Third-party scripts and media are not
      // required to serialize text/link markup and must not submit analytics.
      if (!request.url().startsWith(origin)) request.abort().catch(() => {});
      else request.continue().catch(() => {});
    });
    await page.goto(`${origin}${route.path}`, { waitUntil: 'networkidle0', timeout: 45000 });
    try { await page.waitForFunction(minimumText => {
      const main = document.querySelector('main');
      return document.documentElement.dataset.pbhReady === 'true'
        && main?.querySelector('h1')
        && main.textContent.trim().length > minimumText
        && !main.querySelector('.animate-spin');
    }, { timeout: 30000 }, route.indexable ? 100 : 40); } catch (error) {
      const diagnostic = await page.evaluate(() => ({ title: document.title, heading: document.querySelector('main h1')?.textContent, text: document.querySelector('main')?.textContent?.length, ready: document.documentElement.dataset.pbhReady, spinner: Boolean(document.querySelector('main .animate-spin')) }));
      fail(`${route.path} did not render: ${JSON.stringify(diagnostic)}; ${pageErrors.join('; ')}; ${error.message}`);
    }
    // Allow reveal effects and counters to settle without repainting the entire
    // document through scrolling. Only this isolated browser sees every section.
    await new Promise(resolve => setTimeout(resolve, 3000));
    // A build has no visitor consent or completed challenge. Keep the original
    // Turnstile loader for real visitors, but never serialize challenge frames.
    await page.evaluate(() => {
      document.querySelectorAll('iframe').forEach(frame => frame.remove());
      // These controls are reinstated by React on mount; static forms must not send personal data through GET.
      document.querySelectorAll('form input, form textarea, form select, form button').forEach(control => control.disabled = true);
      document.querySelectorAll('script[data-pbh-analytics], script[src*="googletagmanager.com"], script[src*="google-analytics.com"]').forEach(script => script.remove());
      document.querySelectorAll('input[name="cf-turnstile-response"]').forEach(input => { input.value = ''; input.removeAttribute('value'); });
    });
    const result = await page.evaluate(() => ({
      title: document.title,
      headings: [...document.querySelectorAll('main h1')].map(element => element.textContent.trim().replace(/\s+/g, ' ')),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      robots: document.querySelector('meta[name="robots"]')?.content || '',
      textLength: document.querySelector('main')?.textContent.trim().length || 0,
      bodyText: document.querySelector('main')?.textContent || '',
      html: `<!doctype html>\n${document.documentElement.outerHTML}`,
    }));
    if (pageErrors.length) fail(`${route.path} threw a browser error: ${pageErrors.join('; ')}`);
    if (route.indexable && result.canonical !== `${SITE_URL}${route.path}`) fail(`${route.path} has incorrect canonical: ${result.canonical}`);
    if (route.indexable && /noindex/i.test(result.robots)) fail(`${route.path} unexpectedly has noindex.`);
    if (!route.indexable && !/noindex/i.test(result.robots)) fail(`${route.path} must have noindex.`);
    if (result.textLength < (route.indexable ? 80 : 40)) fail(`${route.path} has too little rendered content (${result.textLength} characters).`);
    if (route.expectedHeading && !result.headings.includes(route.expectedHeading.replace(/\s+/g, ' '))) fail(`${route.path} rendered a different identity: ${result.headings.join(' / ')}`);
    if (route.path === '/work/snow-leopard-trust') {
      const snow = content.CASE_STUDIES_QUERY.find(item => /snow leopard/i.test(item.client || ''));
      for (const member of snow?.teamCredits?.members || []) {
        if (member.name && !result.bodyText.includes(member.name)) fail(`Snow Leopard Trust credit missing: ${member.name}`);
      }
      console.log(`[prerender] Snow Leopard Trust: ${(snow?.teamCredits?.members || []).length} published credits verified.`);
    }
    rendered.push({ route, html: result.html, title: result.title, headings: result.headings });
    await page.close();
    console.log(`[prerender] ${rendered.length}/${captureRoutes.length} ${route.path}: ${result.textLength} characters, ${result.headings.length} headings`);
  }
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}

// Write only after every route passes. Failed builds never publish partial pages.
for (const { route, html } of rendered) {
  const filename = outputFile(route.path);
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, html);
  // Vite precompresses the initial empty shell; never publish those stale variants.
  await Promise.all([rm(`${filename}.gz`, { force: true }), rm(`${filename}.br`, { force: true })]);
}
const adminHtml = seededTemplate
  .replace(/<title>[^<]*<\/title>/, '<title>Administration | PurpleBlue House</title>')
  .replace(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi, '')
  .replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, '')
  .replace('</head>', '<meta name="robots" content="noindex, nofollow" />\n</head>');
await writeFile(path.join(output, 'admin.html'), adminHtml);
await writeFile(path.join(output, 'build-my-brand-blueprint.html'), adminHtml.replace('Administration | PurpleBlue House', 'Build Your Brand Scope | PurpleBlue House'));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.filter(route => route.indexable).map(route => `  <url><loc>${escapeHtml(SITE_URL + route.path)}</loc>${route.lastmod ? `<lastmod>${escapeHtml(route.lastmod)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
await writeFile(path.join(output, 'sitemap.xml'), sitemap);
await writeFile(path.join(output, 'seo-manifest.json'), `${JSON.stringify({ generatedAt: new Date().toISOString(), siteUrl: SITE_URL, routes: [...routes.map(route => clientOnlyPaths.has(route.path) ? {...route, clientOnly: true} : route), { path: '/404', indexable: false }, { path: '/admin', indexable: false, clientOnly: true }], redirects }, null, 2)}\n`);
console.log(`[prerender] Generated ${routes.length} public pages, native 404, admin noindex shell, and a complete sitemap.`);
