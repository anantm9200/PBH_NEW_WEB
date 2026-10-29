import fs from 'node:fs/promises';
import path from 'node:path';

// Only public, published Sanity content belongs in the sitemap.
const site = 'https://www.purplebluehouse.com';
const basePaths = ['/', '/work', '/services', '/about', '/journal', '/contact', '/method', '/story', '/team', '/terms', '/cookie-policy', '/service-detail/bb', '/service-detail/sas', '/service-detail/stc'];
const slug = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escapeXml = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
async function query(groq) {
  const url = new URL('https://5nzj8z3i.api.sanity.io/v2024-05-27/data/query/production');
  url.searchParams.set('query', groq);
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error('Sanity query failed: HTTP ' + res.status);
  const payload = await res.json();
  if (!Array.isArray(payload.result)) throw new Error('Unexpected Sanity response');
  return payload.result;
}
const cases = await query('*[_type == "caseStudy" && !(_id in path("drafts.**")) && defined(client) && client != ""]{id,client}');
const articles = await query('*[_type == "journalArticle" && !(_id in path("drafts.**")) && defined(title) && title != ""]{id,"slug":slug.current,title}');
if (!cases.length || !articles.length) throw new Error('Empty content inventory; sitemap generation aborted');
const urls = new Set(basePaths);
for (const cs of cases) {
  const id = slug(cs.client) === 'arise-ventures' ? 'arise-ventures' : (cs.id || slug(cs.client));
  if (!id || id.includes('/')) throw new Error('Invalid case-study ID for ' + cs.client);
  urls.add('/work/' + encodeURIComponent(id));
}
for (const article of articles) {
  const id = article.id || article.slug;
  if (!id || id.includes('/')) throw new Error('Invalid article ID for ' + article.title);
  urls.add('/article/' + encodeURIComponent(id));
}
const sorted = [...urls].sort((a,b) => a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b));
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sorted.map(p => '  <url><loc>' + escapeXml(site+p) + '</loc></url>').join('\n') + '\n</urlset>\n';
await fs.mkdir(path.join(process.cwd(), 'dist'), {recursive:true});
await fs.writeFile(path.join(process.cwd(), 'dist', 'sitemap.xml'), xml, 'utf8');
console.log('Generated sitemap for ' + sorted.length + ' published URLs');
