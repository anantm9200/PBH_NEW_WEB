import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cookie } from 'lucide-react';

// Bump CONSENT_VERSION when the Cookie Policy changes materially so every
// visitor is asked again. A stored choice also lapses after CONSENT_MAX_AGE_DAYS.
const CONSENT_STORAGE_KEY = 'pbh_cookie_consent';
const CONSENT_VERSION = 1;
const CONSENT_MAX_AGE_DAYS = 365;
const OPEN_EVENT = 'pbh:open-cookie-preferences';
export const CONSENT_CHANGE_EVENT = 'pbh:cookie-consent-changed';

export const readConsent = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY));
    if (!saved || saved.version !== CONSENT_VERSION) return null;
    const ageMs = Date.now() - new Date(saved.updatedAt).getTime();
    if (!(ageMs < CONSENT_MAX_AGE_DAYS * 24 * 60 * 60 * 1000)) return null;
    return saved;
  } catch {
    return null;
  }
};

const writeConsent = (analytics) => {
  const record = { version: CONSENT_VERSION, analytics, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage blocked (private mode etc.) — the choice still applies for this visit.
  }
  return record;
};

export const openCookiePreferences = () => {
  window.dispatchEvent(new Event(OPEN_EVENT));
};

// The loader lives in index.html next to the GA measurement ID.
const enableAnalytics = () => {
  if (typeof window.pbhLoadAnalytics === 'function') window.pbhLoadAnalytics();
};

// Stop GA on this page and delete any _ga / _ga_<ID> (and legacy _gid / _gat)
// cookies it set. GA writes them on the top-most domain it can, so try every
// parent domain of the current host.
const disableAnalytics = () => {
  if (window.PBH_GA_ID) window[`ga-disable-${window.PBH_GA_ID}`] = true;

  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => /^_(ga|gid|gat)(_.*)?$/.test(name));
  const hostParts = window.location.hostname.split('.');
  const domains = hostParts.map((_, i) => hostParts.slice(i).join('.'));

  names.forEach((name) => {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
    });
  });
};

const buttonClass = "inline-flex items-center justify-center px-5 py-3 rounded-[9px] font-primary font-bold tracking-wide transition-all duration-300 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4cefc]";

const CookieConsent = ({ navigate }) => {
  // null = hidden, 'auto' = first visit (enters after the hero settles), 'manual' = reopened by the visitor
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const saved = readConsent();
    if (!saved) setOpen('auto');
    else if (saved.analytics) enableAnalytics();

    const reopen = () => setOpen('manual');
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const choose = (analytics) => {
    const record = writeConsent(analytics);
    if (analytics) enableAnalytics();
    else disableAnalytics();
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: record }));
    setOpen(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="pbh-cookie-title"
          aria-describedby="pbh-cookie-desc"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: open === 'auto' ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: 24, transition: { duration: 0.3 } }}
          className="fixed bottom-4 left-4 right-4 md:bottom-8 md:left-8 md:right-auto md:max-w-[440px] z-[998] rounded-[20px] border border-white/10 bg-[#0c185c]/95 backdrop-blur-xl shadow-2xl shadow-black/40 p-6 text-left font-secondary text-[#F4F4F5] print:hidden"
        >
          <div className="flex items-center gap-3 mb-3">
            <Cookie className="w-5 h-5 shrink-0 text-[#d4cefc]" aria-hidden="true" />
            <h2 id="pbh-cookie-title" className="font-primary font-bold tracking-wide text-white">We value your privacy</h2>
          </div>
          <p id="pbh-cookie-desc" className="text-white/70 leading-relaxed mb-5">
            We use essential cookies to run this website. With your consent, we would also like to use Google Analytics cookies to understand how the site is used. Analytics stays off unless you accept. Read our{' '}
            <button type="button" onClick={() => navigate('cookie-policy')} className="text-white underline underline-offset-4 hover:text-[#d4cefc] transition-colors">Cookie Policy</button>.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => choose(false)} className={`${buttonClass} bg-white/5 text-white border border-white/20 hover:bg-white/10`}>
              Reject
            </button>
            <button type="button" onClick={() => choose(true)} className={`${buttonClass} bg-[#6865fa] text-white border border-white/20 hover:brightness-110`} style={{ boxShadow: '0 0 20px rgba(104, 101, 250, 0.4)' }}>
              Accept
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
