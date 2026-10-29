import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { normalizePath, pathForPage, resolveRoute, getCanonicalRoutes, getLegacyRedirects } from '../src/lib/seoRoutes.js';
import { getPageSeo, resolveContentHref } from '../src/lib/seo.js';
import { createPreviewServer } from '../scripts/preview-seo.mjs';
import { parseHtml, requestDocument } from '../scripts/verify-seo.mjs';

const cases = [
  { id: 'Arise Ventures', client: 'Arise Ventures', challenge: 'A venture capital identity built around backing bold founders.' },
  { id: 'cs4', client: 'EGA Wellness', challenge: 'Ayurveda and wellness communication for a modern audience.' },
  { id: 'firefox-and-lilfox', client: 'Firefox and LilFox' },
  { id: 'best-iu-and-world-forum-for-education', client: 'BEST IU and World Forum for Education' },
];
const articles = [{ id: 'article-id', slug: 'article-slug', title: 'A useful article', author: 'PurpleBlue House', date: '2026-07-24', excerpt: 'A practical article grounded in project work.' }];

test('Arise canonical slug and former encoded IDs preserve client identity during direct and back navigation', () => {
  assert.equal(pathForPage('work-detail', 'Arise Ventures'), '/work/arise-ventures');
  assert.deepEqual(resolveRoute('/work/arise-ventures'), { page: 'work-detail', data: 'Arise Ventures' });
  assert.equal(normalizePath('/work/Arise%20Ventures/?from=work#story'), '/work/Arise%20Ventures');
  assert.deepEqual(resolveRoute('/work/Arise%20Ventures'), { page: 'work-detail', data: 'Arise Ventures' });
  assert.deepEqual(resolveRoute('/work/Arise Ventures/'), { page: 'work-detail', data: 'Arise Ventures' });
});

test('unknown top-level paths, extra segments and encoded nested IDs never resolve to a homepage or valid detail', () => {
  for (const invalid of ['/missing-page', '/work/cs4/extra', '/article/article-id/extra', '/service-detail/bb/extra', '/work/foo%2Fbar', '/_api/v1/access-tokens']) {
    assert.equal(resolveRoute(invalid).page, 'not-found', invalid);
  }
});

test('missing detail metadata is noindex with 404 and no unrelated canonical; valid IDs keep exact identity', () => {
  for (const page of ['work-detail', 'article-detail', 'service-detail']) {
    const seo = getPageSeo({ page, data: 'does-not-exist', caseStudies: cases, journalArticles: articles });
    assert.equal(seo.status, 404, page);
    assert.match(seo.robots, /noindex/);
    assert.equal(seo.canonical, null);
  }
  const arise = getPageSeo({ page: 'work-detail', data: 'Arise Ventures', caseStudies: cases });
  assert.equal(arise.status, 200);
  assert.equal(arise.canonical, 'https://www.purplebluehouse.com/work/arise-ventures');
  assert.match(arise.title, /Arise Ventures/);
  assert.doesNotMatch(arise.title + arise.description, /Snow Leopard/);
  const ega = getPageSeo({ page: 'work-detail', data: 'cs4', caseStudies: cases });
  assert.match(ega.title + ega.description, /EGA Wellness/);
  assert.doesNotMatch(ega.title + ega.description, /Aero Dynamics|aviation/i);
});

test('manifest includes published content, filters empty documents and rejects colliding URLs', () => {
  const routes = getCanonicalRoutes({ caseStudies: [...cases, { id: 'empty', client: ' ' }], journalArticles: articles });
  assert(routes.some(route => route.path === '/work/arise-ventures'));
  assert(routes.some(route => route.path === '/article/article-id'));
  assert(routes.some(route => route.path === '/service-detail/sas'));
  assert(!routes.some(route => /empty|admin|assessment/.test(route.path)));
  assert.throws(() => getCanonicalRoutes({ caseStudies: [cases[0], cases[0]] }), /Duplicate canonical route/);
});

test('legacy redirects preserve real published identities and never guess retired post replacements', () => {
  const redirects = getLegacyRedirects({ caseStudies: cases, journalArticles: articles });
  const target = source => redirects.find(rule => rule.source === source)?.destination;
  assert.equal(target('/contact-us'), '/contact');
  assert.equal(target('/case-studies/arise-ventures'), '/work/arise-ventures');
  assert.equal(target('/case-studies/ega-wellness'), '/work/cs4');
  assert.equal(target('/case-studies/firefox'), '/work/firefox-and-lilfox');
  assert.equal(target('/case-studies/best-innovation-university-and-world-forum-for-education'), '/work/best-iu-and-world-forum-for-education');
  assert.equal(target('/article/article-slug'), '/article/article-id');
  assert(!redirects.some(rule => rule.source.startsWith('/post/')));
});

test('editorial links retain query/fragments and external destinations while rejecting active-content schemes', () => {
  const content = { caseStudies: cases, journalArticles: articles };
  assert.equal(resolveContentHref('/case-studies/arise-ventures?from=article#story', content), '/work/arise-ventures?from=article#story');
  assert.equal(resolveContentHref('/services/sciart-saga#scope', content), '/service-detail/sas#scope');
  assert.equal(resolveContentHref('https://example.org/research?q=brand#findings', content), 'https://example.org/research?q=brand#findings');
  assert.equal(resolveContentHref('mailto:studio@example.org', content), 'mailto:studio@example.org');
  assert.equal(resolveContentHref('/post/retired-topic', content), '/post/retired-topic');
  for (const unsafe of ['javascript:alert(1)', 'data:text/html,<h1>Hi</h1>', 'https://user:password@example.org/', '/path\nwith-control']) assert.equal(resolveContentHref(unsafe, content), null);
});

test('raw HTML verification reads visible semantic markup, not serialized bootstrap text', () => {
  const document = parseHtml(`<!doctype html><title>Identity &amp; Evidence</title><meta name="description" content="A &quot;real&quot; page"><link rel='canonical' href='https://www.purplebluehouse.com/work/Arise%20Ventures'><script>const fake='<h1>Wrong Client</h1><a href="/fake">Fake</a>';</script><script type="application/ld+json">{"@context":"https://schema.org","@graph":[]}</script><main><h1>Arise <em>Ventures</em></h1><p>Actual body.</p><a href="/work?filter=one&amp;sort=two">Projects</a></main>`);
  assert.equal(document.title, 'Identity & Evidence');
  assert.deepEqual(document.headings, ['Arise Ventures']);
  assert.equal(document.descriptions[0], 'A "real" page');
  assert.equal(document.anchors.length, 1);
  assert.equal(document.anchors[0].href, '/work?filter=one&sort=two');
  assert.equal(document.schema.length, 1);
  assert.doesNotMatch(document.mainText, /Wrong Client|Fake/);
});

test('static preview respects redirects, true 404s, encoded IDs, HEAD and API/asset exclusions', async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'pbh-seo-preview-'));
  const directory = path.join(temp, 'dist');
  await mkdir(path.join(directory, 'work'), { recursive: true });
  await writeFile(path.join(directory, 'index.html'), '<main><h1>Homepage</h1></main>');
  await writeFile(path.join(directory, 'services.html'), '<main><h1>Services</h1></main>');
  await writeFile(path.join(directory, '404.html'), '<meta name="robots" content="noindex"><main><h1>Page Not Found</h1></main>');
  await writeFile(path.join(directory, 'work', 'Arise Ventures.html'), '<main><h1>Arise Ventures</h1></main>');
  await writeFile(path.join(temp, 'outside.txt'), 'must never be served');
  await symlink(path.join(temp, 'outside.txt'), path.join(directory, 'leak.txt'));
  const server = await createPreviewServer({ directory, config: { cleanUrls: true, trailingSlash: false, redirects: [{ source: '/contact-us', destination: '/services', permanent: true }, { source: '/:path*', has: [{ type: 'host', value: 'purplebluehouse.com' }], destination: 'https://www.purplebluehouse.com/:path*', permanent: true }] } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); await rm(temp, { recursive: true, force: true }); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const get = (pathname, options = {}) => fetch(origin + pathname, { redirect: 'manual', ...options });
  let response = await get('/work/Arise%20Ventures');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Arise Ventures/);
  response = await get('/contact-us?from=old');
  assert.equal(response.status, 308); assert.equal(response.headers.get('location'), '/services?from=old');
  for (const alias of ['/services/', '/services.html']) {
    response = await get(alias); assert.equal(response.status, 308); assert.equal(response.headers.get('location'), '/services');
  }
  for (const missing of ['/work/not-real', '/article/not-real', '/service-detail/not-real', '/assets/not-real.js', '/leak.txt']) {
    response = await get(missing); assert.equal(response.status, 404, missing); assert.match(await response.text(), /Page Not Found/);
  }
  response = await get('/api/not-real'); assert.equal(response.status, 404); assert.doesNotMatch(await response.text(), /Homepage/);
  response = await get('/services', { method: 'HEAD' }); assert.equal(response.status, 200); assert.equal(await response.text(), '');
  const hostResponse = await requestDocument(origin + '/services?q=1', { headers: { Host: 'purplebluehouse.com' } });
  assert.equal(hostResponse.status, 308); assert.equal(hostResponse.location, 'https://www.purplebluehouse.com/services?q=1');
});

test('brand blueprint tool stays usable but is excluded from indexing and sitemap', () => {
  assert.match(getPageSeo({ page: 'build-my-brand-blueprint' }).robots, /noindex/);
  assert.equal(getCanonicalRoutes().find(route => route.path === '/build-my-brand-blueprint').indexable, false);
});
