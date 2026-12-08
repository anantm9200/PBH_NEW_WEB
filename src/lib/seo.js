import { SITE_URL, normalizePath, pathForPage } from './seoRoutes.js';

export const SITE_ORIGIN = SITE_URL;
const SITE_NAME = 'PurpleBlue House';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg?v=2`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const PAGE_COPY = {
  home: ['PurpleBlue House | Breakthrough Brand Communication', 'PurpleBlue House combines brand strategy, identity, storytelling and communication design for innovation-led organisations.'],
  about: ['About PurpleBlue House | Brand Communication Studio', 'Learn about PurpleBlue House, its SciArt philosophy and approach to brand strategy, storytelling and communication design.'],
  method: ['The PBH Method | PurpleBlue House', 'Explore how PurpleBlue House moves from discovery and strategic alignment to route mapping, scope building and execution.'],
  story: ['Our Story | PurpleBlue House', 'Discover the story behind PurpleBlue House and the science-and-art approach that shapes its brand communication work.'],
  team: ['The Team | PurpleBlue House', 'Meet the strategists, designers and creative collaborators behind PurpleBlue House and its brand communication work.'],
  services: ['Brand Strategy, Storytelling & Design Services | PurpleBlue House', 'Explore Brand Boulevard, SciArt Saga and Storytelling Corner: PurpleBlue House services connecting brand strategy, identity and communication.'],
  work: ['Selected Work & Case Studies | PurpleBlue House', 'Explore PurpleBlue House projects across brand strategy, visual identity, science communication, campaigns and storytelling.'],
  journal: ['The Journal | Brand Strategy & SciArt | PurpleBlue House', 'Read PurpleBlue House perspectives on brand strategy, innovation communication, design and the SciArt approach.'],
  contact: ['Contact PurpleBlue House | Start a Brand Conversation', 'Contact PurpleBlue House to discuss your brand strategy, identity, storytelling or communication project.'],
  terms: ['Terms & Conditions | PurpleBlue House', 'Read the terms and conditions for using the PurpleBlue House website and its brand discovery tools.'],
  'privacy-policy': ['Privacy Policy | PurpleBlue House', 'How PurpleBlue House handles personal data and privacy enquiries.'],
  'cookie-policy': ['Cookie Policy | PurpleBlue House', 'Learn how the PurpleBlue House website uses cookies and how to manage your analytics cookie preferences.'],
  'build-my-brand-blueprint': ['Build Your Brand Scope & Blueprint | PurpleBlue House', 'Explore your brand needs and build a scope across strategy, identity and communication before a conversation with PurpleBlue House.'],
  assessment: ['Build Your Brand Scope & Blueprint | PurpleBlue House', 'Explore your brand needs and build a scope across strategy, identity and communication before a conversation with PurpleBlue House.'],
  admin: ['Administration | PurpleBlue House', 'PurpleBlue House administration.'],
};

const SERVICE_COPY = {
  bb: ['Brand Boulevard: Brand Strategy & Identity | PurpleBlue House', 'Explore Brand Boulevard: brand workshops, positioning, identity systems, design systems and brand touchpoints from PurpleBlue House.'],
  sas: ['SciArt Saga: Innovation Communication | PurpleBlue House', 'Explore SciArt Saga: innovation frameworks, product storytelling, experience strategy and go-to-market communication from PurpleBlue House.'],
  stc: ['Storytelling Corner: Campaigns & Content | PurpleBlue House', 'Explore Storytelling Corner: creative direction, campaign narratives, social strategy, website frameworks and event branding from PurpleBlue House.'],
};

const cleanText = (value) => {
  if (Array.isArray(value)) return value.map(cleanText).filter(Boolean).join(' ').trim();
  if (value && typeof value === 'object') {
    if (value.children) return cleanText(value.children);
    return cleanText(value.text);
  }
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#(?:39|x27);/gi, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
};

const summarise = (value, maxLength = 190) => {
  const text = cleanText(value);
  if (text.length <= maxLength) return text;
  const candidate = text.slice(0, maxLength - 1);
  const space = candidate.lastIndexOf(' ');
  return `${candidate.slice(0, space > maxLength * 0.65 ? space : candidate.length).replace(/[ ,;:]+$/, '')}…`;
};

const slugify = (value) => cleanText(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const itemSlug = (item) => typeof item?.slug === 'string' ? item.slug : item?.slug?.current;
const sameId = (value, id) => String(value ?? '') === String(id ?? '');
const serviceItems = (routesInfo) => Array.isArray(routesInfo) ? routesInfo : Object.values(routesInfo || {});

const safeWebUrl = (value) => {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim(), SITE_URL);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
};

// Use the displayed CMS article date when valid; never substitute the build time.
// Accept the formats already used by the site without guessing an invalid date.
const articleDate = (value) => {
  if (typeof value !== 'string') return undefined;
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  let match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
  if (!match) {
    const written = value.trim().match(/^([a-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})$/i);
    if (!written) return undefined;
    const month = months.indexOf(written[1].slice(0, 3).toLowerCase());
    if (month < 0) return undefined;
    match = [null, written[3], String(month + 1).padStart(2, '0'), written[2].padStart(2, '0')];
  }
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  const parsed = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === iso ? iso : undefined;
};

/** Resolve editorial links without guessing a destination for retired content. */
export function resolveContentHref(href, { caseStudies = [], journalArticles = [] } = {}) {
  if (typeof href !== 'string' || !href.trim() || /[\u0000-\u001f\u007f]/.test(href)) return null;
  const source = href.trim();
  if (/^#/.test(source)) return source;
  if (/^(mailto|tel):/i.test(source)) return source;
  let url;
  try { url = new URL(source, SITE_URL); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
  if (!['www.purplebluehouse.com', 'purplebluehouse.com'].includes(url.hostname.toLowerCase())) return url.href;

  let path = normalizePath(url.pathname);
  const aliases = {
    '/home': '/', '/latest': '/work', '/case-studies': '/work', '/contact-us': '/contact',
    '/assessment': '/build-my-brand-blueprint', '/work/Arise%20Ventures': '/work/arise-ventures',
    '/services/brand-boulevard': '/service-detail/bb',
    '/services/sciart-saga': '/service-detail/sas',
    '/services/storytelling-corner': '/service-detail/stc',
  };
  path = aliases[path] || path;
  const legacyCase = path.match(/^\/case-studies\/([^/]+)$/);
  if (legacyCase) {
    const legacySlug = legacyCase[1];
    const item = caseStudies.find(candidate => {
      const slug = slugify(candidate.client);
      const names = [slug, itemSlug(candidate), encodeURIComponent(String(candidate.id || ''))];
      if (slug === 'firefox-and-lilfox') names.push('firefox');
      if (slug === 'best-iu-and-world-forum-for-education') names.push('best-innovation-university-and-world-forum-for-education');
      return names.includes(legacySlug);
    });
    if (item?.id) path = pathForPage('work-detail', item.id);
  }
  const legacyArticle = path.match(/^\/post\/([^/]+)$/);
  if (legacyArticle) {
    const item = journalArticles.find(candidate => [String(candidate.id || ''), itemSlug(candidate)].includes(legacyArticle[1]));
    if (item?.id) path = pathForPage('article-detail', item.id);
  }
  return `${path}${url.search}${url.hash}`;
}

/** Pure metadata generation shared by the initial build and SPA navigation. */
export function getPageSeo({ page = 'home', data = null, pathname, caseStudies = [], journalArticles = [], routesInfo = {}, settings = {}, draftPolicies = true } = {}) {
  const item = page === 'work-detail' ? caseStudies.find(candidate => sameId(candidate.id, data))
    : page === 'article-detail' ? journalArticles.find(candidate => sameId(candidate.id, data)) : null;
  const serviceId = String(data || '').toLowerCase();
  const service = page === 'service-detail'
    ? serviceItems(routesInfo).find(candidate => String(candidate.id).toLowerCase() === serviceId) : null;
  const missingDetail = (['work-detail', 'article-detail'].includes(page) && !item)
    || (page === 'service-detail' && !service && !SERVICE_COPY[serviceId]);
  const apiPath = /^\/(?:_?api)(?:\/|$)/.test(String(pathname || ''));
  const notFound = page === 'not-found' || missingDetail || apiPath || (!PAGE_COPY[page] && !['work-detail', 'article-detail', 'service-detail'].includes(page));
  let [title, description] = PAGE_COPY[page] || ['Page Not Found | PurpleBlue House', 'The requested PurpleBlue House page could not be found.'];
  let image = DEFAULT_IMAGE;
  let contentImage = null;
  let ogType = 'website';
  let publishedAt;

  if (page === 'home') description = cleanText(settings.homeHeroSubtitle) || description;
  if (item && page === 'work-detail') {
    const client = cleanText(item.client);
    title = cleanText(item.seoTitle) || `${client} | PurpleBlue House Case Study`;
    const summary = [item.challenge, item.fullStory?.challenge, item.solution, item.overview]
      .map(cleanText).find(text => text.length > 35 && !/^loading\b/i.test(text));
    description = cleanText(item.metaDescription) || `${client}: ${summary || 'Explore the project, creative approach and work by PurpleBlue House.'}`;
    contentImage = safeWebUrl(item.bannerImage) || safeWebUrl(item.fullStory?.heroImg) || safeWebUrl(item.imageUrl);
  }
  if (item && page === 'article-detail') {
    title = cleanText(item.seoTitle) || `${cleanText(item.title)} | PurpleBlue House Journal`;
    description = cleanText(item.metaDescription) || cleanText(item.excerpt) || cleanText(item.body) || `Read ${cleanText(item.title)} in the PurpleBlue House Journal.`;
    contentImage = safeWebUrl(item.heroMedia?.imageUrl);
    ogType = 'article';
    publishedAt = articleDate(item.date);
  }
  if (page === 'service-detail' && !missingDetail) {
    const copy = SERVICE_COPY[serviceId];
    title = cleanText(service?.seoTitle) || copy?.[0] || `${cleanText(service?.title)} | PurpleBlue House Services`;
    description = cleanText(service?.metaDescription) || copy?.[1] || cleanText(service?.desc);
  }
  if (notFound) {
    title = 'Page Not Found | PurpleBlue House';
    description = 'The requested PurpleBlue House page could not be found.';
    contentImage = null;
    ogType = 'website';
  }

  image = contentImage || image;
  description = summarise(description);
  const canonical = notFound ? null : `${SITE_URL}${pathForPage(page, page === 'service-detail' ? serviceId : data)}`;
  const robots = (draftPolicies && ['cookie-policy','privacy-policy'].includes(page)) || notFound || ['admin', 'assessment', 'build-my-brand-blueprint'].includes(page) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const socialLinks = Object.values(settings.socialLinks || {}).map(safeWebUrl)
    .filter(url => url && !url.startsWith(SITE_URL));
  // This public company profile is verified independently; never infer offices,
  // awards, client outcomes or personal credentials in structured data.
  const sameAs = [...new Set(['https://www.linkedin.com/company/purpleblue-house', 'https://www.instagram.com/purpleblue.house/', ...socialLinks])];
  const organization = {
    '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/pbh-logo.png` }, sameAs,
  };
  if (cleanText(settings.contactEmail) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contactEmail)) organization.email = settings.contactEmail;
  if (cleanText(settings.contactPhone)) organization.telephone = cleanText(settings.contactPhone);
  const graph = [organization, {
    '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: `${SITE_URL}/`,
    publisher: { '@id': ORGANIZATION_ID }, inLanguage: 'en',
  }];

  if (canonical) {
    const webpage = {
      '@type': page === 'work-detail' ? 'ItemPage' : page === 'about' ? 'AboutPage' : page === 'contact' ? 'ContactPage' : ['work', 'journal', 'services'].includes(page) ? 'CollectionPage' : 'WebPage',
      '@id': `${canonical}#webpage`, url: canonical, name: title, description,
      isPartOf: { '@id': WEBSITE_ID }, inLanguage: 'en',
    };
    if (contentImage) webpage.primaryImageOfPage = { '@type': 'ImageObject', url: contentImage };
    if (page === 'service-detail' && !missingDetail) {
      webpage.mainEntity = { '@id': `${canonical}#service` };
      graph.push({
        '@type': 'Service', '@id': `${canonical}#service`, url: canonical,
        name: cleanText(service?.title) || SERVICE_COPY[serviceId]?.[0]?.split(':')[0] || 'Service',
        description, provider: { '@id': ORGANIZATION_ID }, mainEntityOfPage: { '@id': `${canonical}#webpage` },
      });
    }
    if (page === 'article-detail' && item) {
      webpage.mainEntity = { '@id': `${canonical}#article` };
      const article = {
        '@type': 'Article', '@id': `${canonical}#article`, url: canonical,
        headline: cleanText(item.title), description,
        mainEntityOfPage: { '@id': `${canonical}#webpage` }, publisher: { '@id': ORGANIZATION_ID }, inLanguage: 'en',
      };
      const author = cleanText(item.author);
      if (author) article.author = author.toLowerCase() === SITE_NAME.toLowerCase()
        ? { '@id': ORGANIZATION_ID } : { '@type': 'Person', name: author };
      if (publishedAt) article.datePublished = publishedAt;
      if (contentImage) article.image = contentImage;
      graph.push(article);
    }
    graph.push(webpage);
  }

  return {
    title, description, canonical, robots, ogType, image, publishedAt,
    imageAlt: page === 'article-detail' && item ? cleanText(item.heroMedia?.alt) || cleanText(item.title)
      : page === 'work-detail' && item ? `${cleanText(item.client)} — PurpleBlue House` : SITE_NAME,
    defaultImage: image === DEFAULT_IMAGE,
    status: notFound ? 404 : 200,
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
  };
}

/** Replace stale metadata as visitors navigate, without accumulating duplicates. */
export function applyPageSeo(seo, doc = globalThis.document) {
  if (!doc?.head) return;
  doc.title = seo.title;
  [...doc.head.querySelectorAll('title')].slice(1).forEach(node => node.remove());
  const setMeta = (attribute, key, value) => {
    const nodes = [...doc.head.querySelectorAll(`meta[${attribute}="${key}"]`)];
    let element = nodes.shift();
    nodes.forEach(node => node.remove());
    if (value === undefined || value === null || value === '') { element?.remove(); return; }
    if (!element) {
      element = doc.createElement('meta');
      element.setAttribute(attribute, key);
      doc.head.appendChild(element);
    }
    element.setAttribute('content', String(value));
  };
  setMeta('name', 'description', seo.description);
  setMeta('name', 'robots', seo.robots);
  const canonicalNodes = [...doc.head.querySelectorAll('link[rel="canonical"]')];
  let canonical = canonicalNodes.shift();
  canonicalNodes.forEach(node => node.remove());
  if (seo.canonical) {
    if (!canonical) {
      canonical = doc.createElement('link');
      canonical.rel = 'canonical';
      doc.head.appendChild(canonical);
    }
    canonical.href = seo.canonical;
  } else canonical?.remove();

  Object.entries({
    'og:type': seo.ogType, 'og:site_name': SITE_NAME, 'og:title': seo.title,
    'og:description': seo.description, 'og:url': seo.canonical, 'og:image': seo.image,
    'og:image:alt': seo.imageAlt, 'og:image:width': seo.defaultImage ? '1200' : null,
    'og:image:height': seo.defaultImage ? '630' : null, 'og:image:type': seo.defaultImage ? 'image/jpeg' : null,
    'article:published_time': seo.ogType === 'article' ? seo.publishedAt : null,
  }).forEach(([key, value]) => setMeta('property', key, value));
  Object.entries({
    'twitter:card': 'summary_large_image', 'twitter:title': seo.title,
    'twitter:description': seo.description, 'twitter:image': seo.image, 'twitter:image:alt': seo.imageAlt,
  }).forEach(([key, value]) => setMeta('name', key, value));

  doc.head.querySelectorAll('script#pbh-schema-markup').forEach(node => node.remove());
  const schema = doc.createElement('script');
  schema.id = 'pbh-schema-markup';
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
  doc.head.appendChild(schema);
}
