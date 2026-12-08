import React, { useEffect, useState } from 'react';
import { openCookieSettings, saveConsent, useConsent } from '../lib/cookieConsent';

const effectiveDate = import.meta.env.VITE_POLICY_EFFECTIVE_DATE || 'Pending approved go-live';
const contactName = import.meta.env.VITE_PRIVACY_CONTACT_NAME || 'Privacy enquiries (designation to be confirmed)';
const contactEmail = import.meta.env.VITE_PRIVACY_CONTACT_EMAIL || 'namaste@purplebluehouse.com';
const isDraft = !import.meta.env.VITE_POLICY_EFFECTIVE_DATE || !import.meta.env.VITE_PRIVACY_CONTACT_NAME || !import.meta.env.VITE_PRIVACY_CONTACT_EMAIL;
const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-H86TGDMBKH';

const categories = [
  { key: 'functional', label: 'Functional', detail: 'Save non-contact answers and selections from your brand discovery for up to 30 days.' },
  { key: 'analytics', label: 'Analytics', detail: 'Google Analytics measures visits and website interactions to help us improve the site.' },
  { key: 'media', label: 'External media', detail: 'Allow optional videos and media from third-party services such as YouTube, Vimeo and Instagram when available.' },
];

const deny = { functional: false, analytics: false, media: false };
const accept = { functional: true, analytics: true, media: true };
const button = 'min-h-[44px] rounded-xl border border-white/60 bg-white text-[#211b35] px-5 py-2.5 text-sm font-semibold hover:bg-[#e2dcf5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
const secondary = 'min-h-[44px] rounded-xl border border-white/60 bg-transparent text-white px-5 py-2.5 text-sm font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export function CookieBanner() {
  const choice = useConsent();
  const [settings, setSettings] = useState(false);
  const [draft, setDraft] = useState(deny);
  useEffect(() => {
    function open() { setDraft({ functional: choice.functional, analytics: choice.analytics, media: choice.media }); setSettings(true); }
    window.addEventListener('pbh-cookie-settings', open);
    return () => window.removeEventListener('pbh-cookie-settings', open);
  }, [choice]);
  function complete(next) { saveConsent(next); setSettings(false); }
  if (choice.decided && !settings) return null;
  return (
    <aside aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 md:left-auto md:right-6 md:bottom-6 md:w-[560px] rounded-2xl border border-white/25 bg-[#211b35] text-white shadow-2xl p-4 md:p-6 max-h-[80dvh] overflow-y-auto" style={{ zIndex: 2147483000 }} data-testid="cookie-banner">
      <h2 className="text-xl font-semibold mb-2">{settings ? 'Cookie settings' : 'Your privacy choices'}</h2>
      <p className="text-sm leading-relaxed text-white/90">Essential technologies keep the website secure. With your permission, we can save your discovery progress, measure website usage and load external media. You can reject all optional technologies and keep using the website.</p>
      <p className="text-sm mt-2"><a className="underline underline-offset-4" href="/cookie-policy">Cookie Policy</a> · <a className="underline underline-offset-4" href="/privacy-policy">Privacy Policy</a></p>
      {settings && <div className="mt-4 space-y-3" role="group" aria-label="Optional cookie categories">
        <div className="rounded-lg p-3 bg-white/10"><strong className="text-sm">Strictly necessary — always active</strong><p className="text-xs mt-1 text-white/80">Consent preferences and security functions.</p></div>
        {categories.map(category => <label key={category.key} className="flex gap-3 items-start rounded-lg p-3 bg-white/10 cursor-pointer">
          <input className="mt-1 size-5 shrink-0 accent-violet-400" type="checkbox" checked={draft[category.key]} onChange={e => setDraft(previous => ({ ...previous, [category.key]: e.target.checked }))} />
          <span><strong className="text-sm">{category.label}</strong><span className="block mt-1 text-xs text-white/80">{category.detail}</span></span>
        </label>)}
      </div>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button className={button} type="button" onClick={() => complete(accept)}>Accept all</button>
        <button className={button} type="button" onClick={() => complete(deny)}>Reject all</button>
        {settings ? <button type="button" className={secondary + ' col-span-2'} onClick={() => complete(draft)}>Save preferences</button> : <button type="button" className={secondary + ' col-span-2'} onClick={() => { setDraft(deny); setSettings(true); }}>Customise</button>}
        {settings && choice.decided && <button type="button" className="text-sm underline col-span-2 h-10" onClick={() => setSettings(false)}>Cancel without changes</button>}
      </div>
      <p className="mt-3 text-xs text-white/75">Change or withdraw your choices any time through Cookie Settings in the footer.</p>
    </aside>
  );
}

const schedule = [
  ['pbh_cookie_consent_v1 (local storage)', 'PurpleBlue House / this website', 'Necessary — records consent choices and their expiry', '180 days; ignored/removed after expiry or clearing browser storage'],
  ['pbh_scope_builder_state (local storage)', 'PurpleBlue House / this website', 'Functional — saves non-contact discovery answers and selections when enabled', '30 days from last saved progress; removed on withdrawal or when expired on next use'],
  ['_ga (expected GA4 cookie)', 'Google Analytics / first-party domain', 'Analytics — distinguishes visitors', '2 years by default; actual expiry subject to tag settings and browser restrictions'],
  ['_ga_' + gaId.replace(/^G-/, '') + ' (expected GA4 cookie)', 'Google Analytics / first-party domain', 'Analytics — maintains session state', '2 years by default; actual expiry subject to tag settings and browser restrictions'],
  ['Turnstile challenge token (not a cookie)', 'Cloudflare / challenges.cloudflare.com', 'Necessary security — prevents automated and abusive form submissions', '5 minutes, single use; any extra security cookies require scan verification'],
  ['External media cookies/storage (where embedded)', 'YouTube / Google, Vimeo, Instagram / Meta', 'Optional media — display embedded content after consent', 'Provider-specific; exact names and expiry pending deployed browser scan'],
];
const Heading = ({ children }) => <h2 className="text-xl font-semibold text-white mt-8 mb-3">{children}</h2>;
const settingsLink = <button type="button" className="underline underline-offset-4 text-white" onClick={openCookieSettings}>Cookie Settings</button>;
const privacyLink = <a className="underline underline-offset-4 text-white" href="/privacy-policy">Privacy Policy</a>;
const cookieLink = <a className="underline underline-offset-4 text-white" href="/cookie-policy">Cookie Policy</a>;
const contact = <><span>{contactName}</span> at <a className="underline underline-offset-4 text-white" href={'mailto:' + contactEmail}>{contactEmail}</a></>;

export function LegalPolicyPage({ type }) {
  const cookie = type === 'cookie';
  return <section className="max-w-[1000px] w-full mx-auto px-6 md:px-12 pt-32 pb-20 text-white/85 leading-relaxed font-secondary">
    <p className="uppercase tracking-widest text-sm text-white/60 mb-3">PurpleBlue House · Version 1.0</p>
    <h1 className="text-4xl md:text-5xl font-semibold text-white mb-3">{cookie ? 'Cookie Policy' : 'Privacy Policy'}</h1>
    <p className="text-sm mb-6">Effective date: {effectiveDate}</p>
    {isDraft && <div className="rounded-xl border border-amber-300/50 bg-amber-900/20 p-4 mb-6 text-sm"><strong>Draft — for review only.</strong> Not effective until approved and published. Contact designation, final cookie scan and effective date remain subject to confirmation.</div>}
    {cookie ? <>
      <Heading>1. About this policy</Heading><p>This Cookie Policy explains how PurpleBlue House uses cookies and similar technologies on purplebluehouse.com, including its www version. It describes their purposes, your choices and how to contact us. Read it alongside our {privacyLink}. This policy is provided for transparency and does not form part of any contract.</p>
      <Heading>2. What are cookies?</Heading><p>Cookies are small files stored on your device. Similar technologies include browser storage, tracking tags and embedded media. Session cookies expire when the session ends; persistent technologies remain until their expiry or deletion.</p>
      <Heading>3. Why we use cookies</Heading><p>We use necessary technologies for security and cookie choices. Only with consent, we save discovery progress, measure how visitors use the website and load optional external media. We have not identified an advertising pixel in the reviewed website code.</p>
      <Heading>4. Types of cookies and similar technologies</Heading><ul className="list-disc pl-6 space-y-2"><li>Strictly necessary: security and consent preferences.</li>{categories.map(c => <li key={c.key}>{c.label}: {c.detail} Only after consent.</li>)}</ul>
      <Heading>5. First-party and third-party technologies</Heading><p>First-party technologies are set by us or on our behalf. External services may set their own technologies. Vendors processing data on our behalf operate subject to applicable contractual and legal requirements. Independent providers process data under their own notices. Provider terms and final cookie details must be confirmed before launch.</p>
      <Heading>6. Information collected and retention</Heading><p>Depending on the technology, information may include device and browser data, approximate location, referral information, pages and interactions, identifiers, consent choices and discovery selections. Some may constitute personal data. We retain data only as necessary for the relevant purpose or as required by law. See the Schedule and {privacyLink}.</p>
      <Heading>7. Your cookie choices</Heading><p>Accept all, Reject all or Customise optional categories in the banner. Strictly necessary technologies operate without consent where permitted by law; optional technologies are blocked until enabled. Use {settingsLink} to withdraw or change consent. Withdrawal does not affect processing lawfully carried out before withdrawal. Browser controls may also remove cookies; third-party storage is subject to provider and browser controls.</p>
      <Heading>8. Children</Heading><p>The website is not directed at individuals under 18. We do not knowingly use cookies for behavioural monitoring or targeted advertising directed at children.</p>
      <Heading>9. Updates to this policy</Heading><p>We will update this policy for changes to the website, technology or legal requirements. Where required, we will request fresh consent for new purposes or categories.</p>
      <Heading>10. Contact us and grievances</Heading><p>For questions or grievances about cookies, contact {contact}. We will respond within the period required by applicable law. Where applicable, you may approach the competent data protection authority in accordance with applicable law.</p>
      <Heading>Schedule: Cookies and similar technologies</Heading>
      <p className="text-sm mb-4">Preliminary inventory based on the implemented code and provider documentation. Actual cookie names, providers and durations must be confirmed by a fresh browser scan before and after consent, including portfolio and discovery flows. External media rows are conditional on CMS content.</p>
      <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-sm border-collapse"><thead><tr>{['Name / technology', 'Provider / domain', 'Purpose / category', 'Expiry'].map(h => <th key={h} scope="col" className="p-3 text-left bg-white/10 border border-white/20 text-white">{h}</th>)}</tr></thead><tbody>{schedule.map(row => <tr key={row[0]}>{row.map((cell,i) => <td key={i} className="p-3 border border-white/20 align-top">{cell}</td>)}</tr>)}</tbody></table></div>
    </> : <>
      <Heading>1. About this notice</Heading><p>This Privacy Policy describes how PurpleBlue House handles personal data when you visit the website, submit enquiries, request a brand discovery, apply for a role or subscribe to updates.</p>
      <Heading>2. Personal data and purposes</Heading><ul className="list-disc pl-6 space-y-2"><li>Contact details, company and message: to answer enquiries and prepare requested services.</li><li>Discovery responses and selections: to build a requested brand scope.</li><li>Job application details, CV and links: to evaluate applications.</li><li>Newsletter email: to send updates where requested.</li><li>Browser, device and security information: to operate the website and prevent abuse; optional analytics and media are controlled by your cookie choices.</li></ul>
      <Heading>3. How we process and share data</Heading><p>We process information for the purposes you request, to operate and secure our services, where consent is given, or where another applicable lawful basis permits processing. Website infrastructure includes Vercel hosting, Sanity content management, Supabase data storage, Resend email delivery and Cloudflare anti-spam. Google Analytics and external media providers are optional where enabled. Providers and contractual terms, hosting locations and international transfers require confirmation before publication.</p>
      <Heading>4. Retention and security</Heading><p>We retain information for as long as necessary to fulfil the applicable purpose or legal obligation. Specific retention schedules, security and deletion procedures must be confirmed with the business before publication. See our {cookieLink} for browser technology retention.</p>
      <Heading>5. Your choices and rights</Heading><p>You may contact us to request access, correction, erasure or other rights available to you under applicable law, withdraw consent and raise a grievance. You can change optional cookies using {settingsLink}. You may unsubscribe from newsletters by using the unsubscribe instructions or contacting us.</p>
      <Heading>6. Children</Heading><p>The website is not directed at children under 18. We do not knowingly collect personal data from children for targeted advertising or behavioural monitoring.</p>
      <Heading>7. Contact and grievances</Heading><p>Contact {contact} for privacy enquiries or to exercise your rights. The designated privacy contact and effective date will be confirmed before go-live.</p>
    </>}
    <div className="mt-10">{settingsLink} · {cookie ? privacyLink : cookieLink}</div>
  </section>;
}
