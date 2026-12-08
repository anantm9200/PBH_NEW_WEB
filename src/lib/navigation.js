import { pathForPage } from './seoRoutes.js';

// A navigable control keeps a real destination even when a normal click opens
// its existing client-side page or service modal.
export function navigationHref(path, data = null) {
  if (['work-detail', 'article-detail', 'service-detail'].includes(path)) return pathForPage(path, data);
  const [prefix, ...rest] = String(path).replace(/^\//, '').split('/');
  if (prefix === 'work' && rest.length) return pathForPage('work-detail', rest.join('/'));
  if (prefix === 'article' && rest.length) return pathForPage('article-detail', rest.join('/'));
  if (['service-detail', 'service-modal', 'services'].includes(prefix) && rest.length) return pathForPage('service-detail', rest.join('/').toLowerCase());
  return pathForPage(prefix || 'home', data);
}

// Respect modified clicks, context menus and already-handled child controls.
export const followLink = (handler) => (event) => {
  if (event.defaultPrevented || (typeof event.button === 'number' && event.button !== 0) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  handler?.(event);
};
