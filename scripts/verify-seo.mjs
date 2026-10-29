import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productionOrigin = 'https://www.purplebluehouse.com';
export function requestDocument(url, options = {}) {
  const target = new URL(url);
  return new Promise((resolve, reject) => {
    const request = (target.protocol === 'https:' ? httpsRequest : httpRequest)(target, { method: options.method || 'GET', headers: options.headers || {} }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('error', reject);
      response.on('end', () => resolve({ status: response.statusCode, location: response.headers.location, headers: Object.fromEntries(Object.entries(response.headers).map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : value])), html: Buffer.concat(chunks).toString('utf8') }));
    });
    request.setTimeout(20000, () => request.destroy(new Error(`Timed out: ${target.pathname}`)));
    request.on('error', reject);
    request.end();
  });
}
export const normalText = value => String(value || '').replace(/\s+/g, ' ').trim();
export function decodeHtml(value = '') {
  return value.replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, entity => {
    const key = entity.slice(1, -1).toLowerCase();
    if (key.startsWith('#')) return String.fromCodePoint(key[1] === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1)));
    return { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }[key];
  });
}
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
    .map(match => [match[1].toLowerCase(), decodeHtml(match[2] ?? match[3] ?? match[4])]));
}
const plainText = html => normalText(decodeHtml(html.replace(/<(?:script|style|noscript)\b[^>]*>[\s\S]*?<\/(?:script|style|noscript)>/gi, '').replace(/<[^>]+>/g, ' ')));
export function parseHtml(html) {
  const clean = html.replace(/<(?:script|style|noscript)\b[^>]*>[\s\S]*?<\/(?:script|style|noscript)>/gi, '');
  const main = clean.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(match => attributes(match[0]));
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(match => attributes(match[0]));
  const anchors = [...clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(match => ({ ...attributes(match[1]), text: plainText(match[2]) }));
  const schema = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => attributes(match[1]).type === 'application/ld+json').map(match => JSON.parse(match[2]));
  return {
    title: plainText(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''),
    descriptions: metas.filter(meta => meta.name?.toLowerCase() === 'description').map(meta => meta.content),
    canonicals: links.filter(link => link.rel?.toLowerCase().split(/\s+/).includes('canonical')).map(link => link.href),
    robots: metas.filter(meta => ['robots', 'googlebot'].includes(meta.name?.toLowerCase())).map(meta => meta.content || ''),
    headings: [...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(match => plainText(match[1])),
    mainText: plainText(main), bodyText: plainText(clean), anchors, schema,
  };
}

const screenshotRedirects = {
  '/contact-us': '/contact',
  '/case-studies/kanti-sweets': '/work/kanti-sweets',
  '/case-studies/observer-research-foundation': '/work/observer-research-foundation',
  '/case-studies/bellavita': '/work/bellavita',
  '/case-studies/best-innovation-university-and-world-forum-for-education': '/work/best-iu-and-world-forum-for-education',
  '/case-studies/firefox': '/work/firefox-and-lilfox',
  '/case-studies/leverage-edu': '/work/leverage-edu',
  '/case-studies/param-innovation': '/work/param-innovation',
  '/case-studies/american-chemical-society': '/work/american-chemical-society',
  '/case-studies/arise-ventures': '/work/arise-ventures',
  '/case-studies/sayre-therapeutics': '/work/sayre-therapeutics',
  '/case-studies/albatross-energetics': '/work/albatross-energetics',
  '/case-studies/kafe-57': '/work/kafe-57',
  '/case-studies/earthy-souls': '/work/earthy-souls',
};
const retiredPosts = ['/post/nature-s-rhythmic-cycle', '/post/mirror-mirror-on-the-wall-reflections-on-the-sheesh-mahal-and-science', '/post/science-and-bharatnatyam-perspectives-from-an-artist'];
const screenshotCurrent = ['/contact', '/journal', '/services', '/team', '/terms', '/about'];
const invalidPaths = ['/seo-verification-missing-page', '/work/no-such-project', '/article/no-such-article', '/service-detail/no-such-service', '/work/firefox-and-lilfox/extra', '/article/brand-communication-studio/extra', '/service-detail/bb/extra', '/_api/v1/access-tokens', '/api/seo-verification-missing-endpoint', '/assets/seo-verification-missing.js'];

export async function verifySeo({ origin = 'http://127.0.0.1:4173', directory = path.join(projectRoot, 'dist') } = {}) {
  const manifest = JSON.parse(await readFile(path.join(directory, 'seo-manifest.json'), 'utf8'));
  assert.equal(manifest.siteUrl, productionOrigin, 'Manifest must use the public canonical origin');
  const canonicalRoutes = manifest.routes.filter(route => route.indexable);
  const canonicalPaths = new Set(canonicalRoutes.map(route => route.path));
  assert.equal(canonicalPaths.size, canonicalRoutes.length, 'Canonical route paths must be unique');
  const summary = { origin, generatedAt: manifest.generatedAt, checkedAt: new Date().toISOString(), canonicalPages: [], redirects: [], missingPages: [], failures: [], screenshotCoverage: { redirectPaths: 14, retiredPosts: 3, currentPaths: 6, obsoleteEndpoint: 1, hostVariants: '3 host/scheme URLs: configuration checked; deployed edge behavior requires approved deployment' } };
  const check = (condition, message) => { if (!condition) summary.failures.push(message); };
  const request = (pathname, options = {}) => requestDocument(new URL(pathname, origin), options);
  const pages = new Map();
  const titles = new Map();
  for (const route of canonicalRoutes) {
    try {
      const response = await request(route.path);
      const document = parseHtml(response.html);
      check(response.status === 200, `${route.path}: expected HTTP 200, received ${response.status}`);
      check(/text\/html/i.test(response.headers['content-type'] || ''), `${route.path}: expected HTML`);
      check(document.title.length > 0, `${route.path}: missing title`);
      check(!titles.has(document.title), `${route.path}: duplicate title with ${titles.get(document.title)}`);
      titles.set(document.title, route.path);
      check(document.descriptions.length === 1 && !!document.descriptions[0], `${route.path}: require one nonempty description`);
      check(document.canonicals.length === 1 && document.canonicals[0] === productionOrigin + route.path, `${route.path}: incorrect canonical ${document.canonicals.join(', ')}`);
      check(!/noindex/i.test(document.robots.join(' ') + (response.headers['x-robots-tag'] || '')), `${route.path}: unexpected noindex`);
      check(document.headings.some(Boolean), `${route.path}: no H1 inside main in raw HTML`);
      check(document.mainText.length > 0, `${route.path}: no main body text without JavaScript`);
      if (route.expectedHeading) check(document.headings.some(heading => normalText(heading).toLowerCase() === normalText(route.expectedHeading).toLowerCase()), `${route.path}: wrong H1; expected ${route.expectedHeading}, found ${document.headings.join(' / ')}`);
      if (route.path === '/work/arise-ventures') {
        check(document.headings.some(heading => /arise ventures/i.test(heading)), 'Arise direct URL must identify Arise Ventures');
        check(!document.headings.some(heading => /snow leopard/i.test(heading)), 'Arise must not display the Snow Leopard fallback');
      }
      if (route.path === '/work/cs4') {
        check(document.headings.some(heading => /ega wellness/i.test(heading)), 'EGA direct URL must identify EGA Wellness');
        check(!/aero dynamics|aviation|novus fin/i.test(document.mainText), 'EGA must not contain inherited demo-client content');
      }
      if (route.path === '/work') check(/kanti sweets/i.test(document.mainText) && /firefox/i.test(document.mainText), 'Portfolio page must expose actual case study entries');
      check(document.schema.length === 1, `${route.path}: expected one deduplicated JSON-LD graph`);
      pages.set(route.path, document);
      summary.canonicalPages.push({ path: route.path, status: response.status, title: document.title, canonical: document.canonicals[0], headings: document.headings, mainTextLength: document.mainText.length, internalLinks: [] });
    } catch (error) { summary.failures.push(`${route.path}: ${error.message}`); }
  }
  for (const route of manifest.routes.filter(route => !route.indexable)) {
    const response = await request(route.path);
    const document = parseHtml(response.html);
    check(/noindex/i.test(document.robots.join(' ') + (response.headers['x-robots-tag'] || '')), `${route.path}: utility/missing page needs noindex`);
    if (route.clientOnly) check(!document.mainText, `${route.path}: client-only admin must not snapshot a dashboard`);
  }
  const sitemap = await request('/sitemap.xml');
  const sitemapUrls = [...sitemap.html.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map(match => decodeHtml(match[1].trim()));
  check(sitemap.status === 200, 'Sitemap must return 200');
  check(new Set(sitemapUrls).size === sitemapUrls.length, 'Sitemap contains duplicate URLs');
  check(sitemapUrls.length === canonicalPaths.size, `Sitemap has ${sitemapUrls.length} URLs, manifest has ${canonicalPaths.size}`);
  for (const url of sitemapUrls) check(url.startsWith(productionOrigin) && canonicalPaths.has(url.slice(productionOrigin.length)), `Unexpected sitemap URL ${url}`);
  for (const route of canonicalRoutes) check(sitemapUrls.includes(productionOrigin + route.path), `Sitemap missing ${route.path}`);
  const robots = await request('/robots.txt');
  check(robots.status === 200 && robots.html.includes(`Sitemap: ${productionOrigin}/sitemap.xml`), 'Robots must point to the canonical sitemap');
  check(!/^Disallow:\s*\/\s*$/mi.test(robots.html), 'Robots must not block all public content');
  const graph = new Map();
  const checkedLinks = new Map();
  for (const [source, document] of pages) {
    const outgoing = new Set();
    for (const anchor of document.anchors.filter(anchor => anchor.href)) {
      if (/^(?:javascript|data):/i.test(anchor.href)) { check(false, `${source}: unusable navigation href ${anchor.href}`); continue; }
      if (/^(?:mailto|tel):/i.test(anchor.href)) continue;
      let target;
      try { target = new URL(anchor.href, productionOrigin + source); } catch { check(false, `${source}: invalid href ${anchor.href}`); continue; }
      if (target.origin !== productionOrigin && target.origin !== new URL(origin).origin) continue;
      const destination = target.pathname;
      outgoing.add(destination);
      if (!checkedLinks.has(destination)) checkedLinks.set(destination, await request(destination));
      const result = checkedLinks.get(destination);
      check(result.status === 200, `${source}: internal href ${anchor.href} returns ${result.status}${result.location ? ` -> ${result.location}` : ''}`);
    }
    graph.set(source, outgoing);
    summary.canonicalPages.find(page => page.path === source).internalLinks = [...outgoing];
  }
  const depths = new Map([['/', 0]]);
  const queue = ['/'];
  for (let index = 0; index < queue.length; index++) for (const next of graph.get(queue[index]) || []) if (!depths.has(next)) { depths.set(next, depths.get(queue[index]) + 1); queue.push(next); }
  for (const route of canonicalRoutes) check(depths.has(route.path), `${route.path}: unreachable from home through ordinary anchor hrefs`);
  summary.discovery = { reachableCanonicalPages: canonicalRoutes.filter(route => depths.has(route.path)).length, depths: Object.fromEntries(depths) };
  for (const rule of manifest.redirects) {
    const result = await request(rule.source);
    const expected = new URL(rule.destination, origin).pathname;
    check([301, 308].includes(result.status) && result.location && new URL(result.location, origin).pathname === expected, `${rule.source}: expected permanent redirect to ${expected}; received ${result.status} ${result.location}`);
    const target = await request(expected);
    check(target.status === 200 && manifest.routes.some(route => route.path === expected && !route.clientOnly), `${rule.source}: destination is not a published 200 page`);
    summary.redirects.push({ source: rule.source, expected, status: result.status, location: result.location });
  }
  for (const [source, destination] of Object.entries(screenshotRedirects)) {
    const result = await request(source);
    check([301, 308].includes(result.status) && result.location && new URL(result.location, origin).pathname === destination, `Screenshot URL ${source} must redirect to verified identity ${destination}`);
  }
  for (const source of screenshotCurrent) check((await request(source)).status === 200, `Screenshot current URL ${source} must remain a real page`);
  for (const source of [...retiredPosts, ...invalidPaths]) {
    const result = await request(source);
    check([404, 410].includes(result.status), `${source}: expected a true missing/retired response, received ${result.status}`);
    if (/text\/html/.test(result.headers['content-type'] || '')) {
      const document = parseHtml(result.html);
      check(/not found/i.test(document.headings.join(' ')), `${source}: missing page must not display a homepage or unrelated case`);
      check(!document.canonicals.includes(productionOrigin + '/'), `${source}: missing page must not canonicalize to home`);
    }
    summary.missingPages.push({ path: source, status: result.status });
  }
  for (const source of ['/services/', '/work/arise-ventures/', '/services.html']) {
    const result = await request(source);
    const expected = source.endsWith('.html') ? source.slice(0, -5) : source.slice(0, -1);
    check([301, 308].includes(result.status) && result.location && new URL(result.location, origin).pathname === expected, `${source}: clean URL/slash consolidation failed`);
  }
  const config = JSON.parse(await readFile(path.join(projectRoot, 'vercel.json'), 'utf8'));
  check(config.cleanUrls === true && config.trailingSlash === false && !config.rewrites?.length, 'Production config must use real static pages rather than a SPA catchall');
  check(config.redirects.some(rule => rule.has?.some(condition => condition.type === 'host' && condition.value === 'purplebluehouse.com') && rule.destination === productionOrigin + '/:path*'), 'Production apex-to-www host redirect is missing');
  for (const host of ['purplebluehouse.com', 'pbh.invadecode.ai']) {
    const hostResult = await request('/services?source=host-check', { headers: { Host: host } });
    check([301, 308].includes(hostResult.status) && hostResult.location === productionOrigin + '/services?source=host-check', `${host}: host redirect must preserve path/query`);
  }
  summary.pass = summary.failures.length === 0;
  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const value = (flag, fallback) => args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback;
  const result = await verifySeo({ origin: value('--origin', 'http://127.0.0.1:4173'), directory: path.resolve(value('--dist', path.join(projectRoot, 'dist'))) });
  const output = value('--output', null);
  if (output) await writeFile(path.resolve(output), `${JSON.stringify(result, null, 2)}\n`);
  console.log(`${result.pass ? 'PASS' : 'FAIL'}: ${result.canonicalPages.length} canonical pages, ${result.redirects.length} redirects, ${result.missingPages.length} missing/retired paths; ${result.failures.length} failures.`);
  for (const failure of result.failures) console.error(`- ${failure}`);
  if (!result.pass) process.exitCode = 1;
}
