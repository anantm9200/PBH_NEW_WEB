import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { readConsent, openCookiePreferences, CONSENT_CHANGE_EVENT } from './CookieConsent';

const palette = {
  bgDeep: '#010d54',
};

const cardClass = "border border-white/10 rounded-[20px] p-8 md:p-10 bg-white/[0.03] backdrop-blur-sm";
const linkClass = "text-white hover:underline transition-colors break-words";

const ESSENTIAL_COOKIES = [
  {
    name: 'pbh_cookie_consent',
    provider: 'PurpleBlue House · first party · browser local storage',
    purpose: 'Remembers whether you accepted or rejected analytics cookies, and when, so that we do not ask you on every visit.',
    duration: '12 months, after which we ask you again',
  },
  {
    name: 'pbh_scope_builder_state',
    provider: 'PurpleBlue House · first party · browser local storage',
    purpose: 'Saves your answers and the details you type into the Brand Scope Builder on your own device, so that you can resume where you left off. This information stays on your device and reaches us only if you choose to submit the Builder.',
    duration: 'Until you complete the Builder or clear your browser storage',
  },
  {
    name: 'Cloudflare Turnstile',
    provider: 'Cloudflare, Inc. · third party (challenges.cloudflare.com)',
    purpose: 'Protects our contact, careers and Brand Scope Builder forms from spam and automated abuse. Cloudflare processes technical signals such as your IP address and browser characteristics for this purpose and may use cookies or similar storage on its own domain.',
    duration: 'Session, or as set by Cloudflare',
  },
];

const ANALYTICS_COOKIES = [
  {
    name: '_ga',
    provider: 'Google LLC (Google Analytics) · first party',
    purpose: 'Distinguishes one browser from another using a randomly generated identifier, so that we can count unique visitors.',
    duration: '2 years',
  },
  {
    name: '_ga_H86TGDMBKH',
    provider: 'Google LLC (Google Analytics) · first party',
    purpose: 'Keeps track of your current session, such as pages viewed and time spent on the Website.',
    duration: '2 years',
  },
];

const CookieRow = ({ name, provider, purpose, duration }) => (
  <div className="border-t border-white/10 pt-5 mt-5 first:border-t-0 first:pt-0 first:mt-0">
    <p className="font-semibold text-white font-primary break-words">{name}</p>
    <p className="text-white/50 mb-2">{provider}</p>
    <p className="mb-2">{purpose}</p>
    <p><span className="font-semibold text-white">Duration:</span> {duration}</p>
  </div>
);

const describeConsent = (consent) => {
  if (!consent) return 'You have not made a choice yet. Analytics cookies are off.';
  const date = new Date(consent.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  return consent.analytics
    ? `You accepted analytics cookies on ${date}.`
    : `You rejected analytics cookies on ${date}. Only essential cookies are in use.`;
};

const CookiePolicyPage = ({ navigate }) => {
  const [consent, setConsent] = useState(() => readConsent());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onChange = () => setConsent(readConsent());
    window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
  }, []);

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full flex justify-center" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full max-w-4xl text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Home
        </button>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="t-display font-light mb-6 tracking-tight">Cookie Policy</h1>
          <p className="t-body text-white/50 mb-12 border-b border-white/10 pb-8">Last Updated: 23rd October 2026</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="space-y-6 t-body text-white/70 leading-relaxed font-secondary">
          {/* Intro paragraphs card */}
          <div className={cardClass}>
            <p className="mb-4">
              This Cookie Policy explains how Purpleblue House, a sole proprietorship registered under the laws of India, having its principal place of business at B-302, Pushp Van Apartment, Off Judges Bungalow Road, Ahmedabad 380054 Gujarat (PurpleBlue House, we, us or our), uses cookies and similar technologies on this website, www.purplebluehouse.com (Website).
            </p>
            <p className="mb-4">
              This Policy is issued in accordance with the Digital Personal Data Protection Act, 2023 (DPDPA), the Digital Personal Data Protection Rules, 2025, and the Information Technology Act, 2000 and the rules made under it, to the extent applicable. PurpleBlue House acts as a Data Fiduciary for the purposes of the DPDPA in respect of personal data collected through cookies on this Website.
            </p>
            <p>
              This Policy should be read together with our Privacy Policy and our <button type="button" onClick={() => navigate('terms')} className="text-white hover:underline transition-colors">Website Terms and Conditions</button>.
            </p>
          </div>

          {/* YOUR CURRENT CHOICE */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">YOUR COOKIE CHOICE</h2>
            <p className="mb-6">{describeConsent(consent)}</p>
            <button type="button" onClick={openCookiePreferences} className="inline-flex items-center justify-center px-6 py-3 rounded-[9px] font-primary font-bold tracking-wide text-white bg-[#6865fa] border border-white/20 transition-all duration-300 hover:brightness-110 hover:scale-[1.02]" style={{ boxShadow: '0 0 20px rgba(104, 101, 250, 0.4)' }}>
              Change cookie preferences
            </button>
          </div>

          {/* 1. WHAT ARE COOKIES */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">1. WHAT ARE COOKIES AND SIMILAR TECHNOLOGIES</h2>
            <p className="mb-3"><span className="font-semibold text-white">1.1.</span> Cookies are small text files placed on your device when you visit a website. They are widely used to make websites work, to remember your choices, and to give website owners information about how their website is used.</p>
            <p className="mb-3"><span className="font-semibold text-white">1.2.</span> Similar technologies include browser local storage, which stores information on your device in a similar way, and scripts that collect information about how you interact with a website. In this Policy, we refer to all of these as cookies.</p>
            <p className="mb-3"><span className="font-semibold text-white">1.3. First party and third party:</span> First party cookies are set on the domain of this Website. Third party cookies are set by another domain, such as a security, analytics or video provider whose service is used on this Website.</p>
            <p><span className="font-semibold text-white">1.4. Session and persistent:</span> Session cookies are deleted when you close your browser. Persistent cookies remain on your device for a set period or until you delete them.</p>
          </div>

          {/* 2. HOW WE USE COOKIES */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">2. HOW WE USE COOKIES</h2>
            <p className="mb-3"><span className="font-semibold text-white">2.1. Essential cookies:</span> These are necessary for the Website to function and to provide features that you ask for, such as remembering your cookie choice, saving your progress in the Brand Scope Builder, and protecting our forms against spam. They do not track you across other websites and cannot be switched off through our cookie banner. You may block them in your browser settings, but parts of the Website may then not work as intended.</p>
            <p className="mb-3"><span className="font-semibold text-white">2.2. Analytics cookies (optional):</span> With your consent, we use Google Analytics to understand how visitors find and use the Website, for example which pages are visited and for how long, so that we can improve its content and performance. Analytics cookies are not set, and Google Analytics is not loaded, unless you click "Accept" on our cookie banner.</p>
            <p><span className="font-semibold text-white">2.3. No advertising cookies:</span> We do not use advertising, retargeting or social media tracking cookies on this Website, and we do not sell any information collected through cookies.</p>
          </div>

          {/* 3. COOKIES WE USE */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">3. COOKIES WE USE</h2>
            <p className="mb-8"><span className="font-semibold text-white">3.1. Essential</span> (always active)</p>
            <div className="mb-10">
              {ESSENTIAL_COOKIES.map((cookie) => <CookieRow key={cookie.name} {...cookie} />)}
            </div>
            <p className="mb-8 border-t border-white/10 pt-8"><span className="font-semibold text-white">3.2. Analytics</span> (only with your consent)</p>
            <div>
              {ANALYTICS_COOKIES.map((cookie) => <CookieRow key={cookie.name} {...cookie} />)}
            </div>
          </div>

          {/* 4. EMBEDDED CONTENT */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">4. EMBEDDED CONTENT AND CONTENT DELIVERY</h2>
            <p className="mb-3"><span className="font-semibold text-white">4.1. Embedded videos and posts:</span> Some case studies and articles include videos or posts embedded from YouTube (Google LLC), Vimeo (Vimeo.com, Inc.) or Instagram (Meta Platforms, Inc.). When you view or play such content, these providers may set their own cookies and collect information about your interaction with it, in accordance with their own policies. We do not control these cookies.</p>
            <p className="mb-3"><span className="font-semibold text-white">4.2. Content delivery:</span> To display this Website, your browser requests fonts from Google Fonts, map tiles on our contact page from OpenStreetMap, the map library from unpkg, and images and content from our content management provider, Sanity. These services receive technical information such as your IP address in order to deliver content to you, but they do not set cookies on this Website.</p>
            <p><span className="font-semibold text-white">4.3. Hosting:</span> Our hosting and content delivery providers process technical information, such as your IP address and browser type, in server logs to deliver and secure the Website. This does not involve setting cookies.</p>
          </div>

          {/* 5. YOUR CONSENT */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">5. YOUR CONSENT</h2>
            <p className="mb-3"><span className="font-semibold text-white">5.1.</span> When you first visit the Website, a banner asks whether you accept optional analytics cookies. "Accept" and "Reject" are offered with equal prominence. Rejecting does not affect your access to the Website.</p>
            <p className="mb-3"><span className="font-semibold text-white">5.2.</span> In line with Section 6 of the DPDPA, we treat your consent as given only when you click "Accept". Continuing to browse, scrolling, or ignoring the banner is not treated as consent, and analytics cookies remain off until you accept.</p>
            <p className="mb-3"><span className="font-semibold text-white">5.3.</span> Your choice is stored on your device for 12 months. We will ask you again after that period, or sooner if we make a material change to this Policy.</p>
            <p><span className="font-semibold text-white">5.4. Language:</span> You may request this Policy in English or in any language specified in the Eighth Schedule to the Constitution of India by writing to us at <a href="mailto:namaste@purplebluehouse.com" className={linkClass}>namaste@purplebluehouse.com</a>.</p>
          </div>

          {/* 6. WITHDRAWING CONSENT AND MANAGING COOKIES */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">6. WITHDRAWING CONSENT AND MANAGING COOKIES</h2>
            <p className="mb-3"><span className="font-semibold text-white">6.1. Withdrawal:</span> You may withdraw or change your consent at any time, as easily as you gave it, by clicking "Change cookie preferences" on this page and selecting "Reject". When you withdraw consent, we stop Google Analytics on your device and delete the analytics cookies set on this Website. Withdrawal does not affect the lawfulness of processing carried out before you withdrew.</p>
            <p className="mb-3"><span className="font-semibold text-white">6.2. Browser settings:</span> Most browsers allow you to view, block and delete cookies. Instructions are available for{' '}
              <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className={linkClass}>Google Chrome</a>,{' '}
              <a href="https://support.apple.com/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className={linkClass}>Safari</a>,{' '}
              <a href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox" target="_blank" rel="noopener noreferrer" className={linkClass}>Mozilla Firefox</a> and{' '}
              <a href="https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className={linkClass}>Microsoft Edge</a>.
            </p>
            <p><span className="font-semibold text-white">6.3. Google Analytics opt-out:</span> You may also prevent Google Analytics from collecting information across websites by installing the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={linkClass}>Google Analytics Opt-out Browser Add-on</a>.</p>
          </div>

          {/* 7. THIRD PARTY PROVIDERS AND TRANSFERS */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">7. THIRD PARTY PROVIDERS AND TRANSFERS OUTSIDE INDIA</h2>
            <p className="mb-3"><span className="font-semibold text-white">7.1.</span> Some of the providers named in this Policy may process information on servers located outside India. Any such transfer is made in accordance with Section 16 of the DPDPA and any restrictions notified by the Central Government under it.</p>
            <p className="mb-3"><span className="font-semibold text-white">7.2.</span> These providers process information under their own privacy policies, including those of{' '}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className={linkClass}>Google</a>,{' '}
              <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" className={linkClass}>Cloudflare</a>,{' '}
              <a href="https://vimeo.com/privacy" target="_blank" rel="noopener noreferrer" className={linkClass}>Vimeo</a> and{' '}
              <a href="https://privacycenter.instagram.com/policy" target="_blank" rel="noopener noreferrer" className={linkClass}>Instagram</a>.
            </p>
            <p><span className="font-semibold text-white">7.3.</span> PurpleBlue House has no control over, and accepts no responsibility for, the cookies or privacy practices of third parties.</p>
          </div>

          {/* 8. CHILDREN */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">8. CHILDREN</h2>
            <p className="mb-3"><span className="font-semibold text-white">8.1.</span> This Website is intended for businesses and professionals and is not directed at children, being individuals below the age of 18 years under the DPDPA.</p>
            <p><span className="font-semibold text-white">8.2.</span> In line with Section 9 of the DPDPA, we do not knowingly use cookies to track or behaviourally monitor children or to direct targeted advertising at them. If you are below 18 years of age, please do not accept optional cookies without the consent of your parent or lawful guardian.</p>
          </div>

          {/* 9. YOUR RIGHTS */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">9. YOUR RIGHTS</h2>
            <p className="mb-3"><span className="font-semibold text-white">9.1.</span> Subject to the DPDPA, you have the right to obtain information about the personal data we process, to request its correction, completion, updating or erasure, to nominate another individual to exercise your rights in the event of your death or incapacity, and to have your grievances redressed.</p>
            <p className="mb-3"><span className="font-semibold text-white">9.2.</span> Information collected through analytics cookies is pseudonymous, and we may be unable to link it to you unless you provide additional information that allows us to do so.</p>
            <p><span className="font-semibold text-white">9.3.</span> To exercise these rights, please contact our Grievance Officer using the details below. If you are not satisfied with our response, you may file a complaint with the Data Protection Board of India after exhausting our grievance redressal process.</p>
          </div>

          {/* 10. GRIEVANCE REDRESSAL */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">10. GRIEVANCE REDRESSAL AND CONTACT</h2>
            <p className="mb-3"><span className="font-semibold text-white">10.1.</span> Questions, requests or complaints about this Policy or our use of cookies may be directed to our Grievance Officer:</p>
            <ul className="list-none pl-6 space-y-2 mb-3">
              <li>a) Grievance Officer: Tanya Ganguli</li>
              <li>b) Email: <a href="mailto:tanya@tglaw.in" className={linkClass}>tanya@tglaw.in</a></li>
            </ul>
            <p className="mb-3"><span className="font-semibold text-white">10.2. Working Hours:</span> Monday to Friday, [10:00 AM to 6:00 PM IST], excluding public holidays</p>
            <p className="mb-3"><span className="font-semibold text-white">10.3.</span> We will acknowledge your complaint within 24 hours and aim to resolve it within 90 days of receipt, in accordance with applicable law.</p>
            <p><span className="font-semibold text-white">10.4.</span> For general enquiries, contact us at <a href="mailto:namaste@purplebluehouse.com" className={linkClass}>namaste@purplebluehouse.com</a>.</p>
          </div>

          {/* 11. CHANGES TO THIS POLICY */}
          <div className={cardClass}>
            <h2 className="text-xl font-bold text-white mb-5 tracking-wide font-primary">11. CHANGES TO THIS POLICY</h2>
            <p className="mb-3"><span className="font-semibold text-white">11.1.</span> We may update this Policy from time to time, for example when we change the cookies we use or when the law changes. The revised Policy will be posted on this page with an updated date.</p>
            <p><span className="font-semibold text-white">11.2.</span> Where a change affects the optional cookies we use, we will ask for your consent again through the cookie banner.</p>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 text-white/50 text-sm">
            © PurpleBlue House. All rights reserved.
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CookiePolicyPage;
