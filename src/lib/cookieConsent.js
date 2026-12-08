import { useSyncExternalStore } from 'react';

export const CONSENT_KEY = 'pbh_cookie_consent_v1';
export const DISCOVERY_KEY = 'pbh_scope_builder_state';
const CONSENT_MS = 180 * 86400000;
const DISCOVERY_MS = 30 * 86400000;
const DENIED = Object.freeze({ decided: false, analytics: false, functional: false, media: false });
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-H86TGDMBKH';
const listeners = new Set();
let analyticsStarted = false;
let expiryTimer;
let snapshot = DENIED;

function readChoice() {
  try {
    const choice = JSON.parse(localStorage.getItem(CONSENT_KEY));
    if (choice?.version === 1 && choice.expiresAt > Date.now()) {
      return Object.freeze({ decided: true, analytics: choice.analytics === true, functional: choice.functional === true, media: choice.media === true, expiresAt: choice.expiresAt });
    }
    localStorage.removeItem(CONSENT_KEY);
  } catch {}
  return DENIED;
}
function clearAnalyticsCookies() {
  const domains = ['', location.hostname, '.' + location.hostname, 'purplebluehouse.com', '.purplebluehouse.com'];
  for (const name of document.cookie.split(';').map(x => x.split('=')[0].trim()).filter(n => /^_ga(?:_|$)/.test(n))) {
    for (const domain of domains) {
      document.cookie = name + '=; Max-Age=0; Path=/' + (domain ? '; Domain=' + domain : '');
    }
  }
}
function applyChoice() {
  window['ga-disable-' + GA_ID] = !snapshot.analytics;
  if (!snapshot.functional) {
    try { localStorage.removeItem(DISCOVERY_KEY); } catch {}
  }
  if (!snapshot.analytics) clearAnalyticsCookies();
  if (snapshot.analytics && !analyticsStarted) {
    analyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    script.dataset.pbhAnalytics = 'true';
    document.head.appendChild(script);
  }
  clearTimeout(expiryTimer);
  if (snapshot.decided) {
    expiryTimer = setTimeout(refreshChoice, Math.min(Math.max(0, snapshot.expiresAt - Date.now()), 2147483647));
  }
}
function refreshChoice() {
  const wasAnalytics = snapshot.analytics;
  snapshot = readChoice();
  applyChoice();
  listeners.forEach(fn => fn());
  if (wasAnalytics && !snapshot.analytics) location.reload();
}
export function initialiseConsent() {
  snapshot = readChoice();
  applyChoice();
  window.addEventListener('storage', event => { if (event.key === CONSENT_KEY || event.key === null) refreshChoice(); });
  window.addEventListener('focus', () => { if (snapshot.decided && snapshot.expiresAt <= Date.now()) refreshChoice(); });
}
export function saveConsent(choice) {
  const wasAnalytics = snapshot.analytics;
  const stored = { version: 1, analytics: !!choice.analytics, functional: !!choice.functional, media: !!choice.media, expiresAt: Date.now() + CONSENT_MS };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(stored)); } catch {}
  snapshot = Object.freeze({ ...stored, decided: true });
  applyChoice();
  listeners.forEach(fn => fn());
  // A reload removes the already-executed third-party analytics runtime.
  if (wasAnalytics && !snapshot.analytics) location.reload();
}
export const useConsent = () => useSyncExternalStore(fn => { listeners.add(fn); return () => listeners.delete(fn); }, () => snapshot, () => DENIED);
export const openCookieSettings = () => window.dispatchEvent(new Event('pbh-cookie-settings'));
export function readDiscoveryState() {
  if (!snapshot.functional) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(DISCOVERY_KEY));
    if (saved?.expiresAt > Date.now()) return saved;
    localStorage.removeItem(DISCOVERY_KEY);
  } catch {}
  return null;
}
export function saveDiscoveryState(data) {
  if (!snapshot.functional) return;
  try { localStorage.setItem(DISCOVERY_KEY, JSON.stringify({ ...data, expiresAt: Date.now() + DISCOVERY_MS })); } catch {}
}
export function isExternalMedia(url) {
  try {
    const host = new URL(url, location.origin).hostname.toLowerCase();
    return /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|ytimg\.com|vimeo\.com|vimeocdn\.com|vumbnail\.com|instagram\.com|cdninstagram\.com|fbcdn\.net|facebook\.com)$/.test(host);
  } catch { return false; }
}
