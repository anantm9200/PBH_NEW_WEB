import { normalizeCaseStudyUrlId } from './caseStudyOrdering.js';

export const SITE_URL = 'https://www.purplebluehouse.com';

const CORE_PAGES = ['about', 'method', 'story', 'team', 'services', 'work', 'journal', 'contact', 'terms', 'privacy-policy', 'cookie-policy', 'build-my-brand-blueprint'];
const DETAIL_PAGES = { work: 'work-detail', article: 'article-detail', 'service-detail': 'service-detail' };

const decodeSegment = (segment) => {
  try { return decodeURIComponent(segment); } catch { return segment; }
};

// Preserve published IDs, including spaces, while encoding each segment once.
export function normalizePath(pathname = '/') {
  const path = String(pathname).split(/[?#]/, 1)[0];
  const segments = path.split('/').filter(Boolean).map(segment => encodeURIComponent(decodeSegment(segment)));
  return segments.length ? `/${segments.join('/')}` : '/';
}

export function resolveRoute(pathname = '/') {
  const path = normalizePath(pathname);
  if (path === '/' || path === '/home') return { page: 'home', data: null };
  if (path === '/assessment') return { page: 'build-my-brand-blueprint', data: null };
  const segments = path.slice(1).split('/').map(decodeSegment);
  if (segments.length === 1 && (CORE_PAGES.includes(segments[0]) || segments[0] === 'admin')) {
    return { page: segments[0], data: null };
  }
  if (segments.length === 2 && DETAIL_PAGES[segments[0]] && segments[1] && !segments[1].includes('/')) {
    return { page: DETAIL_PAGES[segments[0]], data: segments[1] };
  }
  return { page: 'not-found', data: null };
}

export function pathForPage(page = 'home', data = null) {
  if (page === 'home') return '/';
  if (page === 'assessment' || page === 'build-my-brand-blueprint') return '/build-my-brand-blueprint';
  if (page === 'not-found') return '/404';
  const prefix = page === 'work-detail' ? 'work' : page === 'article-detail' ? 'article' : page === 'service-detail' ? 'service-detail' : null;
  if (prefix) {
    const id = page === 'work-detail' && String(data) === 'Arise Ventures' ? 'arise-ventures' : String(data || '');
    return `/${prefix}/${encodeURIComponent(id)}`;
  }
  return normalizePath(`/${page}`);
}

const getLastmod = (document) => {
  const value = document?._updatedAt;
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? undefined : date.toISOString();
};

export function getCanonicalRoutes({ caseStudies = [], journalArticles = [], routesInfo = [] } = {}) {
  const routes = [{ path: '/', indexable: true }, ...CORE_PAGES.map(page => ({ path: `/${page}`, indexable: !['build-my-brand-blueprint','cookie-policy','privacy-policy'].includes(page) || (['cookie-policy','privacy-policy'].includes(page) && Boolean(process.env.VITE_POLICY_EFFECTIVE_DATE)) }))];
  caseStudies.filter(item => typeof item?.client === 'string' && item.client.trim()).forEach(item => {
    routes.push({ path: pathForPage('work-detail', normalizeCaseStudyUrlId(item)), indexable: true, lastmod: getLastmod(item), expectedHeading: item.client.trim() });
  });
  journalArticles.filter(item => item?.id && item?.title).forEach(item => {
    routes.push({ path: pathForPage('article-detail', item.id), indexable: true, lastmod: getLastmod(item), expectedHeading: item.title });
  });
  const services = Array.isArray(routesInfo) ? routesInfo : Object.values(routesInfo);
  const serviceIds = services.length ? services.map(item => item?.id).filter(Boolean) : ['BB', 'SAS', 'STC'];
  serviceIds.forEach(id => routes.push({ path: pathForPage('service-detail', String(id).toLowerCase()), indexable: true }));
  const seen = new Set();
  return routes.filter(route => {
    if (seen.has(route.path)) throw new Error(`Duplicate canonical route: ${route.path}`);
    seen.add(route.path);
    return true;
  });
}

const slugify = (value = '') => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Only redirect legacy pages with a known equivalent; retired posts remain 404.
export function getLegacyRedirects({ caseStudies = [], journalArticles = [] } = {}) {
  const redirects = [
    { source: '/latest', destination: '/work', permanent: true },
    { source: '/home', destination: '/', permanent: true },
    { source: '/assessment', destination: '/build-my-brand-blueprint', permanent: true },
    { source: '/contact-us', destination: '/contact', permanent: true },
    { source: '/services/brand-boulevard', destination: '/service-detail/bb', permanent: true },
    { source: '/services/sciart-saga', destination: '/service-detail/sas', permanent: true },
    { source: '/services/storytelling-corner', destination: '/service-detail/stc', permanent: true },
  ];
  caseStudies.filter(item => item?.client?.trim()).forEach(item => {
    const destination = pathForPage('work-detail', normalizeCaseStudyUrlId(item));
    const slug = slugify(item.client.trim());
    const legacySlugs = [slug];
    if (slug === 'firefox-and-lilfox') legacySlugs.push('firefox');
    if (slug === 'best-iu-and-world-forum-for-education') legacySlugs.push('best-innovation-university-and-world-forum-for-education');
    if (slug === 'india-s-leading-business-family') legacySlugs.push('leading-business-family');
    legacySlugs.forEach(legacy => redirects.push({ source: `/case-studies/${legacy}`, destination, permanent: true }));
    if (slug === 'arise-ventures') redirects.push({ source: '/work/Arise%20Ventures', destination, permanent: true });
    const readableAlias = `/work/${slug}`;
    if (normalizePath(readableAlias) !== destination) redirects.push({ source: readableAlias, destination, permanent: true });
    if (slug === 'india-s-leading-business-family') redirects.push({ source: '/work/leading-business-family', destination, permanent: true });
  });
  journalArticles.filter(item => item?.id && item?.slug).forEach(item => {
    const destination = pathForPage('article-detail', item.id);
    if (item.slug !== item.id) redirects.push({ source: pathForPage('article-detail', item.slug), destination, permanent: true });
  });
  return redirects;
}
