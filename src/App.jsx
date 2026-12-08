import React, { useState, useEffect, useRef, createContext, useContext, lazy, Suspense, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { PortableText } from '@portabletext/react';
import { useSanity } from './lib/useSanity';
import { useEditableUiCopy } from './lib/useEditableUiCopy';
import { CASE_STUDIES_QUERY, GET_JOURNAL_ARTICLES, GET_PROBLEM_DATA, GET_QUIZ_QUESTIONS, GET_ROUTES_INFO, GET_DELIVERABLES, GET_SITE_SETTINGS, GET_TEAM_MEMBERS, GET_CORE_VALUES, GET_TIMELINE, GET_FRAMEWORK, GET_FAQS, GET_SCOPE_BUILDER_CONTENT } from './lib/sanityQueries';
import { normalizeCaseStudyUrlId, orderCaseStudies } from './lib/caseStudyOrdering';
import { motion, AnimatePresence, useScroll, useTransform, useInView, useSpring, useMotionValue, useMotionTemplate, useAnimationFrame, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Sparkles, Zap, CheckCircle2,
  ArrowLeft, ArrowDown, Menu, X, Globe, MoveRight,
  Lightbulb, BookOpen, Fingerprint, Dna, Rocket,
  Mail, MessageSquare, Terminal, Layers, Compass, PenTool,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Check, Briefcase, FileText, User, Users, Activity,
  Shield, Lock, Scale, Target, BarChart2, Command, ArrowUpRight, CheckSquare,
  Quote, Printer, Download, MonitorPlay, MapPin, Phone, Clock, Plus, Loader2, AlertCircle,
  UploadCloud, Paperclip, Linkedin, Instagram
} from 'lucide-react';
import { LinkedInOriginal, InstagramOriginal, WhatsAppOriginal, EmailOriginal, XOriginal } from './components/BrandIcons';
const BackToRootsExperience = lazy(() => import('./components/case-studies/BackToRootsExperience'));
const ParamInnovationExperience = lazy(() => import('./components/case-studies/ParamInnovationExperience'));
const SnowLeopardExperience = lazy(() => import('./components/case-studies/SnowLeopardExperience'));
const AriseVenturesExperience = lazy(() => import('./components/case-studies/AriseVenturesExperience'));
const FirefoxExperience = lazy(() => import('./components/case-studies/FirefoxExperience'));
const LegacyExperience = lazy(() => import('./components/case-studies/LegacyExperience'));
const GenericStorytellingExperience = lazy(() => import('./components/case-studies/GenericStorytellingExperience'));
import CaseStudyTeamCredits from './components/case-studies/CaseStudyTeamCredits';
import CaseStudyMedia from './components/case-studies/CaseStudyMedia';
import MediaRibbon3D from './components/case-studies/MediaRibbon3D';
import brandBoulevardArtworkSvg from '../Brand_Boulevard.svg?raw';
import sciArtArtworkSvg from '../SciArt.svg?raw';
import storytellingArtworkSvg from '../Storytelling_Corner.svg?raw';

import PremiumLogoMarquee from './components/PremiumLogoMarquee';
import TermsPage from './components/TermsPage';
import { CookieBanner, LegalPolicyPage } from './components/CookiePolicy';
import { useConsent, openCookieSettings, readDiscoveryState, saveDiscoveryState, isExternalMedia } from './lib/cookieConsent';
import TurnstileWidget from './components/TurnstileWidget';

const serviceArtworkByRoute = {
  BB: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(brandBoulevardArtworkSvg)}`,
  SAS: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sciArtArtworkSvg)}`,
  STC: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(storytellingArtworkSvg)}`
};
const BRAND_BLUEPRINT_CTA = 'Build My Brand Blueprint ✨';
const BRAND_DISCOVERY_CTA = 'Begin Brand Discovery';

export const GlobalContext = createContext(null);

const normalizeCaseStudyTags = (value) => {
  const values = Array.isArray(value) ? value : [value];
  const seen = new Set();

  return values.flatMap((tag) => {
    const raw = typeof tag === 'string'
      ? tag
      : tag?.title || tag?.label || tag?.name || tag?.value || tag?.tag || '';

    return String(raw)
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }).filter((tag) => {
    const key = tag.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const getVisibleCaseStudyTags = (caseStudy, limit = 3) => (
  normalizeCaseStudyTags((caseStudy?.roles && caseStudy.roles.length > 0) ? caseStudy.roles : caseStudy?.tags).slice(0, limit)
);

const isSnowLeopardCaseStudy = (caseStudy) => (
  /snow\s*leopard/i.test(`${caseStudy?.client || ''} ${caseStudy?.id || ''}`)
);

const isCreatorsConnectCaseStudy = (caseStudy) => (
  /creators\s*connect/i.test(`${caseStudy?.client || ''} ${caseStudy?.id || ''}`)
);

const getCaseStudyThumbnailMediaProps = (caseStudy) => {
  const clientName = (caseStudy?.client || '').toLowerCase();
  const isSamskara = clientName.includes('observer research') || clientName.includes('samskara') || clientName.includes('samskāra') || clientName.includes('orf') || caseStudy?.id === 'orf';
  const isFirefox = clientName.includes('firefox');
  const isSLT = isSnowLeopardCaseStudy(caseStudy);
  
  return {
    className: `w-full h-full transition-transform duration-1000 ease-out ${(isSamskara || isFirefox) ? 'object-contain group-hover:scale-[1.03]' : 'object-cover group-hover:scale-105'}`,
    style: {
      ...(isSLT ? { objectPosition: '14% center' } : {}),
      ...(isFirefox ? { backgroundColor: '#f7d957' } : {})
    },
  };
};

const WORK_PAGE_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'brand-boulevard', label: 'Brand Boulevard' },
  { id: 'sci-art-saga', label: 'SciArt Saga' },
  { id: 'storytelling-corner', label: 'Storytelling Corner' },
];

const normalizeWorkCategoryText = (value) => (
  String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
);

const includesAnyWorkTerm = (value, terms) => (
  terms.some((term) => value.includes(term))
);

const getCaseStudyWorkCategory = (caseStudy) => {
  const client = normalizeWorkCategoryText(caseStudy?.client);

  if (includesAnyWorkTerm(client, [
    'ega wellness',
    'arise',
    'bellavita',
    'chien de luxe',
    'earthy souls',
    'hero lectro',
    'leverage edu',
    'param',
    'piston',
    'sayre',
    'veauli',
    'world forum',
    'best iu',
    'firefox',
    'leading business family'
  ])) {
    return 'brand-boulevard';
  }

  if (includesAnyWorkTerm(client, [
    'snow leopard',
    'albatross',
    'american chemical',
    'hale',
    'india global',
    'observation research',
    'observer research',
    'orf',
    'creators connect'
  ])) {
    return 'sci-art-saga';
  }

  if (includesAnyWorkTerm(client, [
    'back to roots',
    'kafe 57',
    'fermentech',
    'kanti',
    'navankur',
    'sunburst'
  ])) {
    return 'storytelling-corner';
  }

  // Fallback for any unmapped case studies based on their defined route
  const route = normalizeWorkCategoryText(caseStudy?.route);
  if (includesAnyWorkTerm(route, ['brand boulevard', 'visual identity', 'brand strategy'])) {
    return 'brand-boulevard';
  }
  if (includesAnyWorkTerm(route, ['sciart saga', 'sci art saga', 'sciart', 'sci art', 'innovation'])) {
    return 'sci-art-saga';
  }
  if (includesAnyWorkTerm(route, ['storytelling corner', 'storytelling', 'narrative', 'campaign'])) {
    return 'storytelling-corner';
  }

  return null;
};

// --- RESEND CONFIGURATION ---
// Configuration moved to Vercel environment variables securely.
// See api/send-email.js

// A Cloudflare Turnstile token can only be verified once, but each form submission
// makes several API calls. Verify it a single time and reuse the signed pass.
const turnstilePassCache = new Map();
const getTurnstilePass = (turnstileToken) => {
  if (!turnstileToken) return Promise.resolve(null);
  if (!turnstilePassCache.has(turnstileToken)) {
    turnstilePassCache.set(
      turnstileToken,
      fetch('/api/verify-human', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ turnstileToken })
      })
        .then(res => res.json())
        .then(data => data?.pass || null)
        .catch(() => null)
    );
  }
  return turnstilePassCache.get(turnstileToken);
};

const sendEmailViaResend = async (subject, htmlContent, attachments = [], toEmail = null, security = {}) => {
  try {
    const payload = {
      subject: subject,
      htmlContent: htmlContent,
      to: toEmail,
      turnstileToken: security?.turnstileToken || null,
      turnstilePass: security?.turnstilePass || null,
      hp_company_website: security?.hp_company_website || ''
    };

    if (attachments && attachments.length > 0) {
      payload.attachments = attachments;
    }

    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to send email');
    }
    return { success: true, data };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// --- NEW CAREERS MODAL COMPONENT ---
// --- NEW CAREERS MODAL COMPONENT ---
const CareersModal = ({ onClose, formDataSettings }) => {
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [honeypot, setHoneypot] = useState('');

  // New state for form fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    summary: ''
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      alert("Please select a valid PDF file (.pdf only).");
      e.target.value = null;
      setFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please attach your CV (PDF).");
      return;
    }
    setIsSubmitting(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64Content = reader.result.split(',')[1];

      // Beautifully formatted email body with all the new data
      const htmlContent = `
        <div style="font-family: sans-serif; padding: 20px; max-width: 600px;">
          <h2 style="color: #6865FA;">New Profile Submission</h2>
          <p><strong>Name:</strong> ${formData.name}</p>
          <p><strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
          <p><strong>Phone:</strong> ${formData.phone}</p>
          <p><strong>LinkedIn:</strong> <a href="${formData.linkedin}">${formData.linkedin}</a></p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;"/>
          <h3 style="color: #333;">Summary:</h3>
          <p style="white-space: pre-wrap; color: #555; line-height: 1.6;">${formData.summary}</p>
        </div>
      `;

      const turnstilePass = await getTurnstilePass(turnstileToken);

      try {
        await fetch('/api/save-job-application', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, turnstileToken, turnstilePass, hp_company_website: honeypot })
        });
      } catch (e) {
        console.error("Failed to save to db", e);
      }

      const result = await sendEmailViaResend(
        `New Application: ${formData.name}`,
        htmlContent,
        [{ filename: file.name, content: base64Content }],
        'namaste@purplebluehouse.com',
        { turnstileToken, turnstilePass, hp_company_website: honeypot }
      );

      setIsSubmitting(false);
      if (result.success) {
        setStatus('success');
        setTimeout(() => onClose(), 3000);
      } else {
        setStatus('error');
      }
    };
  };

  return (
    <div className="fixed inset-0 z-[200000] flex items-center justify-center p-4 sm:p-8 bg-black/60 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-[#0A103D] border border-white/10 p-8 sm:p-10 rounded-[24px] max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
          <X size={20} />
        </button>

        <h3 className="t-display font-light mb-2 text-white">{formDataSettings?.careersModalTitle || 'Want to work with us?'}</h3>
        <p className="t-body text-white/50 mb-8">
          {formDataSettings?.careersModalText || 'We are always looking for visionary strategists and artists. Send us your profile below.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot field for bot protection */}
          <input
            type="text"
            name="hp_company_website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            style={{ display: 'none', position: 'absolute', left: '-9999px' }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required name="name" value={formData.name} onChange={handleInputChange} type="text" placeholder={formDataSettings?.namePlaceholder || 'Full Name*'} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-4 py-3 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30 font-secondary" />
            <input required name="phone" value={formData.phone} onChange={handleInputChange} type="tel" placeholder={formDataSettings?.phonePlaceholder || 'Phone Number*'} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-4 py-3 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30 font-secondary" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required name="email" value={formData.email} onChange={handleInputChange} type="email" placeholder={formDataSettings?.emailPlaceholder || 'Email Address*'} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-4 py-3 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30 font-secondary" />
            <input required name="linkedin" value={formData.linkedin} onChange={handleInputChange} type="url" placeholder={formDataSettings?.linkedinPlaceholder || 'LinkedIn URL*'} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-4 py-3 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30 font-secondary text-ellipsis overflow-hidden min-w-0" />
          </div>

          <textarea required name="summary" value={formData.summary} onChange={handleInputChange} placeholder={formDataSettings?.summaryPlaceholder || 'Tell us about yourself and what you do best...*'} rows="4" className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-4 py-3 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30 font-secondary resize-none custom-scrollbar" />

          <div className="border border-white/10 bg-white/[0.02] rounded-[16px] p-2 overflow-hidden focus-within:border-white/30 transition-colors mt-2">
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              required
              className="w-full text-[12px] md:text-[13px] tracking-[0.2em] uppercase font-bold text-white/60 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:bg-white/10 file:text-white hover:file:bg-white/20 file:cursor-pointer font-secondary cursor-pointer"
            />
          </div>

          <TurnstileWidget
            onVerify={setTurnstileToken}
            onExpire={() => setTurnstileToken('')}
            className="justify-center"
          />

          <div className="pt-2">
            {status === 'success' ? (
              <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-[12px] text-center font-secondary t-body">
                Profile sent successfully!
              </div>
            ) : status === 'error' ? (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-[12px] text-center font-secondary t-body">
                Failed to send. Please try again or email us directly.
              </div>
            ) : (
              <button
                disabled={!file || isSubmitting}
                type="submit"
                className="w-full py-4 rounded-[12px] bg-white text-black font-medium t-body font-secondary hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {formDataSettings?.sendingText || 'Sending...'}</> : (formDataSettings?.sendProfileBtn || 'Send Profile')}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
};



const palette = {
  // ── Primary Colours ──
  bg: '#010d54',        // 30% Navy
  bgDeep: '#010d54',    // Navy (solid, no fake shadows)
  panel: '#0c185c',     // Elevated Navy for cards
  primary: '#6865fa',   // 60% Purple — dominant surfaces, buttons, key UI
  secondary: '#d4cefc', // 30% Light Purple — soft backgrounds, text highlights
  blue: '#2a97d9',      // Secondary: Medium Blue — links, interactive accents
  accent: '#ffcd00',    // 10% Yellow — notification dots, tiny badges only
  // ── Secondary Colours ──
  purple: '#a173dd',    // Lavender Purple — hover states, tags, soft accents
  green: '#93d435',     // Lime Green — success indicators, status badges
  orange: '#b9d5ff',    // Light Blue — section tints, card borders, subtle fills
  text: '#F4F4F5',
  charcoal: '#302f2f',  // Dark Charcoal — footer, deep contrast sections
  lightBlue: '#b9d5ff', // Light Blue alias
  medBlue: '#2a97d9',   // Medium Blue alias
  lavender: '#af73dd',  // Lavender alias
  lime: '#93d435',      // Lime alias
  fonts: {
    primary: "'Space Grotesk', sans-serif",
    secondary: "'Karla', sans-serif"
  }
};

// ─── FRONT-PAGE 60·30·10 COLOR DISTRIBUTION ──────────────────────────────
// The brand palette, beautifully divided across the homepage:
//   • 60% Purple   #6865fa  — dominant. Carries the largest surfaces (hero, key sections, CTA).
//   • 30% Navy + Lavender   #010d54 / #d4cefc  — supporting bands that frame the purple.
//   • 10% Yellow   #ffcd00  — accents only (dots, labels, CTA glow, one divider).
// Applied PER SECTION on the front page; the global `palette` is left unchanged
// so every sub-page keeps its current look.
const SURFACE = {
  purple:     '#6865fa',  // solid statement surfaces — white text reads at AA here
  // content sections: a visible #6865fa band at the top melting into deep indigo,
  // so dominant purple stays on screen while muted white copy remains readable.
  purpleDeep: 'linear-gradient(180deg, #6865fa 0%, #2e2b96 34%, #131258 100%)',
  navy:       '#010d54',
  lavender:   '#d4cefc',
  ink:        '#010d54',  // dark text for light (lavender) sections
};

const hexToRgba = (hex, alpha) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})` : `rgba(138, 92, 255, ${alpha})`;
};

const hexToRgbStr = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '104, 101, 250';
};

// --- STRATEGIC DATA DICTIONARY ---

const QUIZ_QUESTIONS = [
  {
    id: 'q1_stage',
    title: 'Q1. What stage is your brand currently in?',
    multiSelect: false,
    options: [
      { id: 'q1_s1', label: 'We are launching a new brand', routes: [{ id: 'BB', weight: 3 }, { id: 'SAS', weight: 1 }] },
      { id: 'q1_s2', label: 'We are refreshing an existing brand', routes: [{ id: 'BB', weight: 2 }, { id: 'STC', weight: 1 }] },
      { id: 'q1_s3', label: 'We are scaling into new markets or audiences', routes: [{ id: 'BB', weight: 2 }, { id: 'SAS', weight: 2 }, { id: 'STC', weight: 1 }] },
      { id: 'q1_s4', label: 'We have multiple offerings and need more clarity', routes: [{ id: 'SAS', weight: 2 }, { id: 'BB', weight: 2 }] },
      { id: 'q1_s5', label: 'We have a brand, but it does not feel aligned anymore', routes: [{ id: 'BB', weight: 3 }] },
    ]
  },
  {
    id: 'q2_unclear',
    title: 'Q2. What feels unclear or inconsistent right now?',
    multiSelect: true,
    options: [
      { id: 'q2_o1', label: 'Our messaging changes across platforms', routes: [{ id: 'BB', weight: 2 }, { id: 'STC', weight: 1 }] },
      { id: 'q2_o2', label: 'Our internal teams interpret the brand differently', routes: [{ id: 'BB', weight: 3 }] },
      { id: 'q2_o3', label: 'Our logo, colours, or visuals do not feel strong enough', routes: [{ id: 'BB', weight: 3 }] },
      { id: 'q2_o4', label: 'Our brand story is not clear', routes: [{ id: 'SAS', weight: 3 }] },
      { id: 'q2_o5', label: 'Our decks, templates, and collaterals are inconsistent', routes: [{ id: 'BB', weight: 2 }] },
      { id: 'q2_o6', label: 'Our audience does not fully understand what we do', routes: [{ id: 'SAS', weight: 2 }, { id: 'STC', weight: 1 }] },
    ]
  },
  {
    id: 'q3_build',
    title: 'Q3. What are you trying to build or improve?',
    multiSelect: true,
    options: [
      { id: 'q3_o1', label: 'A full brand identity', routes: [{ id: 'BB', weight: 3 }] },
      { id: 'q3_o2', label: 'A stronger story for our product, innovation, or institution', routes: [{ id: 'SAS', weight: 3 }] },
      { id: 'q3_o3', label: 'A scalable design system', routes: [{ id: 'BB', weight: 3 }] },
      { id: 'q3_o4', label: 'Website structure and content', routes: [{ id: 'STC', weight: 2 }, { id: 'SAS', weight: 1 }] },
      { id: 'q3_o5', label: 'Social media and content direction', routes: [{ id: 'STC', weight: 3 }] },
      { id: 'q3_o6', label: 'Launch or go-to-market communication', routes: [{ id: 'SAS', weight: 2 }, { id: 'STC', weight: 1 }] },
      { id: 'q3_o7', label: 'Event, experience, or on-ground branding', routes: [{ id: 'STC', weight: 2 }, { id: 'BB', weight: 1 }] },
      { id: 'q3_o8', label: 'Products, merchandise, kits, or brand collectibles', routes: [{ id: 'SAS', weight: 2 }, { id: 'BB', weight: 1 }] },
    ]
  },
  {
    id: 'q4_showup',
    title: 'Q4. Where will this brand need to show up?',
    multiSelect: true,
    options: [
      { id: 'q4_o1', label: 'Website', routes: [{ id: 'STC', weight: 2 }] },
      { id: 'q4_o2', label: 'Social media', routes: [{ id: 'STC', weight: 2 }] },
      { id: 'q4_o3', label: 'Investor or stakeholder decks', routes: [{ id: 'SAS', weight: 2 }, { id: 'BB', weight: 1 }] },
      { id: 'q4_o4', label: 'Internal teams', routes: [{ id: 'BB', weight: 2 }] },
      { id: 'q4_o5', label: 'Events or conferences', routes: [{ id: 'STC', weight: 2 }] },
      { id: 'q4_o6', label: 'Physical spaces', routes: [{ id: 'BB', weight: 2 }] },
      { id: 'q4_o7', label: 'Product packaging', routes: [{ id: 'BB', weight: 1 }, { id: 'SAS', weight: 2 }] },
      { id: 'q4_o8', label: 'Creator or community activations', routes: [{ id: 'SAS', weight: 2 }, { id: 'STC', weight: 1 }] },
      { id: 'q4_o9', label: 'Policy, research, or knowledge platforms', routes: [{ id: 'SAS', weight: 3 }] },
    ]
  },
  {
    id: 'q5_support',
    title: 'Q5. What kind of support are you expecting from PBH?',
    multiSelect: true,
    options: [
      { id: 'q5_o1', label: 'Help us diagnose what is missing', routes: [{ id: 'BB', weight: 2 }] },
      { id: 'q5_o2', label: 'Help us build the brand foundation', routes: [{ id: 'BB', weight: 3 }] },
      { id: 'q5_o3', label: 'Help us explain a complex idea simply', routes: [{ id: 'SAS', weight: 3 }] },
      { id: 'q5_o4', label: 'Help us create a complete visual system', routes: [{ id: 'BB', weight: 3 }] },
      { id: 'q5_o5', label: 'Help us prepare for launch or scale', routes: [{ id: 'SAS', weight: 2 }, { id: 'STC', weight: 1 }] },
      { id: 'q5_o6', label: 'Help us create content and communication systems', routes: [{ id: 'STC', weight: 3 }] },
      { id: 'q5_o7', label: 'Help us create brand experiences or events', routes: [{ id: 'SAS', weight: 2 }, { id: 'STC', weight: 2 }] },
    ]
  },
  {
    id: 'q6_duration',
    title: 'What kind of engagement are you looking for?',
    multiSelect: false,
    hint: 'At PBH, meaningful brand-building usually needs a medium to long-term process. Choose the engagement window closest to your current need.',
    options: [
      { id: 'q6_o1', label: '6-month engagement', desc: 'Best for a focused but complete brand-building process across strategy, identity, and communication systems.' },
      { id: 'q6_o2', label: '1-year engagement', desc: 'Best for long-term brand transformation, rollout, ecosystem storytelling, and sustained communication.' },
      { id: 'q6_o3', label: '3-month focused engagement', desc: 'Best for limited-scope interventions with fewer deliverables.' },
    ]
  },
];

// Default blueprint deliverables auto-selected per route
const ROUTE_BLUEPRINTS = {
  'BB':  ['D001','D002','D003','D004','D005','D006','D007','D008','D009','D010','D011','D012','D013','D014','D015','D016','D017','D018','D019','D020','D021','D022','D023','D024','D025','D026','D027'],
  'SAS': ['D037','D038','D039','D040','D041','D042','D043','D044','D045','D046','D047','D048','D049','D050','D051','D054','D055','D056','D057','D058','D062','D064','D065'],
  'STC': ['D066','D067','D068','D069','D070','D072','D073','D074','D075','D077','D078','D079','D080','D081','D082','D083','D084','D087','D088','D089','D090','D091','D092','D094'],
};

// 3-month: foundational deliverables only (one route, max 8 items)
const ROUTE_BLUEPRINTS_3M = {
  'BB':  ['D001','D002','D003','D004','D005','D006','D007','D008'],
  'SAS': ['D037','D038','D039','D040','D041','D042','D043','D058'],
  'STC': ['D066','D067','D068','D069','D070','D087','D088','D072'],
};

const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const TEAM_MEMBERS_MASTER = [
  { id: "leader_1", category: "founder", name: "Founder Name", role: "Chief Executive Officer", bio: "Creative leadership shaped by government, media tech, and SciArt.\nPrerita brings clarity, storytelling instinct, and a global lens to breakthrough ideas.", image: TRANSPARENT_PIXEL, quote: "I'm a big idea person, who loves to tell stories, problem solve and build brands that outlast trends.", linkedin: "https://linkedin.com" },
  { id: "leader_2", category: "founder", name: "Partner Name", role: "Creative Director", bio: "The artistic force translating complex logic into stunning visual narratives.", image: TRANSPARENT_PIXEL, quote: "Design is not decoration — it's communication at its most refined.", linkedin: "https://linkedin.com" },
  { id: "creator_1", category: "coreTeam", name: "Creator One", role: "Brand Strategist", image: TRANSPARENT_PIXEL, quote: null, linkedin: "https://linkedin.com" },
  { id: "creator_2", category: "coreTeam", name: "Creator Two", role: "Lead Designer", image: TRANSPARENT_PIXEL, quote: "Every pixel should earn its place on the screen.", linkedin: "https://linkedin.com" },
  { id: "creator_3", category: "coreTeam", name: "Creator Three", role: "Storyteller", image: TRANSPARENT_PIXEL, quote: null, linkedin: "https://linkedin.com" },
  { id: "creator_4", category: "coreTeam", name: "Creator Four", role: "Digital Architect", image: TRANSPARENT_PIXEL, quote: null, linkedin: "https://linkedin.com" },
  { id: "creator_5", category: "coreTeam", name: "Creator Five", role: "Motion Designer", image: TRANSPARENT_PIXEL, quote: "Movement is the language of emotion.", linkedin: "https://linkedin.com" },
  { id: "creator_6", category: "coreTeam", name: "Creator Six", role: "Content Strategist", image: TRANSPARENT_PIXEL, quote: null, linkedin: "https://linkedin.com" },
  { id: "creator_7", category: "coreTeam", name: "Creator Seven", role: "UX Researcher", image: TRANSPARENT_PIXEL, quote: null, linkedin: "https://linkedin.com" },
  { id: "creator_8", category: "coreTeam", name: "Creator Eight", role: "Creative Producer", image: TRANSPARENT_PIXEL, quote: null, linkedin: "https://linkedin.com" }
];

const CORE_VALUES_MASTER = [
  { id: "cv_1", title: "Collaboration", desc: "We co-create with you, not for you." },
  { id: "cv_2", title: "Science & Art", desc: "We bridge the divide between logic and imagination." },
  { id: "cv_3", title: "Creator Empowerment", desc: "We ignite your vision with the fuel of science and art." },
  { id: "cv_4", title: "Future-Oriented", desc: "We don't just build brands, we build legacies for the future." }
];

const TIMELINE_MASTER = [
  { id: "tl_1", year: "The Inception", title: "Identifying the Gap", desc: "Recognizing that Indian innovators lacked a premium voice on the global stage, the foundation of PBH was conceptualized." },
  { id: "tl_2", year: "The Framework", title: "Building the SciArt Method", desc: "Developing our proprietary framework that ensures every aesthetic decision is backed by strategic logic." },
  { id: "tl_3", year: "The Expansion", title: "The Global Shift", desc: "Co-creating with breakthrough brands worldwide, establishing the House as a premium strategic partner." }
];

const FRAMEWORK_MASTER = [
  { id: "fw_1", stepNumber: "1", title: "Discovery", description: "We begin by understanding the business, audience, market, internal teams, communication gaps, and growth context. We dig deep into the core mechanics of your innovation.", outputs: ["Brand Audit", "Stakeholder Interviews", "Competitor Landscape Mapping"] },
  { id: "fw_2", stepNumber: "2", title: "Clarity & Alignment", description: "We identify exactly where the brand is breaking — whether it's messaging, identity, storytelling, systems, campaigns, or internal execution pipelines.", outputs: ["Problem Clusters Identified", "Gap Analysis Document"] },
  { id: "fw_3", stepNumber: "3", title: "Route Mapping", description: "Based on these insights, we recommend one or more dedicated service ecosystems: Brand Boulevard (Identity), SciArt Saga (Innovation Story), or Storytelling Corner (Campaigns).", outputs: ["Strategic Route Assignment", "Resource Allocation"] },
  { id: "fw_4", stepNumber: "4", title: "Scope Building", description: "We lock in the foundation. Each route is broken down into specific line items, deliverables, priorities, dependencies, and precise timelines.", outputs: ["Custom Scope Blueprint", "Project Roadmap"] }
];

const FAQS_MASTER = [
  { id: "faq_1", question: "Do you work with international clients?", answer: "Yes. While our roots and Global HQ are in India, we co-create with breakthrough innovators all over the world." },
  { id: "faq_2", question: "Do you take on execution-only work?", answer: "Rarely. We believe execution without strategy is bound to fail. We prefer to build the strategic foundation first." }
];

const ROUTES_INFO = {
  'BB': { id: 'BB', title: 'Brand Boulevard', desc: 'Identity, positioning, messaging, and comprehensive brand systems.', expandedDesc: `You know that moment when your website says one thing, your pitch says another, and your product feels like a third story altogether.\n\nAnd somewhere in between, you're still trying to explain what you really do.\n\nThat feeling doesn't go away by designing one more thing.\n\nBrand Boulevard is where we sit with that discomfort.\n\nWe ask what hasn't been asked.\nWe align what your brand actually stands for.\nAnd then we build systems that carry that clarity everywhere.\n\nFrom Brand Workshops & Audits to Identity Systems to Design Systems to Collaterals that don't feel like an afterthought.\n\nFor Firefox Bicycles, this didn't stay on paper. It became a toddler product universe, where the brand started shaping the product itself.\n\nBecause when things align, you don't have to keep explaining. People just get it.`, icon: <Fingerprint className="w-6 h-6" />, type: 'primary', bestFor: 'Companies seeking a complete structural overhaul, from foundational positioning to a scalable visual identity system.', lineItems: [{ id: 'BB1', name: 'Brand workshop and Audit', desc: 'In-depth collaborative sessions to uncover core business gaps.' }, { id: 'BB2', name: 'Brand identity system', desc: 'Comprehensive visual and verbal identity creation.' }, { id: 'BB3', name: 'Design system', desc: 'Scalable component libraries for consistent execution.' }, { id: 'BB4', name: 'Giveaways, and collaterals', desc: 'Physical touchpoints that reinforce brand presence.' }, { id: 'BB5', name: 'Environmental branding', desc: 'Physical space branding, signage, and wayfinding for offices and events.' }] },
  'SAS': { id: 'SAS', title: 'SciArt Saga', desc: 'Storytelling, innovation communication, and experience-led narratives.', expandedDesc: `You know that kind of work people find fascinating but can't fully hold on to?\n\nThey understand it in the meeting. They nod. They ask the right questions.\n\nBut a few days later, the idea hasn't travelled.\n\nNot because the work isn't strong. Because it hasn't found its breakthrough expression yet.\n\nThat's where SciArt Saga comes in.\n\nWe bring logic and imagination together. Structure and story. Complex thinking and human feeling.\n\nWe take your work apart carefully through Innovation & Science Frameworks, then rebuild it into something people can understand, remember, and respond to.\n\nWe shape experiences and IP, build product stories that stay, and define Go-To-Market communication that carries the idea forward.\n\nFor Snow Leopard Trust, this meant making conservation feel closer, not distant.\n\nFor IIT Delhi's Centre of Excellence in Regulatory Affairs, it means translating electricity regulation into something people can navigate, not just read.\n\nBecause when something is truly understood, it doesn't need to be simplified.\n\nIt needs the right expression.`, icon: <Lightbulb className="w-6 h-6" />, type: 'blue', bestFor: 'Deep-tech or highly complex innovations needing to translate technical features into compelling, human-centric stories.', lineItems: [{ id: 'SS1', name: 'Innovation frameworks', desc: 'Structuring complex ideas into digestible core concepts.' }, { id: 'SS2', name: 'Experience and IP strategy', desc: 'Mapping user journeys and protecting core narratives.' }, { id: 'SS3', name: 'Product storytelling', desc: 'Translating technical features into compelling human stories.' }, { id: 'SS4', name: 'GTM communication', desc: 'Strategic messaging for successful market entry.' }] },
  'STC': { id: 'STC', title: 'Storytelling Corner', desc: 'Campaign ideas, creative direction, and execution-ready content.', expandedDesc: `You're showing up everywhere. But it doesn't feel like the same brand.\n\nYour social feels one way. Your website, another. Your events feel like they belong to a different world.\n\nAnd you can sense it. Even if you can't fully explain it.\n\nThat gap? That's where trust quietly drops.\n\nStorytelling Corner is where we bring it all together.\n\nWe define how your brand should feel - through Creative Direction\n- shape how it speaks through Social & Influencer Strategy\n- structure how it's experienced through Website Frameworks\n- and carry it into the real world through Event Branding\n\nFor Observer Research Foundation's Raisina Dialogue 2026, this meant creating a single, cohesive experience across a global stage.\n\nFor National Stock Exchange of India, our work focuses on building design and information systems across collaterals, so everything feels like it comes from one place.\n\nBecause people don't remember isolated moments. They remember how consistently you showed up.`, icon: <Rocket className="w-6 h-6" />, type: 'purple', bestFor: 'Established brands looking for high-impact campaign execution, continuous content systems, and creative direction.', lineItems: [{ id: 'SC1', name: 'Creative direction', desc: 'Guiding the overarching artistic vision for campaigns.' }, { id: 'SC2', name: 'Social and influencer', desc: 'Dynamic content strategies and community engagement.' }, { id: 'SC3', name: 'Website framework', desc: 'Structuring the digital home, from information architecture to UI.' }, { id: 'SC4', name: 'Event branding', desc: 'Immersive environmental design for physical activations.' }] }
};

const DELIVERABLES_MASTER = [
  { id: 'D001', lineItem: 'BB1', name: 'Brand Discovery Workshop', interdependence: 'None', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D002', lineItem: 'BB1', name: 'Brand Audit', interdependence: 'None', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D003', lineItem: 'BB1', name: 'Stakeholder Interviews Summary', interdependence: 'D001', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D004', lineItem: 'BB1', name: 'Competitor Landscape Mapping', interdependence: 'D002', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D005', lineItem: 'BB1', name: 'Audience Understanding Snapshot', interdependence: 'D001', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D006', lineItem: 'BB1', name: 'Brand Gap Analysis', interdependence: 'D002, D003, D004', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D007', lineItem: 'BB1', name: 'Positioning Territories', interdependence: 'D006', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D008', lineItem: 'BB1', name: 'Workshop Summary Deck', interdependence: 'D001, D006', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D009', lineItem: 'BB2', name: 'Logo (Primary), Variants and Usage', interdependence: 'D007', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D010', lineItem: 'BB2', name: 'Brand Values, Tone & Voice', interdependence: 'D009', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D011', lineItem: 'BB2', name: 'Brand Personality Mapping', interdependence: 'D009', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D012', lineItem: 'BB2', name: 'Typography System', interdependence: 'D007', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D013', lineItem: 'BB2', name: 'Color Palette', interdependence: 'D007', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D014', lineItem: 'BB2', name: 'Visual Language', interdependence: 'D009, D013', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D015', lineItem: 'BB2', name: 'Iconography Style', interdependence: 'D014', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D016', lineItem: 'BB2', name: 'Imagery & Photography', interdependence: 'D014', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D017', lineItem: 'BB2', name: 'Brand Guidelines', interdependence: 'D009, D012, D013, D014', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D018', lineItem: 'BB2', name: 'Mission & Vision', interdependence: 'D017', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D019', lineItem: 'BB3', name: 'Layout Grid System', interdependence: 'D017', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D020', lineItem: 'BB3', name: 'Typography Hierarchy', interdependence: 'D012', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D021', lineItem: 'BB3', name: 'Color Application Rules', interdependence: 'D013', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D022', lineItem: 'BB3', name: 'Visual Consistency Rules', interdependence: 'D014', primaryRouteDefault: 'BB', blueprintTier: '3-month' },
  { id: 'D023', lineItem: 'BB3', name: 'Social Templates', interdependence: 'D019, D021', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D024', lineItem: 'BB3', name: 'Presentation Templates', interdependence: 'D019', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D025', lineItem: 'BB3', name: 'Document Templates', interdependence: 'D019', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D026', lineItem: 'BB3', name: 'UI Components', interdependence: 'D019, D014', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D027', lineItem: 'BB3', name: 'Design System Manual', interdependence: 'D019-D026', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D028', lineItem: 'BB4', name: 'Visiting Cards', interdependence: 'D017', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D029', lineItem: 'BB4', name: 'Letterheads', interdependence: 'D017', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D030', lineItem: 'BB4', name: 'Email Signatures', interdependence: 'D017', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D031', lineItem: 'BB4', name: 'Merchandise', interdependence: 'D014', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D032', lineItem: 'BB4', name: 'Brochures / Flyers', interdependence: 'D017', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D033', lineItem: 'BB4', name: 'Lanyards / Badges', interdependence: 'D034', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D034', lineItem: 'BB4', name: 'Event Collaterals', interdependence: 'D014', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D035', lineItem: 'BB4', name: 'Packaging Design', interdependence: 'D013, D014', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D036', lineItem: 'BB4', name: 'Packaging System', interdependence: 'D035', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D095', lineItem: 'BB5', name: 'Main Entrance Signage', interdependence: 'D017', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D096', lineItem: 'BB5', name: 'Reception or Welcome Wall', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D097', lineItem: 'BB5', name: 'Office / Studio Wall Graphics', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D098', lineItem: 'BB5', name: 'Direction Signs Inside the Space', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D099', lineItem: 'BB5', name: 'Room or Zone Names', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D100', lineItem: 'BB5', name: 'Brand Message Walls', interdependence: 'D014', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D101', lineItem: 'BB5', name: 'Glass Stickers or Partition Graphics', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D102', lineItem: 'BB5', name: 'Posters or Framed Visuals', interdependence: 'D014', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D103', lineItem: 'BB5', name: 'Pantry / Common Area Branding', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D104', lineItem: 'BB5', name: 'Workshop or Event Corner Branding', interdependence: 'D095', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D105', lineItem: 'BB5', name: 'Print-Ready Files for Vendors', interdependence: 'D095-D104', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D106', lineItem: 'BB5', name: 'Installation Guidance', interdependence: 'D105', primaryRouteDefault: 'BB', phaseTwoFor6M: true },
  { id: 'D037', lineItem: 'SS1', name: 'Innovation Framework', interdependence: 'None', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D038', lineItem: 'SS1', name: 'Policy/Whitepaper Templates', interdependence: 'D037', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D039', lineItem: 'SS1', name: 'Publication Templates', interdependence: 'D038', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D040', lineItem: 'SS1', name: 'Brand Nomenclature', interdependence: 'D037', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D041', lineItem: 'SS1', name: 'Innovative Leave-Behinds', interdependence: 'D040', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D042', lineItem: 'SS1', name: 'SciArt Brand Architecture', interdependence: 'D037', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D043', lineItem: 'SS1', name: 'Innovation Storytelling Deck', interdependence: 'D037-D042', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D044', lineItem: 'SS2', name: 'Brand IP Concepts', interdependence: 'D040', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D045', lineItem: 'SS2', name: 'Experience Concepts', interdependence: 'D044', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D046', lineItem: 'SS2', name: 'Interactive Installations', interdependence: 'D044', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D047', lineItem: 'SS2', name: 'Experience Booths', interdependence: 'D044', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D048', lineItem: 'SS2', name: 'Kiosk Design', interdependence: 'D044', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D049', lineItem: 'SS2', name: 'Curated Community Building', interdependence: 'D040', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D050', lineItem: 'SS2', name: 'Micro-Events Strategy', interdependence: 'D044-D049', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D051', lineItem: 'SS3', name: 'Product Narrative', interdependence: 'D040', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D054', lineItem: 'SS3', name: 'Product Positioning', interdependence: 'D051', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D055', lineItem: 'SS3', name: 'Product Nomenclature', interdependence: 'D054', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D056', lineItem: 'SS3', name: 'Packaging Story', interdependence: 'D051', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D057', lineItem: 'SS3', name: 'Product Story Deck', interdependence: 'D051, D054, D055, D056', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D058', lineItem: 'SS4', name: 'Go-To Market Strategy', interdependence: 'D051', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D062', lineItem: 'SS4', name: 'Product Launch Strategy', interdependence: 'D058', primaryRouteDefault: 'SAS', blueprintTier: '3-month' },
  { id: 'D064', lineItem: 'SS4', name: 'Launch & PR Kit', interdependence: 'D058', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D065', lineItem: 'SS4', name: 'GTM Playbook', interdependence: 'D058, D062, D064', primaryRouteDefault: 'SAS', phaseTwoFor6M: true },
  { id: 'D066', lineItem: 'SC1', name: 'Campaign Concepts & Strategy', interdependence: 'D058', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D067', lineItem: 'SC1', name: 'Visual Direction Boards', interdependence: 'D014', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D068', lineItem: 'SC1', name: 'Content Themes', interdependence: 'D072', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D069', lineItem: 'SC1', name: 'Art Direction', interdependence: 'D067', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D070', lineItem: 'SC1', name: 'Shoot Direction', interdependence: 'D069', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D072', lineItem: 'SC2', name: 'Content Strategy', interdependence: 'D058', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D073', lineItem: 'SC2', name: 'Content Buckets', interdependence: 'D072', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D074', lineItem: 'SC2', name: 'Monthly Plan', interdependence: 'D073', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D075', lineItem: 'SC2', name: 'Influencer Strategy', interdependence: 'D072', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D077', lineItem: 'SC2', name: 'Post/Reel Directions', interdependence: 'D072', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D078', lineItem: 'SC2', name: 'Engagement Hooks', interdependence: 'D072', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D079', lineItem: 'SC2', name: 'Social Playbook', interdependence: 'D072, D073, D074, D075, D077, D078', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D080', lineItem: 'SC3', name: 'Information Architecture', interdependence: 'D058', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D081', lineItem: 'SC3', name: 'Website Audit and Page Flow', interdependence: 'D080', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D082', lineItem: 'SC3', name: 'User Journey Mapping', interdependence: 'D080', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D083', lineItem: 'SC3', name: 'Website Copywriting', interdependence: 'D058', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D084', lineItem: 'SC3', name: 'Website UI/UX', interdependence: 'D081', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D087', lineItem: 'SC4', name: 'Event Theme', interdependence: 'D058', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D088', lineItem: 'SC4', name: 'Event Identity', interdependence: 'D087', primaryRouteDefault: 'STC', blueprintTier: '3-month' },
  { id: 'D089', lineItem: 'SC4', name: 'Stage Design', interdependence: 'D088', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D090', lineItem: 'SC4', name: 'Collateral System', interdependence: 'D088', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D091', lineItem: 'SC4', name: 'Delegate Kits', interdependence: 'D090', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D092', lineItem: 'SC4', name: 'Signage System', interdependence: 'D090', primaryRouteDefault: 'STC', phaseTwoFor6M: true },
  { id: 'D094', lineItem: 'SC4', name: 'Event Toolkit', interdependence: 'D087, D088, D089, D090, D091, D092', primaryRouteDefault: 'STC', phaseTwoFor6M: true }
];

// O(1) lookup map — avoids repeated .find() across renders
const DELIVERABLES_BY_ID = new Map(DELIVERABLES_MASTER.map(d => [d.id, d]));
// Deliverables intentionally retired from the active masterlist (per the
// CHANGE-spreadsheet sync). Some of these still exist as un-deleted documents
// in Sanity, so `finalDeliverables` explicitly excludes them below — otherwise
// the ID-union merge with CMS data would silently resurrect them.
const RETIRED_DELIVERABLE_NAMES = {
  D052: 'Feature-Benefit Mapping',
  D053: 'Use-case Storytelling',
  D059: 'Messaging Framework',
  D060: 'Audience Segmentation',
  D061: 'Campaign Hooks',
  D063: 'Content Direction',
  D071: 'Creative Deck',
  D076: 'Campaign Ideas',
  D085: 'CTA Strategy',
  D086: 'Developer Brief',
  D093: 'Hybrid Integration'
};
const RETIRED_DELIVERABLE_IDS = new Set(Object.keys(RETIRED_DELIVERABLE_NAMES));

const DELIVERABLE_NAME_FALLBACKS = {
  ...Object.fromEntries(DELIVERABLES_MASTER.map(d => [d.id, d.name])),
  ...RETIRED_DELIVERABLE_NAMES
};

const CASE_STUDIES = [
  {
    id: 'cs0',
    client: 'Arise Ventures',
    sector: 'Venture Capital',
    challenge: 'Designing a fearless identity for bold capital and visionary founders.',
    route: 'Brand Boulevard',
    tags: ['Venture Capital', 'Brand Identity', 'Visual System'],
    type: 'accent',
    overview: 'Arise Ventures is a global early-stage venture capital firm investing in transformative tech startups across Consumer, Climate, and Enterprise sectors. The brand needed to move from a functional identity to a sharper, more unified presence that could carry its ambition, founder-first philosophy, and global outlook.',
    solution: 'We translated the idea of “backing the bold” into a living brand system built around movement, momentum, and moonshots. The identity uses a ripple-inspired logomark, constellation-led visual language, and high-energy gradients to create a future-ready venture capital brand with confidence and depth.',
    roles: [
      'Brand Strategy',
      'Visual Identity System',
      'Logo & Logomark Design',
      'Investor Communication',
      'Social & Event Collaterals'
    ],
    results: [
      'Unified identity across India, US, and Singapore presence',
      'Sharper founder-facing brand narrative for Consumer, Climate, and Enterprise sectors',
      'Scalable brand ecosystem across decks, social templates, banners, and digital touchpoints'
    ],
    colors: ['#FFCD00', '#6865FA', '#010D54', '#F4F4F5'],
    fullStory: {
      heroImg: 'https://static.wixstatic.com/media/32f09f_075a9f91e6064746bf9f928ac934a255~mv2.png?q=80&w=2564&auto=format&fit=crop',
      challenge: 'Arise Ventures entered a critical growth phase where its brand needed to evolve to reflect its ambition and values. The existing visual identity lacked the coherence required to unify its presence across platforms and did not fully express its legacy.',
      strategy: 'The rebrand began with one strategic question: what does it mean to back the bold? PBH translated that into a living visual identity rooted in movement, momentum, and moonshots.',
      execution: 'Grounded in stakeholder conversations, we built a design system of gradients, ripple logic, and constellation-inspired elements reflecting scale and interconnectedness. From stage banners to social templates, the visual language is built to travel.',
      stats: [
        { label: 'Global Presence', val: 'IN, US, SG' },
        { label: 'Sectors', val: 'Consumer, Climate, Enterprise' },
        { label: 'Brand Ecosystem', val: 'Unified' }
      ],
      images: [
        'https://static.wixstatic.com/media/32f09f_28b10af106e84cbfbbf05ba35bf0d70d~mv2.png?q=80&w=2000&auto=format&fit=crop',
        'https://static.wixstatic.com/media/32f09f_02f0028942054129a7b05d02cebc118a~mv2.png?q=80&w=2000&auto=format&fit=crop',
        'https://static.wixstatic.com/media/32f09f_f393263a5ec54885b6b72f37efaf2bf6~mv2.png?q=80&w=2000&auto=format&fit=crop'
      ]
    }
  },
  {
    id: 'earthy-souls',
    client: 'Earthy Souls',
    sector: 'FMCG',
    route: 'Brand Boulevard',
    tags: ['Branding', 'Visual Identity', 'Packaging'],
    roles: ['Brand Identity', 'Packaging Design', 'Visual System'],
    type: 'accent',
    overview: 'Loading Earthy Souls case study...',
    solution: 'A craft-forward identity rooted in earthy warmth, editorial restraint, and system-led packaging that travels across retail and digital touchpoints.',
  },
  {
    id: 'cs1', client: 'Aura Skincare', sector: 'Beauty', challenge: 'Elevating a cult favorite skincare line into a globally recognized luxury lifestyle brand.', route: 'Visual Identity', tags: ['Beauty', 'Packaging', 'Identity'], type: 'primary',
    overview: 'Aura Skincare was beloved by dermatologists but ignored by the luxury lifestyle market. Their clinical aesthetic was highly functional but lacked the emotional resonance required to compete on a global stage.',
    solution: 'We stripped away the clinical sterility and introduced a warm, ethereal aesthetic. The new system relies on subtle gradients, elegant serif typography, and tactile, sustainable packaging that feels like a premium lifestyle choice rather than a medical prescription.',
    roles: ['Brand Strategy', 'Visual Identity System', 'Packaging Design', 'E-commerce UI'],
    results: ['400% increase in D2C sales in Q1', 'Stocked in 50+ premium retail locations', 'Awarded "Best Rebrand" at Beauty Innovator Awards'],
    colors: ['#6865FA', '#E8E7FF', '#010D54', '#FFFFFF']
  },
  {
    id: 'cs2', client: 'Lumina Tech', sector: 'Technology', challenge: 'Humanizing a complex AI platform through an approachable, vibrant, and modern design system.', route: 'Digital Experience', tags: ['Tech', 'UI/UX', 'Digital'], type: 'blue',
    overview: 'Lumina’s AI engine was incredibly powerful, but their enterprise interface was intimidating and overly technical, causing high drop-off rates during initial user onboarding.',
    solution: 'We designed a "SciArt" interface that uses dynamic data visualizations as art. We replaced dense tables with fluid, color-coded components, turning complex data processing into an intuitive, visually stunning user experience.',
    roles: ['UX/UI Design', 'Data Visualization', 'Digital Brand Guidelines', 'Interaction Design'],
    results: ['Reduced onboarding time by 65%', 'Increased daily active users by 210%', 'Secured Series B funding post-launch'],
    colors: ['#2A97D9', '#051838', '#FFCD00', '#F4F4F5']
  },
  {
    id: 'cs3', client: 'Novus Fin', sector: 'Finance', challenge: 'Transforming a legacy financial institution into a modern, creator-led fintech platform.', route: 'Brand Strategy', tags: ['Fintech', 'Positioning', 'Campaign'], type: 'purple',
    overview: 'Novus Fin was seen as a traditional, slow-moving bank. To capture the next generation of wealth creators, they needed a radical departure from corporate finance tropes.',
    solution: 'We rebuilt the Novus narrative around "Empowered Creation." The visual identity was shifted to high-contrast neon on dark mode backgrounds, speaking the language of modern tech rather than legacy banking.',
    roles: ['Brand Repositioning', 'Tone of Voice', 'Launch Campaign', 'App Design'],
    results: ['Acquired 100k+ new Gen-Z users in 3 months', 'Ranked Top 3 Fintech Apps on App Store', 'Viral social media launch campaign'],
    colors: ['#AF73DD', '#111111', '#93D435', '#FFFFFF']
  },
  {
    id: 'cs4', client: 'Aero Dynamics', sector: 'Aviation', challenge: 'Communicating sustainable aviation solutions through powerful SciArt storytelling.', route: 'Narrative', tags: ['Sustainability', 'Storytelling', 'B2B'], type: 'green',
    overview: 'Aero Dynamics engineered a zero-emission propulsion system, but their B2B marketing material was bogged down in engineering specs, failing to communicate the global impact.',
    solution: 'We crafted the "Blue Sky Protocol" narrative. Moving away from technical jargon, we built an immersive B2B digital experience that visualized the environmental and economic impact of their engines through striking 3D web experiences.',
    roles: ['Strategic Narrative', '3D Web Experience', 'Investor Deck Design', 'B2B Storytelling'],
    results: ['$50M+ in pre-orders secured', 'Featured in top global sustainability summits', 'Brand adopted as industry standard case study'],
    colors: ['#93D435', '#012015', '#2A97D9', '#E8F5E9']
  },
  {
    id: 'back-to-roots', client: 'Back To Roots', sector: 'Wellness', challenge: 'Building an Ayurvedic wellness brand that speaks to a modern audience without losing its roots.', route: 'Brand Boulevard', tags: ['Wellness', 'Identity', 'Packaging'], type: 'accent',
    overview: 'Back To Roots needed a brand system that honored its Ayurvedic heritage while feeling completely contemporary — warm, precise, and deeply human.',
    solution: 'A craft-forward identity rooted in earthy warmth, editorial restraint, and system-led packaging that travels across retail and digital touchpoints.',
    roles: ['Brand Identity', 'Packaging Design', 'Visual System', 'Collaterals'],
    results: ['Unified packaging language across 30+ SKUs', 'Retail-ready identity system', 'Digital and offline presence aligned'],
    colors: ['#C4793A', '#1A0F0A', '#F5E6C8', '#2C1A10']
  },
  {
    id: 'param-innovation', client: 'Param Innovation', sector: 'Deep Tech', challenge: 'Making quantum computing intelligence accessible and credible to enterprise decision-makers.', route: 'Sci-Art Saga', tags: ['Deep Tech', 'B2B', 'SciArt'], type: 'accent',
    overview: 'Param Innovation operates at the frontier of quantum computing. The challenge was translating extreme technical depth into a brand that commands authority without sacrificing human clarity.',
    solution: 'A laboratory-precision visual language — clinical, confident, and kinetic — built for decks, web, and investor communication.',
    roles: ['Brand Strategy', 'Visual Identity', 'Investor Deck', 'Web Direction'],
    results: ['Investor-ready brand presence', 'Identity adopted across all B2B touchpoints', 'Science-forward narrative framework'],
    colors: ['#C0906E', '#130D09', '#2A1D14', '#F4F4F5']
  },
  {
    id: 'snow-leopard-trust', client: 'Snow Leopard Trust', sector: 'Conservation', challenge: 'Creating a global conservation narrative that mobilises action across governments, institutions, and the public.', route: 'Sci-Art Saga', tags: ['Conservation', 'Storytelling', 'Global'], type: 'purple',
    overview: 'Snow Leopard Trust needed a story infrastructure that could travel — across South Asia, Central Asia, Europe, and the UK — and move governments, NGOs, and cultural voices to act.',
    solution: 'A SciArt narrative system that bridges institutional authority with human emotion, activating conservation through cultural reach and scientific rigour.',
    roles: ['Strategic Narrative', 'Experience Design', 'GTM Communication', 'Cultural Outreach'],
    results: ['Engagement from governments of Kyrgyzstan and Bhutan', 'Cultural voices including Dia Mirza and Jubin Nautiyal', 'Narrative reached across 12+ countries'],
    colors: ['#6865fa', '#010d54', '#d4cefc', '#F4F4F5'],
    fullStory: {
      images: [
        'https://cdn.sanity.io/images/5nzj8z3i/production/9a5a42fdcc91c97e0550125a6f4dd266511e1cc8-1661x938.heif',
        'https://cdn.sanity.io/images/5nzj8z3i/production/c6b544378f7ac942d730b7e993562408a6faf550-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/ab72e36533c51613f046d57a03b243df91c0e8d3-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/405789bcbd664de65650e522376685daa791f14d-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/45199026d1fd8e9fa9f20981f6f0c5d15848b407-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/d6b85fa4728dfde7624e13ee2434374ac63d9fe0-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/d82892b2fc65bc70e2bc9b49a0507495c1330d1e-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/7ee8e25a124d89d9049d5b32a8a41b115a6d3d5e-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/5e809d2e0aa855a425ac687e1b832a4a4bd785e6-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/2b9bdd18857be92128fa2287e1431b75d88ddedf-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/d6e6e30d65901d4b2fa58554a180702dd1e8b770-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/87e821cb7a52f41d7ee6acf0ef508b1d81cd8ee2-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/405cf67bf462d5e3fdea3a12095971043168b89f-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/c26867ef32b23b82efc6eab34c1fda4e94e8d2ed-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/7030e716d1669fb2723aef1c002f086318f87118-1736x2316.jpg',
        'https://cdn.sanity.io/images/5nzj8z3i/production/98f5515d8f54ef1b30fc15bccbc511308adbf541-1736x2316.jpg'
      ]
    }
  },
];

const journalBlock = (text, style = 'normal') => ({
  _type: 'block',
  style,
  children: [{ _type: 'span', text, marks: [] }]
});

const journalBullet = (text) => ({
  ...journalBlock(text),
  listItem: 'bullet',
  level: 1
});

const JOURNAL_ARTICLES = [
  {
    id: 'brand-communication-studio',
    tag: 'Perspective',
    title: 'Why Do We Call Ourselves a Brand Communication Studio, Not an Agency?',
    time: '5 min read',
    type: 'primary',
    excerpt: 'A brand communication studio works closely with an organisation to understand its ideas, define its strategic direction and shape how the brand is experienced across different touchpoints. PurpleBlue House operates as a studio because our role is not limited to executing communication requirements. We work alongside founders, innovators and institutions to decode complexity, identify the central brand problem and build a connected system of strategy, identity, storytelling and design. The distinction matters because breakthrough ideas rarely need more content alone. They need clarity, interpretation and sustained creative involvement.',
    author: 'PurpleBlue House',
    date: '2026-07-24',
    body: [
      journalBlock('How Is a Creative Studio Different from an Agency?', 'h3'),
      journalBlock('The difference is not simply about size. It is about the nature of the relationship and the depth of involvement.'),
      journalBullet('Traditional agency model often receives a defined brief. A Studio model frequently helps define the brief.'),
      journalBullet('An agency focuses on communication execution. A studio connects strategy, storytelling and design.'),
      journalBullet('An agency may work through separate departments. A studio builds through close interdisciplinary collaboration.'),
      journalBullet('An agency usually responds to individual requirements. A studio examines the larger brand system.'),
      journalBlock('An agency may be the right partner when an organisation needs high-volume or recurring execution against an established direction. A studio becomes valuable when the direction itself needs to be discovered, clarified or reimagined.'),
      journalBlock('Why Does This Distinction Matter for Innovators?', 'h3'),
      journalBlock('Breakthrough innovators frequently work with ideas that are technical, unfamiliar or difficult to explain. The product may be strong, but its meaning is not always immediately clear to investors, customers, partners or the wider public.'),
      journalBlock('In such cases, communication cannot begin with aesthetics alone. It must begin by answering a few fundamental questions:'),
      journalBullet('What is the real breakthrough?'),
      journalBullet('Why should the audience care?'),
      journalBullet('What makes the idea credible?'),
      journalBullet('How should the brand be understood and remembered?'),
      journalBlock('A brand strategy studio helps translate the answers into a coherent narrative and visual system without diluting the complexity of the innovation.')
    ]
  },
  { id: 'a1', tag: "Framework", title: "The Anatomy of a Breakthrough Brand.", time: "5 min read", type: "primary", excerpt: "Why some brands become movements while others remain just products.", author: "PBH Strategy", date: "Oct 12, 2025" },
  { id: 'a2', tag: "Perspective", title: "Why Aesthetics Cannot Save a Bad Strategy.", time: "4 min read", type: "blue", excerpt: "Design without direction is just decoration. Here is why strategy must lead.", author: "PBH Design", date: "Sep 28, 2025" },
  { id: 'a3', tag: "Analysis", title: "Humanizing Complex Tech for the Enterprise.", time: "6 min read", type: "purple", excerpt: "How to tell a compelling story when your product is highly technical.", author: "PBH Content", date: "Sep 15, 2025" },
  { id: 'a4', tag: "Culture", title: "The SciArt Approach in Practice.", time: "8 min read", type: "accent", excerpt: "A behind-the-scenes look at how our hybrid teams co-create.", author: "PBH Culture", date: "Aug 30, 2025" },
  { id: 'a5', tag: "Trend", title: "Scaling for the Next Decade.", time: "5 min read", type: "orange", excerpt: "Why sustainable growth requires a unified brand ecosystem.", author: "PBH Leadership", date: "Aug 12, 2025" },
  { id: 'a6', tag: "Guide", title: "Building a Repeatable Design System.", time: "7 min read", type: "green", excerpt: "Stop recreating the wheel. How to build systems that scale.", author: "PBH Systems", date: "Jul 22, 2025" }
];

const PROBLEM_DATA = [
  { title: "Unclear messaging", icon: <MessageSquare className="w-5 h-5" />, type: 'primary' },
  { title: "Generic visual identity", icon: <Fingerprint className="w-5 h-5" />, type: 'blue' },
  { title: "Low campaign engagement", icon: <Activity className="w-5 h-5" />, type: 'primary' },
  { title: "Disconnected teams", icon: <Layers className="w-5 h-5" />, type: 'purple' },
  { title: "No repeatable brand system", icon: <Command className="w-5 h-5" />, type: 'primary' }
];

// TODO: Fetch leads from Supabase instead of using in-memory array.
// The in-memory array resets on page load and only shows leads for the current session.
let GLOBAL_LEADS = [];

// --- UTILITIES FOR DEPENDENCY PARSING (TEMPLATE 2/3/5) ---
const parsePrerequisites = (field) => {
  if (field === "None" || !field) return [];
  const results = [];
  const parts = field.split(",");
  for (let part of parts) {
    part = part.trim();
    const rangeMatch = part.match(/^D\s*(\d{3})\s*[–-]\s*D\s*(\d{3})$/i);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1]);
      const end = parseInt(rangeMatch[2]);
      for (let n = start; n <= end; n++) {
        results.push("D" + String(n).padStart(3, "0"));
      }
    } else {
      const codeMatch = part.match(/^D\s*(\d{3})$/i);
      if (codeMatch) {
        results.push("D" + codeMatch[1].padStart(3, "0"));
      }
    }
  }
  return results;
};

const findUnmetPrerequisites = (deliverableId, currentSelections, deliverablesList = DELIVERABLES_MASTER) => {
  const unmet = [];
  const queue = [deliverableId];
  const visited = new Set();

  while (queue.length > 0) {
    const current = queue.pop();
    if (visited.has(current)) continue;
    visited.add(current);

    const deliv = deliverablesList.find(d => d.id === current);
    if (!deliv || deliv.interdependence === "None") continue;

    const prerequisites = parsePrerequisites(deliv.interdependence);
    for (const prereq of prerequisites) {
      if (!currentSelections.includes(prereq) && !unmet.includes(prereq)) {
        unmet.push(prereq);
        queue.push(prereq);
      }
    }
  }
  return unmet;
};

const findAllDependents = (deliverableId, currentSelections, deliverablesList = DELIVERABLES_MASTER) => {
  const dependents = [];
  for (const sel of currentSelections) {
    if (sel === deliverableId) continue;
    const unmet = findUnmetPrerequisites(sel, currentSelections.filter(x => x !== deliverableId), deliverablesList);
    if (unmet.includes(deliverableId)) {
      dependents.push(sel);
    }
  }
  return dependents;
};

const computeSuggestedStartingPoint = (selectedDelivs, priorities, deliverablesList = DELIVERABLES_MASTER) => {
  const fullScope = [...new Set(selectedDelivs)];
  for (const d of selectedDelivs) {
    const unmet = findUnmetPrerequisites(d, fullScope, deliverablesList);
    fullScope.push(...unmet);
  }

  const uniqueScope = [...new Set(fullScope)];
  const scopeObjects = uniqueScope.map(id => deliverablesList.find(x => x.id === id)).filter(Boolean);

  // Layer 0 and 1 items
  const layer01Ids = ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008', 'D037', 'D038', 'D039', 'D040', 'D041', 'D042', 'D043'];
  const foundations = scopeObjects.filter(d => layer01Ids.includes(d.id));

  if (foundations.length === 0) return scopeObjects[0]?.name || "N/A";
  if (foundations.length === 1) return foundations[0].name;

  const highPriorityPicks = selectedDelivs.filter(id => priorities[id] === 'High' || priorities[id] === 'Critical');
  if (highPriorityPicks.length > 0) {
    return foundations[0].name; // Simplified resolution for demo
  }
  return foundations[0].name;
};

// --- ANIMATION UTILITIES ---
const FadeUp = ({ children, delay = 0, className = "", style = {}, ...props }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });
  return (
    <motion.div layout={false} ref={ref} initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }} transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }} className={className} style={style} {...props}>
      {children}
    </motion.div>
  );
};

const StaggerGroup = ({ children, className = "", staggerDelay = 0.1 }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });
  return (
    <motion.div layout={false} ref={ref} initial="hidden" animate={isInView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: staggerDelay } } }} className={className}>
      {children}
    </motion.div>
  );
};

const StaggerItem = ({ children, className = "" }) => (
  <motion.div layout={false} variants={{ hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }} className={className}>
    {children}
  </motion.div>
);

const RevealText = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div layout={false} initial={{ y: "100%", opacity: 0, rotateZ: 2 }} animate={isInView ? { y: 0, opacity: 1, rotateZ: 0 } : { y: "100%", opacity: 0, rotateZ: 2 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay }} className="origin-bottom">{children}</motion.div>
    </div>
  );
};

// --- UTILITIES & UI COMPONENTS ---

// GlobalFilmGrain: static data-URI noise texture instead of an animated SVG
// feTurbulence filter. A fixed+mix-blend-screen element with a live SVG filter
// forces a full-viewport repaint every frame on Windows Chrome/Edge. A static
// background-image PNG causes no per-frame work at all.
const FILM_GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const GlobalFilmGrain = () => (
  <div
    className="pointer-events-none fixed inset-0 z-[9999] opacity-[0.035] mix-blend-screen hidden md:block"
    style={{
      backgroundImage: FILM_GRAIN_DATA_URI,
      backgroundRepeat: 'repeat',
      backgroundSize: '200px 200px',
    }}
  />
);

/* Site-wide brand atmosphere — soft purple / periwinkle / yellow blooms that
   tint EVERY page (screen-blend only lightens, so white text stays crisp).
   Fixed + pointer-events-none; sits above the navy page surfaces (z<30) but
   below the header (z-10000) and modals (z-100000).

   PERF: The outer wrapper uses `isolation: isolate` so the mix-blend-screen
   compositing is contained entirely within this element and doesn't force
   re-compositing of the rest of the page on every animation frame.
   `contain: layout style` further limits browser layout/paint scope.
   `willChange` is only set on the animating children (not the fixed wrapper). */
const BrandAura = () => {
  const reduceAura = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  
  // PERF: skip the entire mix-blend-screen compositing layer on mobile
  if (isMobile) return null;
  
  const noAnimate = reduceAura;
  
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[30] overflow-hidden"
      aria-hidden="true"
      style={{ isolation: 'isolate', contain: 'layout style' }}
    >
      <div className="absolute inset-0 mix-blend-screen">
        <div
          className={`absolute -top-[18%] -left-[12%] w-[60vw] h-[60vw] rounded-full blur-[170px] ${noAnimate ? '' : 'aura-blob-1'}`}
          style={{ background: 'radial-gradient(circle, rgba(104,101,250,0.34) 0%, transparent 70%)', willChange: noAnimate ? 'auto' : 'transform' }}
        />
        <div
          className={`absolute top-[16%] -right-[16%] w-[55vw] h-[55vw] rounded-full blur-[180px] ${noAnimate ? '' : 'aura-blob-2'}`}
          style={{ background: 'radial-gradient(circle, rgba(212,206,252,0.30) 0%, transparent 70%)', willChange: noAnimate ? 'auto' : 'transform' }}
        />
        <div
          className={`absolute -bottom-[20%] left-[24%] w-[42vw] h-[42vw] rounded-full blur-[170px] ${noAnimate ? '' : 'aura-blob-3'}`}
          style={{ background: 'radial-gradient(circle, rgba(255,205,0,0.16) 0%, transparent 70%)', willChange: noAnimate ? 'auto' : 'transform' }}
        />
      </div>
    </div>
  );
};

// Detect touch-primary devices once at module level (no reactivity needed —
// the device type doesn't change during a session).
const _isTouchDevice = typeof window !== 'undefined' &&
  (window.matchMedia('(hover: none)').matches || navigator.maxTouchPoints > 0);

const CustomCursorInner = () => {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const [isPointer, setIsPointer] = useState(false);
  useEffect(() => {
    const handleMouseMove = (e) => { cursorX.set(e.clientX - 8); cursorY.set(e.clientY - 8); };
    // PERF: mouseover fires on every element under the cursor including all
    // ancestors. Throttle with a flag so we only call setIsPointer when the
    // pointer-cursor status actually changes, avoiding re-renders on every move.
    let rafId = null;
    let lastIsPointer = false;
    const handleMouseOver = (e) => {
      if (rafId) return; // Already scheduled
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!e.target || !e.target.closest) return;
        const nextIsPointer = !!e.target.closest('button, a, input, select, [role="button"], [style*="cursor: pointer"]');
        if (nextIsPointer !== lastIsPointer) {
          lastIsPointer = nextIsPointer;
          setIsPointer(nextIsPointer);
        }
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [cursorX, cursorY]);
  return (
    <motion.div className="fixed top-0 left-0 w-4 h-4 rounded-full pointer-events-none z-[999] mix-blend-difference hidden md:flex items-center justify-center" style={{ x: cursorX, y: cursorY }} animate={{ scale: isPointer ? 3 : 1, backgroundColor: isPointer ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,1)', border: isPointer ? '0.5px solid rgba(255,255,255,0.5)' : 'none' }} transition={{ type: 'spring', stiffness: 700, damping: 40, mass: 0.1 }} />
  );
};

// Skip mounting on touch-primary devices — no mouse cursor needed and
// this avoids registering mousemove/mouseover listeners on mobile.
const CustomCursor = () => _isTouchDevice ? null : <CustomCursorInner />;

const InteractiveFlowingLines = () => {
  // Mobile devices don't benefit from mouse-interactive flowing lines and they drain CPU
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  
  const [dimensions, setDimensions] = useState({ width: typeof window !== 'undefined' ? window.innerWidth : 1000, height: typeof window !== 'undefined' ? window.innerHeight : 800 });
  const mouseX = useMotionValue(dimensions.width / 2);
  const mouseY = useMotionValue(dimensions.height / 2);
  const smoothX = useSpring(mouseX, { damping: 40, stiffness: 20, mass: 2 });
  const smoothY = useSpring(mouseY, { damping: 40, stiffness: 20, mass: 2 });
  const path1 = useMotionValue(""); const path2 = useMotionValue(""); const path3 = useMotionValue("");

  useEffect(() => {
    if (isMobile) return;
    const updateDims = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', updateDims, { passive: true }); return () => window.removeEventListener('resize', updateDims);
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) return;
    const handleMouseMove = (e) => { mouseX.set(e.clientX); mouseY.set(e.clientY); };
    window.addEventListener('mousemove', handleMouseMove, { passive: true }); return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, isMobile]);

  const lastFrameT = useRef(0);
  useAnimationFrame((t) => {
    if (isMobile) return; // Completely disable animation loop on mobile
    if (t - lastFrameT.current < 45) return; // cap at ~22fps to reduce CPU strain
    lastFrameT.current = t;
    const w = dimensions.width; const h = dimensions.height; const cx = smoothX.get(); const cy = smoothY.get();
    const wave1 = Math.sin(t / 2000) * 150; const wave2 = Math.cos(t / 3000) * 150; const wave3 = Math.sin(t / 4000) * 150;
    path1.set(`M -200 ${h * 0.4 + wave1} Q ${cx + wave2} ${cy + wave3} ${w + 200} ${h * 0.6 - wave1}`);
    path2.set(`M -200 ${h * 0.8 + wave2} Q ${cx + wave3} ${cy - wave1} ${w + 200} ${h * 0.2 - wave2}`);
    path3.set(`M -200 ${h * 0.2 + wave3} Q ${cx - wave1} ${cy + wave2} ${w + 200} ${h * 0.8 - wave3}`);
  });

  if (isMobile) return null;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-50" style={{ contain: 'strict' }}>
      <svg width="100%" height="100%" className="absolute inset-0 mix-blend-screen">
        <motion.path d={path1} fill="none" stroke={palette.primary} strokeWidth="1.5" opacity="0.7" />
        <motion.path d={path2} fill="none" stroke={palette.blue} strokeWidth="1" opacity="0.6" />
        <motion.path d={path3} fill="none" stroke="#ffffff" strokeWidth="0.5" opacity="0.4" />
      </svg>
    </div>
  );
};

const SpotlightCard = ({ children, className = "", isActive = false }) => {
  const mouseX = useMotionValue(0); const mouseY = useMotionValue(0); const rgbPrimary = hexToRgbStr(palette.primary);
  function handleMouseMove({ currentTarget, clientX, clientY }) { const { left, top } = currentTarget.getBoundingClientRect(); mouseX.set(clientX - left); mouseY.set(clientY - top); }
  return (
    <div className={`relative overflow-hidden group w-full ${className}`} onMouseMove={handleMouseMove}>
      <motion.div className={`pointer-events-none absolute -inset-px rounded-[inherit] transition duration-500 z-0 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} style={{ background: useMotionTemplate`radial-gradient(650px circle at ${mouseX}px ${mouseY}px, rgba(${rgbPrimary}, 0.12), transparent 80%)` }} />
      {children}
    </div>
  );
};

const ProblemHoverCard = ({ title, icon, type }) => {
  const color = palette[type] || palette.primary; 
  return (
    <motion.div initial="initial" whileHover="hover" className="group relative cursor-default p-6 rounded-[16px] flex flex-col justify-center h-44 overflow-hidden transition-all duration-500 shadow-lg hover:-translate-y-1 w-full" style={{ backgroundColor: palette.secondary, border: `1px solid ${hexToRgba(palette.primary, 0.1)}` }}>
      <motion.div variants={{ initial: { opacity: 0 }, hover: { opacity: 0.05 } }} transition={{ duration: 0.4 }} className="absolute inset-0 z-0 pointer-events-none" style={{ backgroundColor: palette.bgDeep }} />
      <div className="relative z-10 flex flex-col items-start gap-4">
        <motion.div variants={{ initial: { y: 0, opacity: 1, scale: 1 }, hover: { y: -2, scale: 1.05 } }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="flex items-center justify-center w-10 h-10 rounded-[10px] shadow-sm" style={{ backgroundColor: color, color: 'white' }}>{icon}</motion.div>
        <motion.span variants={{ initial: { y: 0 }, hover: { y: 0 } }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="t-body font-medium leading-snug font-primary transition-colors" style={{ color: palette.bgDeep }}>{title}</motion.span>
      </div>
    </motion.div>
  );
};

const DiagnoseVisual = () => {
  const rgbPrimary = hexToRgbStr(palette.primary);
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-0 flex flex-col items-center justify-center p-8">
      <div className="absolute inset-0" style={{  }} />
      <div className="border border-white/10 rounded-[16px] p-6 w-full max-w-sm mb-4 shadow-2xl relative z-10" style={{ backgroundColor: palette.bgDeep }}>
        <div className="w-1/2 h-2 bg-white/10 rounded-full mb-8" />
        <div className="space-y-4">
          <motion.div animate={{ borderColor: ['rgba(255,255,255,0.05)', `rgba(${rgbPrimary},0.6)`, 'rgba(255,255,255,0.05)'] }} transition={{ duration: 2, repeat: Infinity }} className="h-12 bg-white/[0.02] border rounded-[8px] flex items-center px-4"><div className="w-4 h-4 rounded-full border border-white/20 mr-4" /><div className="w-2/3 h-2 bg-white/20 rounded-full" /></motion.div>
          <div className="h-12 bg-white/[0.02] border border-white/5 rounded-[8px] flex items-center px-4"><div className="w-4 h-4 rounded-full border border-white/20 mr-4" /><div className="w-1/2 h-2 bg-white/10 rounded-full" /></div>
          <div className="h-12 bg-white/[0.02] border border-white/5 rounded-[8px] flex items-center px-4"><div className="w-4 h-4 rounded-full border border-white/20 mr-4" /><div className="w-3/4 h-2 bg-white/10 rounded-full" /></div>
        </div>
      </div>
    </motion.div>
  );
};

const MapVisual = () => {
  const rgbBlue = hexToRgbStr(palette.blue);
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-0 flex items-center justify-center p-8">
      <div className="absolute inset-0" style={{  }} />
      <div className="flex items-center gap-6 relative z-10 w-full max-w-md">
        <div className="flex flex-col gap-4 flex-1">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="px-4 py-3 bg-white/5 border border-white/10 rounded-[8px] t-body text-white/50 text-center uppercase tracking-widest font-primary">Inconsistent Identity</motion.div>
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="px-4 py-3 bg-white/5 border border-white/10 rounded-[8px] t-body text-white/50 text-center uppercase tracking-widest font-primary">Weak Narrative</motion.div>
        </div>
        <div className="flex-1 flex flex-col items-center"><motion.div className="h-[2px] w-full"  animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} /></div>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 }} className="flex-1 border p-6 rounded-[16px] text-center flex flex-col items-center justify-center aspect-square shadow-2xl" style={{ background: `linear-gradient(to bottom right, rgba(${rgbBlue},0.2), transparent)`, borderColor: `rgba(${rgbBlue},0.3)` }}>
          <Layers className="w-8 h-8 mb-3" style={{ color: palette.blue }} />
          <div className="t-body text-white font-medium tracking-wide font-primary">Brand<br />Boulevard</div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const BuildVisual = () => {
  const rgbPrimary = hexToRgbStr(palette.primary);
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-0 flex items-center justify-center p-8">
      <div className="absolute inset-0" style={{  }} />
      <div className="border border-white/10 rounded-[16px] p-8 w-full max-w-sm shadow-2xl relative z-10" style={{ backgroundColor: palette.bgDeep }}>
        <h4 className="t-body uppercase tracking-widest mb-6 flex items-center gap-2 font-primary" style={{ color: palette.primary }}><PenTool className="w-4 h-4" /> Scope Blueprint</h4>
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} className="flex items-center gap-4">
              <div className="w-5 h-5 rounded flex items-center justify-center shrink-0 border" style={{ backgroundColor: `rgba(${rgbPrimary},0.2)`, borderColor: `rgba(${rgbPrimary},0.4)` }}><Check className="w-3 h-3" style={{ color: palette.primary }} /></div>
              <div className="flex-1 h-2.5 bg-white/10 rounded-full" />
              <div className="w-1/4 h-2.5 bg-white/5 rounded-full" />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const StartVisual = () => {
  const rgbBlue = hexToRgbStr(palette.blue);
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-0 flex flex-col items-center justify-center p-8">
      <div className="absolute inset-0" style={{  }} />
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="w-24 h-24 border rounded-full flex items-center justify-center mb-6 relative z-10 shadow-lg" style={{ backgroundColor: `${palette.green}1A`, borderColor: `${palette.green}4D` }}>
        <CheckCircle2 className="w-12 h-12" style={{ color: palette.green }} />
      </motion.div>
      <motion.h4 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="t-display font-light text-white mb-2 relative z-10">Brief Generated</motion.h4>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="px-8 py-3 bg-white text-black t-body font-medium uppercase tracking-widest rounded-full relative z-10 mt-6 cursor-pointer hover:scale-105 transition-transform font-primary">Schedule Discovery</motion.div>
    </motion.div>
  );
};

const InteractiveHowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const steps = [
    { num: '01', title: 'Discover', desc: 'Answer focused questions about your brand, teams, communication, and growth stage.', color: palette.primary },
    { num: '02', title: 'Map', desc: 'We identify your problem clusters and route you to the right strategic service paths.', color: palette.blue },
    { num: '03', title: 'Build', desc: 'Select priorities, deliverables, timelines, and depth to create a custom scope.', color: palette.primary },
    { num: '04', title: 'Start', desc: 'Submit your scope and begin the first conversation with clarity, not guesswork.', color: palette.blue }
  ];

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [isPaused, steps.length]);

  return (
    <div 
      className="flex flex-col lg:flex-row gap-16 items-center w-full relative z-10 text-left"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="w-full lg:w-5/12 flex flex-col relative">
        <div className="absolute left-[47px] top-12 bottom-12 w-[2px] bg-white/5 overflow-hidden">
          <motion.div
            className="absolute left-0 w-full rounded-full"
            
            animate={{ top: `${activeStep * 33.33}%`, height: '33.33%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>
        {steps.map((s, i) => {
          const isActive = activeStep === i;
          return (
            <div key={i} onMouseEnter={() => setActiveStep(i)} className={`relative flex items-start gap-8 p-6 rounded-[16px] cursor-pointer transition-all duration-500 w-full ${isActive ? 'bg-white/[0.02]' : 'hover:bg-white/[0.01]'}`}>
              <div className={`relative z-10 w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-all duration-500`} style={{ borderColor: isActive ? palette.primary : 'rgba(255,255,255,0.1)', backgroundColor: isActive ? hexToRgba(palette.primary, 0.3) : palette.panel }}>
                <div className={`w-3 h-3 rounded-full transition-all duration-500 ${isActive ? 'scale-100' : 'bg-white/20 scale-50'}`} style={{ backgroundColor: isActive ? 'white' : '' }} />
              </div>
              <div className="w-full">
                <h3 className={`t-body font-primary font-medium mb-2 transition-colors duration-500 ${isActive ? 'text-white' : 'text-white/40'}`}>{s.num}. {s.title}</h3>
                <AnimatePresence>
                  {isActive && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="t-body text-white/50 overflow-hidden">{s.desc}</motion.p>}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
      <div className="w-full lg:w-7/12 h-[300px] sm:h-[380px] lg:h-[450px] border border-white/10 rounded-[24px] relative overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)]" style={{ backgroundColor: palette.panel }}>
        <AnimatePresence mode="wait">
          {activeStep === 0 && <DiagnoseVisual key="diag" />}
          {activeStep === 1 && <MapVisual key="map" />}
          {activeStep === 2 && <BuildVisual key="build" />}
          {activeStep === 3 && <StartVisual key="start" />}
        </AnimatePresence>
      </div>
    </div>
  );
};

const AnimatedItalic = ({ children, className = "" }) => {
  return (
    <span
      className={`brand-italic inline-block font-primary italic cursor-default transition-all duration-500 pr-2 ${className}`}
      style={{ '--hover-shadow': `0 0 20px ${hexToRgba(palette.primary, 0.6)}` }}
      onMouseEnter={(e) => e.currentTarget.style.filter = `drop-shadow(0 0 20px ${hexToRgba(palette.primary, 0.6)})`}
      onMouseLeave={(e) => e.currentTarget.style.filter = 'none'}
    >{children}</span>
  );
};

// Helper: renders *text* as <AnimatedItalic> from CMS strings
const renderWithItalics = (text, italicClassName = "") => {
  if (!text) return null;
  
  let processedText = text;
  // Automatically italicize 'move as one' if it's missing asterisks from CMS
  if (!processedText.includes('*move as one')) {
    processedText = processedText.replace(/move as one\./gi, '*move as one.*');
    if (!processedText.includes('*move as one')) {
      processedText = processedText.replace(/move as one/gi, '*move as one*');
    }
  }

  const parts = processedText.split(/(\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('*') && part.endsWith('*')) {
      return <AnimatedItalic key={i} className={italicClassName}>{part.slice(1, -1)}</AnimatedItalic>;
    }
    return part;
  });
};

const PremiumButton = ({ children, onClick, variant = "primary", className = "", type = "button", disabled = false, style }) => {
  const buttonRef = useRef(null);
  const x = useMotionValue(0); const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 }); const smoothY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouseMove = (e) => {
    if (disabled || !buttonRef.current) return;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    x.set((e.clientX - (left + width / 2)) * 0.15); y.set((e.clientY - (top + height / 2)) * 0.15);
  };
  const handleMouseLeave = () => { x.set(0); y.set(0); };

  const isPrimary = variant === "primary";
  const btnStyle = isPrimary ? { backgroundColor: '#6865fa', color: 'white', x: smoothX, y: smoothY, boxShadow: '0 0 20px rgba(104, 101, 250, 0.4)', ...style } : { x: smoothX, y: smoothY, ...style };
  const baseClasses = isPrimary ? `hover:brightness-110 font-bold border border-white/20` : (variant === "secondary" ? "bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-white/20" : "text-white/70 hover:text-white hover:bg-white/5");

  return (
    <motion.button ref={buttonRef} type={type} onClick={onClick} disabled={disabled} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} style={btnStyle} className={`group relative inline-flex items-center justify-center px-8 py-4 tracking-wide transition-all duration-500 overflow-hidden rounded-[9px] t-body hover:scale-[1.02] w-auto ${baseClasses} ${className} ${disabled ? 'opacity-50 cursor-not-allowed hover:scale-100' : ''} font-primary`}>
      <span className="relative z-10 flex items-center gap-2 w-full justify-center whitespace-nowrap">{children}</span>
      {isPrimary && !disabled && <span className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-in-out skew-x-12 w-full" />}
    </motion.button>
  );
};

const BrandHealthRadar = ({ clusters }) => {
  const data = [
    { label: 'Messaging', score: clusters.includes('Messaging Inconsistency') ? 35 : 90 },
    { label: 'Identity', score: clusters.includes('Generic Identity') ? 40 : 85 },
    { label: 'Narrative', score: clusters.includes('Weak Narrative') ? 30 : 85 },
    { label: 'Systems', score: clusters.includes('Lack of Systems') ? 25 : 80 },
    { label: 'Execution', score: clusters.includes('Execution Gap') ? 45 : 85 },
  ];

  const overallScore = Math.round(data.reduce((acc, curr) => acc + curr.score, 0) / data.length);
  const size = 300; const center = size / 2; const radius = 100; const levels = [0.2, 0.4, 0.6, 0.8, 1];
  const getPoint = (value, index, total) => { const angle = (Math.PI * 2 * index) / total - Math.PI / 2; return { x: center + radius * value * Math.cos(angle), y: center + radius * value * Math.sin(angle) }; };
  const dataPoints = data.map((d, i) => { const p = getPoint(d.score / 100, i, data.length); return `${p.x},${p.y}`; }).join(' ');
  const rgbPrimary = hexToRgbStr(palette.primary);

  return (
    <div className="relative w-full max-w-[340px] aspect-square mx-auto flex items-center justify-center">
      <div className="radar-glow absolute inset-0 opacity-10 blur-[60px] rounded-full pointer-events-none" style={{ backgroundColor: palette.primary }} />
      <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} className="overflow-visible drop-shadow-2xl">
        {levels.map((level, i) => <polygon key={i} points={data.map((_, j) => `${getPoint(level, j, data.length).x},${getPoint(level, j, data.length).y}`).join(' ')} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />)}
        {data.map((_, i) => <line key={i} x1={center} y1={center} x2={getPoint(1, i, data.length).x} y2={getPoint(1, i, data.length).y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />)}
        <motion.polygon className="radar-data-poly" points={dataPoints} fill={`rgba(${rgbPrimary},0.2)`} stroke={palette.primary} strokeWidth="2" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 50, damping: 15, delay: 0.2 }} style={{ transformOrigin: `${center}px ${center}px` }} />
        {data.map((d, i) => <motion.circle key={i} cx={getPoint(d.score / 100, i, data.length).x} cy={getPoint(d.score / 100, i, data.length).y} r="4" fill="#ffffff" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 + i * 0.1 }} />)}
        {data.map((d, i) => <motion.text key={i} x={getPoint(1.25, i, data.length).x} y={getPoint(1.25, i, data.length).y} fill="rgba(255,255,255,0.5)" textAnchor="middle" alignmentBaseline="middle" className="text-[12px] md:text-[13px] uppercase tracking-widest font-medium font-primary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>{d.label}</motion.text>)}
      </svg>
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 }} className="score-circle absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center backdrop-blur-md w-16 h-16 rounded-full justify-center border border-white/10 shadow-xl" style={{ backgroundColor: `${palette.bgDeep}CC` }}>
        <span className="score-value t-body font-light text-white leading-none font-primary">{overallScore}</span><span className="score-label t-label uppercase tracking-widest" style={{ color: palette.primary }}>Index</span>
      </motion.div>
    </div>
  );
};


const SECTORS = [
  '3D Printing',
  'Advanced Manufacturing',
  'Agri-tech',
  'Architecture & Urban Design',
  'Artificial Intelligence',
  'Aviation & Aerospace',
  'Ayurveda, Yoga & Wellness',
  'Biotechnology',
  'Chemical Industries',
  'Cognitive Science & Neuroscience',
  'Consumer Products',
  'Defence',
  'Education & Research Institutions',
  'Emerging Technology',
  'Environmental Science',
  'EV & Clean Transport',
  'Fashion & Textile',
  'Financial Services',
  'Food & Nutrition',
  'Geology & Earth Sciences',
  'Health & Medical',
  'Information Technology',
  'Media, Events & Knowledge Platforms',
  'Mother & Baby Care',
  'Nanotechnology',
  'Personal Care & Beauty',
  'Pharmaceutical',
  'Public Policy & Think Tanks',
  'Renewable Energy',
  'Spiritual Tech / Faith Tech',
  'Sports & Fitness',
  'Sustainability & Conservation',
  'Universities & Centres of Excellence',
  'Vertical / Urban Farming',
  'Other'
];

// --- STRATEGIC ENGINE (SCOPE BUILDER) ---
const StrategicEngine = ({ navigate }) => {
  const { functional: allowSavedProgress } = useConsent();
  const { QUIZ_QUESTIONS, ROUTES_INFO, DELIVERABLES_MASTER, SITE_SETTINGS, SCOPE_BUILDER_CONTENT } = useContext(GlobalContext);
  const finalSettings = SITE_SETTINGS || {};
  const sb = SCOPE_BUILDER_CONTENT || {};
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState({});
  const [clusters, setClusters] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedRoutes, setSelectedRoutes] = useState([]);
  const [selectedDeliverables, setSelectedDeliverables] = useState([]);
  const [generatedPdfDoc, setGeneratedPdfDoc] = useState(null);
  const [priorities, setPriorities] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [context, setContext] = useState({ commencement: 'Immediately' });
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '', company: '' });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSectorDropdownOpen, setIsSectorDropdownOpen] = useState(false);
  const [sectorSearch, setSectorSearch] = useState('');
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leadFormErrors, setLeadFormErrors] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // Live preview updates for the sidebar during the quiz
  useEffect(() => {
    if (step > 0 && step <= QUIZ_QUESTIONS.length) {
      const problemSet = new Set();
      const q2Ans = answers['q2_unclear'];
      if (q2Ans) {
        const selectedIds = Array.isArray(q2Ans) ? q2Ans.map(a => a.id) : [q2Ans.id];
        if (selectedIds.includes('q2_o2') || selectedIds.includes('q2_o5')) problemSet.add('Messaging Inconsistency');
        if (selectedIds.includes('q2_o3')) problemSet.add('Generic Identity');
        if (selectedIds.includes('q2_o4')) problemSet.add('Weak Narrative');
        if (selectedIds.includes('q2_o1')) problemSet.add('Lack of Systems');
        if (selectedIds.includes('q2_o6')) problemSet.add('Execution Gap');
      }
      if (problemSet.size > 0) setClusters(Array.from(problemSet));
      else setClusters([]);

      const autoSelected = new Set();
      const routeScores = { BB: 0, SAS: 0, STC: 0 };
      Object.values(answers).forEach(ans => {
        const opts = Array.isArray(ans) ? ans : [ans];
        opts.forEach(opt => {
          if (opt && opt.routes) {
            opt.routes.forEach(r => {
              routeScores[r.id] = (routeScores[r.id] || 0) + (r.weight || 1);
            });
          }
        });
      });
      
      const sortedRoutes = Object.entries(routeScores).filter(([, score]) => score > 0).sort(([, a], [, b]) => b - a);
      let recRoutes = [];
      const durationAns = answers['q6_duration'];
      const durationId = durationAns?.id || 'q6_o1';

      if (sortedRoutes.length > 0) {
        const primaryRoute = sortedRoutes[0][0];
        const maxScore = sortedRoutes[0][1];
        recRoutes.push(primaryRoute);
        if (durationId !== 'q6_o3') {
          const supporting = sortedRoutes.filter(([id, score]) => id !== primaryRoute && score >= maxScore * 0.3).map(([id]) => id);
          recRoutes = [...recRoutes, ...supporting];
        }
        
        DELIVERABLES_MASTER.forEach(d => {
           if (d.primaryRouteDefault && recRoutes.includes(d.primaryRouteDefault)) {
              if (durationId === 'q6_o3') {
                if (d.blueprintTier === '3-month') autoSelected.add(d.id);
              } else {
                autoSelected.add(d.id);
              }
           }
        });
      }
      
      const triggerMap = {
        'q2_o1': ['D002', 'D059', 'D072'],
        'q2_o2': ['D001', 'D017', 'D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D026', 'D027'],
        'q2_o3': ['D009', 'D012', 'D013', 'D014'],
        'q2_o4': ['D051', 'D043'],
        'q2_o5': ['D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D027', 'D028', 'D029', 'D030', 'D032', 'D033', 'D034'],
        'q2_o6': ['D051', 'D083', 'D063'],
        'q3_o1': ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008', 'D009', 'D010', 'D011', 'D012', 'D013', 'D014', 'D015', 'D016', 'D017', 'D018'],
        'q3_o2': ['D037', 'D038', 'D039', 'D040', 'D041', 'D042', 'D043', 'D051', 'D054', 'D055', 'D056', 'D057'],
        'q3_o3': ['D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D026', 'D027'],
        'q3_o4': ['D080', 'D081', 'D082', 'D083', 'D084', 'D058'],
        'q3_o5': ['D072', 'D073', 'D074', 'D075', 'D077', 'D078', 'D079'],
        'q3_o6': ['D058', 'D059', 'D060', 'D061', 'D062', 'D063', 'D064', 'D065'],
        'q3_o7': ['D087', 'D088', 'D089', 'D090', 'D091', 'D092', 'D094', 'D095', 'D096', 'D097', 'D098', 'D099', 'D100', 'D101', 'D102', 'D103', 'D104', 'D105', 'D106'],
        'q3_o8': ['D031', 'D041', 'D091'],
        'q4_o1': ['D080', 'D081', 'D082', 'D083', 'D084'],
        'q4_o2': ['D072', 'D073', 'D074', 'D075', 'D077', 'D078', 'D079'],
        'q4_o3': ['D043', 'D057', 'D024'],
        'q4_o4': ['D017', 'D027'],
        'q4_o5': ['D087', 'D088', 'D089', 'D090', 'D091', 'D092', 'D094'],
        'q4_o6': ['D095', 'D096', 'D097', 'D098', 'D099', 'D100', 'D101', 'D102', 'D103', 'D104', 'D105', 'D106'],
        'q4_o7': ['D035', 'D036', 'D056'],
        'q4_o8': ['D045', 'D049'],
        'q4_o9': ['D038', 'D039'],
        'q5_o1': ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008'],
        'q5_o2': ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008', 'D009', 'D010', 'D011', 'D012', 'D013', 'D014', 'D015', 'D016', 'D017', 'D018'],
        'q5_o3': ['D037', 'D038', 'D039', 'D040', 'D041', 'D042', 'D043'],
        'q5_o4': ['D009', 'D010', 'D011', 'D012', 'D013', 'D014', 'D015', 'D016', 'D017', 'D018', 'D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D026', 'D027'],
        'q5_o5': ['D058', 'D059', 'D060', 'D061', 'D062', 'D063', 'D064', 'D065'],
        'q5_o6': ['D072', 'D073', 'D074', 'D075', 'D077', 'D078', 'D079'],
        'q5_o7': ['D044', 'D045', 'D046', 'D047', 'D048', 'D049', 'D050', 'D087', 'D088', 'D089', 'D090', 'D091', 'D092', 'D094'],
      };

      Object.values(answers).forEach(ans => {
        const opts = Array.isArray(ans) ? ans : [ans];
        opts.forEach(opt => {
          if (opt && triggerMap[opt.id]) {
            triggerMap[opt.id].forEach(dId => {
              const d = DELIVERABLES_MASTER.find(x => x.id === dId);
              if (d) {
                if (durationId === 'q6_o3') {
                  if (d.blueprintTier === '3-month') autoSelected.add(d.id);
                } else {
                  autoSelected.add(d.id);
                }
              } else {
                autoSelected.add(dId);
              }
            });
          }
        });
      });

      if (autoSelected.size > 0) setSelectedDeliverables(Array.from(autoSelected));
      else setSelectedDeliverables([]);
    }
  }, [answers, step, QUIZ_QUESTIONS.length, DELIVERABLES_MASTER]);

  const isValidLeadEmail = (email) => {
    const value = String(email || '').trim();
    const emailPattern = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9-]+\.)+[A-Z]{2,}$/i;
    if (!emailPattern.test(value) || value.includes('..')) return false;

    const domain = value.split('@')[1] || '';
    return domain
      .split('.')
      .every(part => part.length > 0 && !part.startsWith('-') && !part.endsWith('-'));
  };

  const handleLeadFormChange = (field, value) => {
    const nextValue = field === 'phone'
      ? String(value || '').replace(/\D/g, '').slice(0, 10)
      : field === 'email'
        ? String(value || '').replace(/\s/g, '')
        : value;

    setLeadForm(prev => ({ ...prev, [field]: nextValue }));
    setLeadFormErrors(prev => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handlePhoneKeyDown = (event) => {
    const allowedKeys = new Set(['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Enter']);
    if (allowedKeys.has(event.key) || event.metaKey || event.ctrlKey) return;

    const input = event.currentTarget;
    const hasSelection = input.selectionStart !== input.selectionEnd;
    if (!/^\d$/.test(event.key) || (input.value.length >= 10 && !hasSelection)) {
      event.preventDefault();
    }
  };

  const handlePhonePaste = (event) => {
    event.preventDefault();
    const pastedDigits = event.clipboardData.getData('text').replace(/\D/g, '');
    if (!pastedDigits) return;

    const input = event.currentTarget;
    const start = input.selectionStart || 0;
    const end = input.selectionEnd || start;
    const nextValue = `${input.value.slice(0, start)}${pastedDigits}${input.value.slice(end)}`.slice(0, 10);
    handleLeadFormChange('phone', nextValue);
  };

  const validateLeadForm = () => {
    const nextErrors = {};
    const sanitizedLeadForm = {
      ...leadForm,
      name: String(leadForm.name || '').trim(),
      email: String(leadForm.email || '').trim().toLowerCase(),
      phone: String(leadForm.phone || '').trim()
    };

    if (!sanitizedLeadForm.name) {
      nextErrors.name = sb.leadFormValidation?.nameRequiredError || 'Full name is required.';
    } else if (sanitizedLeadForm.name.length < 2) {
      nextErrors.name = sb.leadFormValidation?.nameInvalidError || 'Please enter your full name.';
    }

    if (!sanitizedLeadForm.email) {
      nextErrors.email = sb.leadFormValidation?.emailRequiredError || 'Work email is required.';
    } else if (!isValidLeadEmail(sanitizedLeadForm.email)) {
      nextErrors.email = sb.leadFormValidation?.emailInvalidError || 'Please enter a valid work email address.';
    }

    if (!sanitizedLeadForm.phone) {
      nextErrors.phone = sb.leadFormValidation?.phoneRequiredError || 'Phone number is required.';
    } else if (!/^\d{10}$/.test(sanitizedLeadForm.phone)) {
      nextErrors.phone = sb.leadFormValidation?.phoneInvalidError || 'Phone number must contain exactly 10 digits and no letters or symbols.';
    }

    setLeadFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? sanitizedLeadForm : null;
  };

  // --- LocalStorage Persistence ---
  useEffect(() => {
    const savedState = readDiscoveryState();
    if (savedState) {
      try {
        const parsed = savedState;
        // Clear saved state if the user already reached the final submission/results screen
        if (parsed.step && parsed.step >= QUIZ_QUESTIONS.length + 1) {
          localStorage.removeItem('pbh_scope_builder_state');
        } else {
          if (parsed.step) setStep(parsed.step);
          if (parsed.answers) setAnswers(parsed.answers);
          if (parsed.comments) setComments(parsed.comments);
          if (parsed.clusters) setClusters(parsed.clusters);
          if (parsed.routes) setRoutes(parsed.routes);
          if (parsed.selectedRoutes) setSelectedRoutes(parsed.selectedRoutes);
          if (parsed.selectedDeliverables) setSelectedDeliverables(parsed.selectedDeliverables);
          if (parsed.priorities) setPriorities(parsed.priorities);
          if (parsed.context) setContext(parsed.context);
          // Do not restore contact details from browser storage.
        }
      } catch (e) {
        console.error("Failed to load saved progress", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded && allowSavedProgress) {
      // Save only non-contact discovery progress, never lead-form details or free text.
      saveDiscoveryState({ step, answers, clusters, routes, selectedRoutes, selectedDeliverables, priorities });
    }
  }, [step, answers, clusters, routes, selectedRoutes, selectedDeliverables, priorities, isLoaded, allowSavedProgress]);
  const [expandedRoute, setExpandedRoute] = useState(null);
  const [readMorePopup, setReadMorePopup] = useState(null);
  const [dependencyModal, setDependencyModal] = useState(null);

  // Pre-build a lookup map of deliverable id → name so we avoid creating
  // 90+ RegExp objects on every call during render.
  const delivIdToName = useMemo(() => {
    const map = { ...DELIVERABLE_NAME_FALLBACKS };
    DELIVERABLES_MASTER.forEach(deliv => {
      const id = normalizeDeliverableId(deliv?.id);
      if (id && deliv?.name) map[id] = deliv.name;
    });
    return map;
  }, [DELIVERABLES_MASTER]);

  const formatInterdependence = useCallback((interdepString) => {
    const rawValue = String(interdepString || '').trim();
    if (!rawValue || rawValue.toLowerCase() === 'none') return null;

    const prerequisiteIds = parsePrerequisites(rawValue);
    if (prerequisiteIds.length > 0) {
      const resolvedNames = prerequisiteIds.map(id => delivIdToName[id]).filter(Boolean);
      if (resolvedNames.length > 0) {
        return [...new Set(resolvedNames)].join(', ');
      }
      return rawValue.includes('-') || rawValue.includes('–') ? 'Complete previous phase' : 'Required foundation';
    }

    return rawValue.replace(/D\s*(\d{3})/gi, (_, number) => {
      const id = `D${String(number).padStart(3, '0')}`;
      return delivIdToName[id] || 'Required foundation';
    });
  }, [delivIdToName]);

  const N_QUIZ = QUIZ_QUESTIONS.length;

  const handleQuizSelect = (questionId, option, isMultiSelect) => {
    if (isMultiSelect) {
      setAnswers(prev => {
        const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
        if (option.id.startsWith('none')) {
          return { ...prev, [questionId]: [option] };
        }
        const withoutNone = current.filter(ans => !ans.id.startsWith('none'));
        if (withoutNone.some(ans => ans.id === option.id)) {
          return { ...prev, [questionId]: withoutNone.filter(ans => ans.id !== option.id) };
        } else {
          return { ...prev, [questionId]: [...withoutNone, option] };
        }
      });
    } else {
      setAnswers(prev => ({ ...prev, [questionId]: option }));
    }
  };

  const handleContinue = () => {
    if (step < N_QUIZ) { setStep(step + 1); } else { processDiagnosis(answers); }
  };

  const processDiagnosis = (finalAnswers) => {
    // Accumulate route scores from all answers
    const routeScores = { BB: 0, SAS: 0, STC: 0 };
    Object.values(finalAnswers).forEach(ans => {
      const opts = Array.isArray(ans) ? ans : [ans];
      opts.forEach(opt => {
        if (opt && opt.routes) {
          opt.routes.forEach(r => {
            routeScores[r.id] = (routeScores[r.id] || 0) + (r.weight || 1);
          });
        }
      });
    });

    // Get duration from Q6 answer
    const durationAns = finalAnswers['q6_duration'];
    const durationId = durationAns?.id || 'q6_o1';

    // Sort routes by score descending, filter out zero scores
    const sortedRoutes = Object.entries(routeScores)
      .filter(([, score]) => score > 0)
      .sort(([, a], [, b]) => b - a);

    const maxScore = sortedRoutes[0]?.[1] || 0;

    let recRoutes = [];
    if (sortedRoutes.length > 0) {
      const primaryRoute = sortedRoutes[0][0];
      recRoutes.push(primaryRoute);
      
      if (durationId === 'q6_o3') {
        // 3-month: top route only, focused blueprint
      } else if (durationId === 'q6_o1' || durationId === 'q6_o2') {
        // 6-month & 1-year: primary + supporting routes (score >= 30% of max)
        const supporting = sortedRoutes.filter(([id, score]) => id !== primaryRoute && score >= maxScore * 0.3).map(([id]) => id);
        recRoutes = [...recRoutes, ...supporting];
      }
    } else {
      recRoutes = ['BB'];
    }

    // Auto-select deliverables based on routes and duration
    const autoSelected = new Set();
    
    // Rule 1: Auto-select based on recommended routes
    DELIVERABLES_MASTER.forEach(d => {
       if (d.primaryRouteDefault && recRoutes.includes(d.primaryRouteDefault)) {
          if (durationId === 'q6_o3') {
             if (d.blueprintTier === '3-month') {
                autoSelected.add(d.id);
             }
          } else {
             autoSelected.add(d.id);
          }
       }
    });

    // Rule 2: Auto-select specific deliverables based on selected answers
    const triggerMap = {
      // Q2
      'q2_o1': ['D002', 'D059', 'D072'],
      'q2_o2': ['D001', 'D017', 'D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D026', 'D027'],
      'q2_o3': ['D009', 'D012', 'D013', 'D014'],
      'q2_o4': ['D051', 'D043'],
      'q2_o5': ['D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D027', 'D028', 'D029', 'D030', 'D032', 'D033', 'D034'],
      'q2_o6': ['D051', 'D083', 'D063'],
      
      // Q3
      'q3_o1': ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008', 'D009', 'D010', 'D011', 'D012', 'D013', 'D014', 'D015', 'D016', 'D017', 'D018'],
      'q3_o2': ['D037', 'D038', 'D039', 'D040', 'D041', 'D042', 'D043', 'D051', 'D054', 'D055', 'D056', 'D057'],
      'q3_o3': ['D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D026', 'D027'],
      'q3_o4': ['D080', 'D081', 'D082', 'D083', 'D084', 'D058'],
      'q3_o5': ['D072', 'D073', 'D074', 'D075', 'D077', 'D078', 'D079'],
      'q3_o6': ['D058', 'D059', 'D060', 'D061', 'D062', 'D063', 'D064', 'D065'],
      'q3_o7': ['D087', 'D088', 'D089', 'D090', 'D091', 'D092', 'D094', 'D095', 'D096', 'D097', 'D098', 'D099', 'D100', 'D101', 'D102', 'D103', 'D104', 'D105', 'D106'],
      'q3_o8': ['D031', 'D041', 'D091'],

      // Q4
      'q4_o1': ['D080', 'D081', 'D082', 'D083', 'D084'],
      'q4_o2': ['D072', 'D073', 'D074', 'D075', 'D077', 'D078', 'D079'],
      'q4_o3': ['D043', 'D057', 'D024'],
      'q4_o4': ['D017', 'D027'],
      'q4_o5': ['D087', 'D088', 'D089', 'D090', 'D091', 'D092', 'D094'],
      'q4_o6': ['D095', 'D096', 'D097', 'D098', 'D099', 'D100', 'D101', 'D102', 'D103', 'D104', 'D105', 'D106'],
      'q4_o7': ['D035', 'D036', 'D056'],
      'q4_o8': ['D045', 'D049'],
      'q4_o9': ['D038', 'D039'],

      // Q5
      'q5_o1': ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008'],
      'q5_o2': ['D001', 'D002', 'D003', 'D004', 'D005', 'D006', 'D007', 'D008', 'D009', 'D010', 'D011', 'D012', 'D013', 'D014', 'D015', 'D016', 'D017', 'D018'],
      'q5_o3': ['D037', 'D038', 'D039', 'D040', 'D041', 'D042', 'D043'],
      'q5_o4': ['D009', 'D010', 'D011', 'D012', 'D013', 'D014', 'D015', 'D016', 'D017', 'D018', 'D019', 'D020', 'D021', 'D022', 'D023', 'D024', 'D025', 'D026', 'D027'],
      'q5_o5': ['D058', 'D059', 'D060', 'D061', 'D062', 'D063', 'D064', 'D065'],
      'q5_o6': ['D072', 'D073', 'D074', 'D075', 'D077', 'D078', 'D079'],
      'q5_o7': ['D044', 'D045', 'D046', 'D047', 'D048', 'D049', 'D050', 'D087', 'D088', 'D089', 'D090', 'D091', 'D092', 'D094'],
    };

    Object.values(finalAnswers).forEach(ans => {
      const opts = Array.isArray(ans) ? ans : [ans];
      opts.forEach(opt => {
        if (opt && triggerMap[opt.id]) {
          triggerMap[opt.id].forEach(dId => {
            const d = DELIVERABLES_MASTER.find(x => x.id === dId);
            if (d) {
              if (durationId === 'q6_o3') {
                if (d.blueprintTier === '3-month') autoSelected.add(d.id);
              } else {
                autoSelected.add(d.id);
              }
            }
          });
        }
      });
    });

    setRoutes(recRoutes);
    setSelectedRoutes(recRoutes);
    setSelectedDeliverables(Array.from(autoSelected));
    const problemSet = new Set();
    const q2Ans = finalAnswers['q2_unclear'];
    if (q2Ans) {
      const selectedIds = Array.isArray(q2Ans) ? q2Ans.map(a => a.id) : [q2Ans.id];
      if (selectedIds.includes('q2_o2') || selectedIds.includes('q2_o5')) problemSet.add('Messaging Inconsistency');
      if (selectedIds.includes('q2_o3')) problemSet.add('Generic Identity');
      if (selectedIds.includes('q2_o4')) problemSet.add('Weak Narrative');
      if (selectedIds.includes('q2_o1')) problemSet.add('Lack of Systems');
      if (selectedIds.includes('q2_o6')) problemSet.add('Execution Gap');
    }
    if (problemSet.size === 0) problemSet.add('Brand System Alignment'); // Fallback baseline
    setClusters(Array.from(problemSet));
    setStep(N_QUIZ + 1);
  };

  const handleDeliverableToggle = (dId) => {
    const isSelected = selectedDeliverables.includes(dId);
    if (isSelected) {
      const dependents = findAllDependents(dId, selectedDeliverables);
      if (dependents.length > 0) {
        setDependencyModal({ type: 'remove', deliverable: dId, related: dependents });
      } else {
        setSelectedDeliverables(prev => prev.filter(x => x !== dId));
        setWarnings(prev => prev.filter(x => x !== dId));
      }
    } else {
      const unmet = findUnmetPrerequisites(dId, selectedDeliverables);
      if (unmet.length > 0) {
        setDependencyModal({ type: 'add', deliverable: dId, related: unmet });
      } else {
        setSelectedDeliverables(prev => [...prev, dId]);
      }
    }
  };

  const submitLead = async (e) => {
    e.preventDefault();
    const sanitizedLeadForm = validateLeadForm();
    if (!sanitizedLeadForm) return;

    setLeadForm(sanitizedLeadForm);
    setIsSubmitting(true);

    const startingPoint = computeSuggestedStartingPoint(selectedDeliverables, priorities);

    const finalIndustry = sanitizedLeadForm.industry === 'Other' ? (sanitizedLeadForm.otherIndustry || 'Other') : sanitizedLeadForm.industry;
    const leadData = { ...sanitizedLeadForm, industry: finalIndustry, clusters, routes, deliverables: selectedDeliverables, ...context, startingPoint, date: new Date().toISOString(), status: 'New', score: Math.floor(Math.random() * 40) + 60 };
    GLOBAL_LEADS.push(leadData);

    // Group deliverables by Route and LineItem for both Email and PDF
    const groupedDeliverables = {};
    const groupedIds = new Set();

    selectedDeliverables.forEach(d => {
      const deliv = DELIVERABLES_BY_ID.get(d);
      if (!deliv) return;

      const lineItemId = deliv.lineItem;
      let routeId = null;
      let lineItemName = '';

      for (const [rId, route] of Object.entries(ROUTES_INFO)) {
        const li = route.lineItems.find(x => x.id === lineItemId);
        if (li) {
          routeId = rId;
          lineItemName = li.name;
          break;
        }
      }

      if (routeId) {
        if (!groupedDeliverables[routeId]) {
          groupedDeliverables[routeId] = { title: ROUTES_INFO[routeId].title, lineItems: {} };
        }
        if (!groupedDeliverables[routeId].lineItems[lineItemId]) {
          groupedDeliverables[routeId].lineItems[lineItemId] = { name: lineItemName, items: [] };
        }
        groupedDeliverables[routeId].lineItems[lineItemId].items.push(deliv);
        groupedIds.add(d);
      }
    });
    const ungroupedIds = selectedDeliverables.filter(d => !groupedIds.has(d));

    const subject = `New Lead: ${sanitizedLeadForm.company} - Scope Builder`;
    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F3F4F6; padding: 40px 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
          
          <!-- Header -->
          <div style="background-color: #121228; padding: 30px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700;">New Scope Builder Lead</h1>
            <p style="color: #a0a0c0; margin: 8px 0 0 0; font-size: 14px;">PurpleBlue House Strategy Blueprint</p>
          </div>

          <div style="padding: 30px;">
            <!-- Intro -->
            <div style="margin-bottom: 25px; color: #475569; line-height: 1.6; font-size: 15px;">
              <p>Hi Team,</p>
              <p>A new Scope of Work has been generated by <strong>${sanitizedLeadForm.name}</strong> from <strong>${sanitizedLeadForm.company}</strong>.</p>
              <p>Please find their detailed brand audit responses and selected deliverables attached in both PDF and Excel formats.</p>
            </div>

            <!-- Client Details -->
            <h2 style="color: #6366f1; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-top: 0; border-bottom: 2px solid #eef2f6; padding-bottom: 10px;">Client Details</h2>
            <div style="margin-bottom: 30px;">
              <p style="margin: 8px 0; color: #374151;"><strong>Name:</strong> ${sanitizedLeadForm.name}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Email:</strong> <a href="mailto:${sanitizedLeadForm.email}" style="color: #6366f1; text-decoration: none;">${sanitizedLeadForm.email}</a></p>
              <p style="margin: 8px 0; color: #374151;"><strong>Phone:</strong> ${sanitizedLeadForm.phone}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Company:</strong> ${sanitizedLeadForm.company}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Sector:</strong> ${finalIndustry || 'N/A'}</p>
            </div>
            
            <!-- Context -->
            <h2 style="color: #6366f1; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-top: 0; border-bottom: 2px solid #eef2f6; padding-bottom: 10px;">Context & Timeline</h2>
            <div style="margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
              <div style="background: #f8fafc; padding: 12px; border-radius: 6px;">
                <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Industry / Sector</p>
                <p style="margin: 4px 0 0 0; color: #0f172a; font-weight: 600;">${leadData.industry || 'N/A'}</p>
              </div>
              <div style="background: #f8fafc; padding: 12px; border-radius: 6px;">
                <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Project Duration</p>
                <p style="margin: 4px 0 0 0; color: #0f172a; font-weight: 600;">${answers['q6_duration']?.label || 'N/A'}</p>
              </div>
              <div style="background: #f8fafc; padding: 12px; border-radius: 6px; grid-column: span 2;">
                <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Commencement Date</p>
                <p style="margin: 4px 0 0 0; color: #0f172a; font-weight: 600;">${context.commencement || 'N/A'}</p>
              </div>
              <div style="background: #f8fafc; padding: 12px; border-radius: 6px; grid-column: span 2;">
                <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Starting Point</p>
                <p style="margin: 4px 0 0 0; color: #0f172a; font-weight: 600;">${startingPoint}</p>
              </div>
            </div>
            
            <!-- Deliverables -->
            <h2 style="color: #6366f1; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-top: 0; border-bottom: 2px solid #eef2f6; padding-bottom: 10px;">Selected Deliverables (${selectedDeliverables.length})</h2>
            <div style="margin-bottom: 30px;">
              ${selectedDeliverables.length === 0 ? '<p style="color: #6b7280; font-style: italic;">No deliverables selected.</p>' : ''}
              ${Object.keys(groupedDeliverables).map(routeId => {
      const route = groupedDeliverables[routeId];
      return `
                  <div style="margin-bottom: 20px;">
                    <h3 style="color: #1e1e38; font-size: 14px; text-transform: uppercase; margin: 0 0 10px 0;">${route.title}</h3>
                    ${Object.keys(route.lineItems).map(liId => {
        const li = route.lineItems[liId];
        return `
                        <div style="margin-bottom: 12px; padding-left: 10px; border-left: 2px solid #eef2f6;">
                          <h4 style="color: #64748b; font-size: 13px; font-weight: 600; margin: 0 0 6px 0;">${li.name}</h4>
                          <ul style="margin: 0; padding-left: 20px; color: #374151; font-size: 13px;">
                            ${li.items.map(d => `<li style="margin-bottom: 4px;">${d.name}</li>`).join('')}
                          </ul>
                        </div>
                      `;
      }).join('')}
                  </div>
                `;
    }).join('')}
              ${ungroupedIds.length > 0 ? `
                  <div style="margin-bottom: 20px;">
                    <h3 style="color: #1e1e38; font-size: 14px; text-transform: uppercase; margin: 0 0 10px 0;">Other Deliverables</h3>
                    <ul style="margin: 0; padding-left: 20px; color: #374151; font-size: 13px;">
                      ${ungroupedIds.map(d => {
      const name = DELIVERABLE_NAME_FALLBACKS[d] || d;
      return `<li style="margin-bottom: 4px;">${name}</li>`;
    }).join('')}
                    </ul>
                  </div>
              ` : ''}
            </div>
            
            <!-- Quiz Responses -->
            <h2 style="color: #6366f1; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-top: 0; border-bottom: 2px solid #eef2f6; padding-bottom: 10px;">Brand Audit Responses</h2>
            <div>
              ${QUIZ_QUESTIONS.map((q, i) => {
      const ans = answers[q.id];
      if (!ans || (Array.isArray(ans) && ans.length === 0)) return '';
      const labels = Array.isArray(ans) ? ans.map(a => a.label).join(', ') : ans.label;
      const notes = Array.isArray(ans) ? ans.map(a => a.desc).filter(Boolean).join(', ') : ans.desc;
      return `
                    <div style="margin-bottom: 16px; background: #f8fafc; padding: 16px; border-radius: 8px; border-left: 3px solid #6366f1;">
                      <p style="margin: 0 0 8px 0; color: #0f172a; font-weight: 600; font-size: 14px;">${q.title}</p>
                      <p style="margin: 0; color: #475569; font-size: 13px;">${labels} ${notes ? `<br/><span style="color: #94a3b8; font-size: 12px;">Notes: ${notes}</span>` : ''}</p>
                    </div>
                  `;
    }).join('')}
            </div>

          </div>
          <div style="background-color: #f8fafc; padding: 15px; text-align: center; border-top: 1px solid #eef2f6;">
             <p style="color: #94a3b8; font-size: 12px; margin: 0;">See attached PDF for detailed report.</p>
          </div>
        </div>
      </div>
    `;

    // Generate Comprehensive PDF Attachment (loaded on demand — not needed for initial page load)
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 50;
    const usableW = pageW - margin * 2;
    let y = 60;

    // Load logo for PDF header
    let logoDataUrl = null;
    try {
      const logoResp = await fetch('/pbh-logo.png');
      const logoBlob = await logoResp.blob();
      logoDataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(logoBlob);
      });
    } catch (e) {
      console.warn('Could not load PBH logo for PDF:', e);
    }

    const checkPage = (heightNeeded) => {
      if (y + heightNeeded > pageH - 60) {
        doc.addPage();
        y = 60;
      }
    };

    const addText = (text, size, color, bold = false, indent = 0) => {
      doc.setFontSize(size);
      doc.setTextColor(...color);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      const lines = doc.splitTextToSize(String(text || ''), usableW - indent);
      checkPage(lines.length * size * 1.5);
      doc.text(lines, margin + indent, y);
      y += lines.length * size * 1.5;
    };

    const addSectionHeader = (title) => {
      checkPage(60);
      y += 16;
      // Gradient-like accent bar
      doc.setFillColor(99, 102, 241); // Indigo
      doc.rect(margin, y, 40, 3, 'F');
      doc.setFillColor(168, 85, 247); // Purple
      doc.rect(margin + 40, y, 30, 3, 'F');
      y += 18;
      doc.setFontSize(11);
      doc.setTextColor(99, 102, 241);
      doc.setFont('helvetica', 'bold');
      doc.text(title.toUpperCase(), margin, y);
      y += 22;
    };

    // ── Premium PDF Header ──────────────────────────────────────
    // Dark gradient header band
    doc.setFillColor(5, 5, 26); // Deep PBH navy
    doc.rect(0, 0, pageW, 140, 'F');
    // Subtle accent strip at bottom of header
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 138, pageW, 2, 'F');

    // Logo
    if (logoDataUrl) {
      try {
        doc.addImage(logoDataUrl, 'PNG', margin, 20, 60, 60);
      } catch (e) {
        console.warn('Failed to embed logo in PDF:', e);
      }
    }

    // Brand Name
    const nameX = logoDataUrl ? margin + 75 : margin;
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('PurpleBlue House', nameX, 47);

    // Tagline
    doc.setFontSize(9);
    doc.setTextColor(165, 180, 252); // Light indigo
    doc.setFont('helvetica', 'normal');
    doc.text('Brand Communication Studio', nameX, 62);
    
    // URL
    doc.setTextColor(165, 180, 252);
    doc.text('purplebluehouse.com', nameX, 74);

    // Report title
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('Brand Scope Report', margin, 105);

    // Meta line
    doc.setFontSize(9);
    doc.setTextColor(150, 160, 210);
    doc.setFont('helvetica', 'normal');
    doc.text('CONFIDENTIAL', margin, 122);
    doc.text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), pageW - margin, 122, { align: 'right' });

    y = 165;

    // ── Client Details Card ─────────────────────────────────────
    const clientCardH = 120;
    doc.setFillColor(248, 248, 255);
    doc.setDrawColor(230, 230, 245);
    doc.roundedRect(margin, y, usableW, clientCardH, 8, 8, 'FD');

    const col1X = margin + 20;
    const col2X = margin + usableW / 2 + 10;

    // Row 1
    doc.setFontSize(8); doc.setTextColor(140, 140, 160); doc.setFont('helvetica', 'normal');
    doc.text('NAME', col1X, y + 25);
    doc.text('COMPANY', col2X, y + 25);

    doc.setFontSize(11); doc.setTextColor(30, 30, 50); doc.setFont('helvetica', 'bold');
    doc.text(String(sanitizedLeadForm.name), col1X, y + 40);
    doc.text(String(sanitizedLeadForm.company), col2X, y + 40);

    // Row 2
    doc.setFontSize(8); doc.setTextColor(140, 140, 160); doc.setFont('helvetica', 'normal');
    doc.text('EMAIL', col1X, y + 60);
    doc.text('PHONE', col2X, y + 60);

    doc.setFontSize(11); doc.setTextColor(30, 30, 50); doc.setFont('helvetica', 'bold');
    doc.text(String(sanitizedLeadForm.email || ''), col1X, y + 75);
    doc.text(String(sanitizedLeadForm.phone || ''), col2X, y + 75);

    // Row 3
    doc.setFontSize(8); doc.setTextColor(140, 140, 160); doc.setFont('helvetica', 'normal');
    doc.text('SECTOR', col1X, y + 95);

    doc.setFontSize(11); doc.setTextColor(30, 30, 50); doc.setFont('helvetica', 'bold');
    doc.text(String(finalIndustry || 'N/A'), col1X, y + 110);

    y += clientCardH + 20;

    // Detailed Brand Audit Responses
    addSectionHeader('Brand Audit Responses');
    QUIZ_QUESTIONS.forEach((q, i) => {
      const ans = answers[q.id];
      if (ans) {
        // Calculate height
        const titleLines = doc.splitTextToSize(`${q.title}`, usableW - 20);
        const labelText = Array.isArray(ans) ? ans.map(a => a.label).join(', ') : ans.label;
        const notesText = Array.isArray(ans) ? ans.map(a => a.desc).filter(Boolean).join(', ') : ans.desc;
        const ansLines = doc.splitTextToSize(`${labelText}`, usableW - 40);
        let notesLines = [];
        let blockHeight = 15 + (titleLines.length * 14) + (ansLines.length * 12) + 15;
        if (notesText) {
          notesLines = doc.splitTextToSize(`Notes: ${notesText}`, usableW - 40);
          blockHeight += (notesLines.length * 12) + 5;
        }

        checkPage(blockHeight + 15);

        // Draw Background Block
        doc.setFillColor(252, 252, 254);
        doc.setDrawColor(225, 225, 235);
        doc.roundedRect(margin, y, usableW, blockHeight, 6, 6, 'FD');

        let currentY = y + 20;

        // Question Title
        doc.setFontSize(11);
        doc.setTextColor(20, 20, 40);
        doc.setFont('helvetica', 'bold');
        doc.text(titleLines, margin + 15, currentY);
        currentY += titleLines.length * 14 + 5;

        // Answer
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 100);
        doc.setFont('helvetica', 'bold');
        doc.text(ansLines, margin + 35, currentY);

        // Accent Arrow (Changed from ↳ to • to fix font rendering issue)
        doc.setTextColor(99, 102, 241); // Indigo
        doc.text("•", margin + 18, currentY);

        currentY += ansLines.length * 12 + 2;

        // Notes
        if (notesText) {
          currentY += 5;
          doc.setFontSize(9);
          doc.setTextColor(130, 130, 140);
          doc.setFont('helvetica', 'normal');
          doc.text(notesLines, margin + 35, currentY);
        }

        y += blockHeight + 12;
      }
    });

    // Strategy Blueprint
    addSectionHeader('Strategy Blueprint');
    const engagementLabel = answers['q6_duration']?.label || 'N/A';
    const commencementDate = context?.commencement || 'N/A';
    const blueprintItems = [
      { label: 'Engagement Duration', val: engagementLabel },
      { label: 'Commencement', val: commencementDate },
      { label: 'Suggested Starting Point', val: startingPoint || 'N/A' }
    ];

    // Render as a compact key-value card
    const bpCardH = 22 * blueprintItems.length + 20;
    checkPage(bpCardH + 10);
    doc.setFillColor(248, 248, 255);
    doc.setDrawColor(230, 230, 245);
    doc.roundedRect(margin, y, usableW, bpCardH, 6, 6, 'FD');
    let bpY = y + 18;
    blueprintItems.forEach(item => {
      doc.setFontSize(9); doc.setTextColor(120, 120, 150); doc.setFont('helvetica', 'bold');
      doc.text(String(item.label).toUpperCase(), margin + 15, bpY);
      doc.setFontSize(11); doc.setTextColor(30, 30, 50); doc.setFont('helvetica', 'normal');
      doc.text(String(item.val), margin + 180, bpY);
      bpY += 22;
    });
    y += bpCardH + 15;

    // Selected Deliverables
    addSectionHeader('Selected Deliverables');

    console.log('[PDF DEBUG] selectedDeliverables:', selectedDeliverables);
    console.log('[PDF DEBUG] Total selected:', selectedDeliverables.length);

    // Grouping is now done above for the email as well
    console.log('[PDF DEBUG] groupedDeliverables:', JSON.stringify(groupedDeliverables, null, 2));
    console.log('[PDF DEBUG] ungroupedIds:', ungroupedIds);

    const colWidth = (usableW - 15) / 2;

    // 2. Render the grouped deliverables
    Object.keys(groupedDeliverables).forEach(routeId => {
      const routeData = groupedDeliverables[routeId];

      // Draw Route Title (e.g. SCIART SAGA)
      checkPage(40);
      y += 10;
      doc.setFontSize(14);
      doc.setTextColor(30, 30, 60);
      doc.setFont('helvetica', 'bold');
      doc.text(routeData.title.toUpperCase(), margin, y);
      y += 20;

      Object.keys(routeData.lineItems).forEach(liId => {
        const liData = routeData.lineItems[liId];

        // Draw Line Item Title (e.g. Innovation Frameworks)
        checkPage(35);
        doc.setFontSize(11);
        doc.setTextColor(100, 100, 140);
        doc.setFont('helvetica', 'bold');
        doc.text(liData.name, margin + 5, y);
        y += 15;

        // Determine route colors - strictly shades of purple
        let fillColor = [248, 245, 255]; // Lightest purple (STC)
        let strokeColor = [220, 215, 240];

        if (routeId === 'BB') {
          fillColor = [240, 235, 255]; // Slightly deeper light purple
          strokeColor = [210, 200, 240];
        } else if (routeId === 'SAS') {
          fillColor = [244, 240, 255]; // Mid light purple
          strokeColor = [215, 205, 240];
        }

        // Draw 2-column grid of deliverables for this line item
        const items = liData.items;
        for (let i = 0; i < items.length; i += 2) {
          checkPage(45);

          // Draw Left Card
          const d1 = items[i];
          const d1Name = (answers['q6_duration']?.id === 'q6_o1' && d1.phaseTwoFor6M) ? `${d1.name} (Phase 2)` : d1.name;
          doc.setFillColor(...fillColor);
          doc.setDrawColor(...strokeColor);
          doc.roundedRect(margin, y, colWidth, 34, 4, 4, 'FD');

          doc.setTextColor(99, 102, 241); // Indigo
          doc.setFontSize(14);
          doc.text("•", margin + 12, y + 22);

          doc.setTextColor(40, 40, 50);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          const lines1 = doc.splitTextToSize(d1Name, colWidth - 35);
          doc.text(lines1[0] + (lines1.length > 1 ? '...' : ''), margin + 28, y + 21);

          // Draw Right Card (if it exists)
          if (i + 1 < items.length) {
            const d2 = items[i + 1];
            const d2Name = (answers['q6_duration']?.id === 'q6_o1' && d2.phaseTwoFor6M) ? `${d2.name} (Phase 2)` : d2.name;
            const rightX = margin + colWidth + 15;

            doc.setFillColor(...fillColor);
            doc.setDrawColor(...strokeColor);
            doc.roundedRect(rightX, y, colWidth, 34, 4, 4, 'FD');

            doc.setTextColor(99, 102, 241);
            doc.setFontSize(14);
            doc.text("•", rightX + 12, y + 22);

            doc.setTextColor(40, 40, 50);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            const lines2 = doc.splitTextToSize(d2Name, colWidth - 35);
            doc.text(lines2[0] + (lines2.length > 1 ? '...' : ''), rightX + 28, y + 21);
          }

          y += 44;
        }
        y += 10; // Space after a line item
      });
      y += 10; // Space after a route
    });

    // Fallback: render any deliverables that were NOT grouped (safety net)
    const ungrouped = selectedDeliverables.filter(d => !groupedIds.has(d));
    if (ungrouped.length > 0) {
      checkPage(40);
      y += 10;
      doc.setFontSize(12);
      doc.setTextColor(30, 30, 60);
      doc.setFont('helvetica', 'bold');
      doc.text('OTHER DELIVERABLES', margin, y);
      y += 20;

      for (let i = 0; i < ungrouped.length; i += 2) {
        checkPage(45);
        const name1 = DELIVERABLE_NAME_FALLBACKS[ungrouped[i]] || ungrouped[i];

        doc.setFillColor(248, 245, 255);
        doc.setDrawColor(220, 215, 240);
        doc.roundedRect(margin, y, colWidth, 34, 4, 4, 'FD');
        doc.setTextColor(99, 102, 241);
        doc.setFontSize(14);
        doc.text("•", margin + 12, y + 22);
        doc.setTextColor(40, 40, 50);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        
        const lines1 = doc.splitTextToSize(name1, colWidth - 35);
        doc.text(lines1[0] + (lines1.length > 1 ? '...' : ''), margin + 28, y + 21);

        if (i + 1 < ungrouped.length) {
          const name2 = DELIVERABLE_NAME_FALLBACKS[ungrouped[i + 1]] || ungrouped[i + 1];
          const rightX = margin + colWidth + 15;
          doc.setFillColor(248, 245, 255);
          doc.setDrawColor(220, 215, 240);
          doc.roundedRect(rightX, y, colWidth, 34, 4, 4, 'FD');
          doc.setTextColor(99, 102, 241);
          doc.setFontSize(14);
          doc.text("•", rightX + 12, y + 22);
          doc.setTextColor(40, 40, 50);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          
          const lines2 = doc.splitTextToSize(name2, colWidth - 35);
          doc.text(lines2[0] + (lines2.length > 1 ? '...' : ''), rightX + 28, y + 21);
        }
        y += 44;
      }
    }

    // Add professional footers to all pages
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      // Footer accent line
      doc.setDrawColor(99, 102, 241);
      doc.setLineWidth(0.5);
      doc.line(margin, pageH - 40, pageW - margin, pageH - 40);
      // Footer text
      doc.setFontSize(7);
      doc.setTextColor(140, 140, 160);
      doc.setFont('helvetica', 'normal');
      doc.text('PurpleBlue House', margin, pageH - 28);
      doc.text('purplebluehouse.com', margin + 100, pageH - 28);
      doc.text('Confidential', margin, pageH - 18);
      doc.setTextColor(99, 102, 241);
      doc.text(`${i} / ${pageCount}`, pageW - margin, pageH - 28, { align: 'right' });
    }

    const safeCompanyName = sanitizedLeadForm.company ? sanitizedLeadForm.company.replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'client';
    const pdfDataUri = doc.output('datauristring');
    setGeneratedPdfDoc(pdfDataUri);
    const pdfBase64Content = pdfDataUri.split(',')[1];
    const attachments = [{ filename: `PBH_ScopeOfWork_${safeCompanyName}.pdf`, content: pdfBase64Content }];

    // Generate Comprehensive Excel Sheet Attachment (loaded on demand — not needed for initial page load)
    try {
      const { default: ExcelJS } = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'PurpleBlue House';
      const sheet = workbook.addWorksheet('Scope of Work', { views: [{ showGridLines: false }] });

      // Column Widths
      sheet.getColumn(1).width = 4;
      sheet.getColumn(2).width = 20; // Increased to prevent 'Generated Date' clipping
      sheet.getColumn(3).width = 40; // Slightly widened for better proportions
      sheet.getColumn(4).width = 60; // Slightly widened for long answers/deliverables

      // Count total deliverables
      const totalDeliverables = selectedDeliverables.length;
      const totalRoutes = Object.keys(groupedDeliverables).length;
      const generatedDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

      // 1. Title Header
      const headerRow = sheet.addRow(["", "SCOPE OF WORK", "", ""]);
      headerRow.font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
      headerRow.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
      headerRow.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
      sheet.mergeCells('B1:D1');
      headerRow.height = 40;
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

      // Subtitle
      const subtitleRow = sheet.addRow(["", `PurpleBlue House - Brand Strategy Deliverables for ${sanitizedLeadForm.company || 'Client'}`, "", ""]);
      subtitleRow.font = { name: 'Arial', size: 11, italic: true, color: { argb: 'FFA5B4FC' } };
      subtitleRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
      subtitleRow.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
      subtitleRow.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
      sheet.mergeCells(`B${subtitleRow.number}:D${subtitleRow.number}`);
      subtitleRow.height = 22;
      subtitleRow.alignment = { vertical: 'middle', horizontal: 'center' };

      sheet.addRow([]);

      // Summary Strip - Date | Deliverables Count | Routes
      const summaryRow = sheet.addRow(["", `Generated: ${generatedDate}`, `${totalDeliverables} Deliverables Selected`, `Across ${totalRoutes} Route${totalRoutes !== 1 ? 's' : ''}`]);
      summaryRow.height = 24;
      [2, 3, 4].forEach(colIdx => {
        const cell = summaryRow.getCell(colIdx);
        cell.font = { size: 10, bold: true, color: { argb: 'FF4C1D95' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
      });

      sheet.addRow([]);

      // Helper function to add key-value rows
      const addField = (label, value) => {
        const row = sheet.addRow(["", label, "", value]);
        sheet.mergeCells(`B${row.number}:C${row.number}`);
        row.getCell(2).font = { bold: true, color: { argb: 'FF475569' } };
        row.getCell(4).font = { color: { argb: 'FF0F172A' } };
        row.getCell(2).border = { bottom: { style: 'thin', color: { argb: 'FFEEF2F6' } } };
        row.getCell(3).border = { bottom: { style: 'thin', color: { argb: 'FFEEF2F6' } } };
        row.getCell(4).border = { bottom: { style: 'thin', color: { argb: 'FFEEF2F6' } } };
      };

      // 2. Client Details Section
      const clientHeader = sheet.addRow(["", "CLIENT DETAILS", "", ""]);
      clientHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
      sheet.mergeCells(`B${clientHeader.number}:D${clientHeader.number}`);

      addField("Name", sanitizedLeadForm.name);
      addField("Company", sanitizedLeadForm.company);
      addField("Sector", finalIndustry || 'N/A');
      addField("Email", sanitizedLeadForm.email);
      addField("Phone", sanitizedLeadForm.phone);

      sheet.addRow([]);

      // 3. Context & Timeline Section
      const contextHeader = sheet.addRow(["", "CONTEXT & TIMELINE", "", ""]);
      contextHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
      sheet.mergeCells(`B${contextHeader.number}:D${contextHeader.number}`);


      addField("Engagement Depth", answers['q6_duration']?.label || 'N/A');
      addField("Commencement Date", context.commencement || 'N/A');
      addField("Suggested Starting Point", startingPoint);

      sheet.addRow([]);

      // 3.5. Strategic Assessment Section (Identified Gaps & Routes)
      const gapsHeader = sheet.addRow(["", "STRATEGIC ASSESSMENT", "", ""]);
      gapsHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
      sheet.mergeCells(`B${gapsHeader.number}:D${gapsHeader.number}`);

      addField("Identified Gaps", clusters.length > 0 ? clusters.join(', ') : 'None identified');
      addField("Recommended Routes", routes.length > 0 ? routes.map(r => ROUTES_INFO[r]?.title || r).join(', ') : 'N/A');
      addField("Selected Routes", selectedRoutes.length > 0 ? selectedRoutes.map(r => ROUTES_INFO[r]?.title || r).join(', ') : 'N/A');

      sheet.addRow([]);

      // 4. Brand Audit Responses (Quiz Q&A) - This is what the PDF shows
      const quizHeader = sheet.addRow(["", "BRAND AUDIT RESPONSES", "", ""]);
      quizHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
      sheet.mergeCells(`B${quizHeader.number}:D${quizHeader.number}`);

      // Table header for Q&A
      const qaHeaderRow = sheet.addRow(["", "No.", "Question", "Client's Answer"]);
      qaHeaderRow.height = 22;
      [2, 3, 4].forEach(colIdx => {
        const cell = qaHeaderRow.getCell(colIdx);
        cell.font = { bold: true, size: 10, color: { argb: 'FF4C1D95' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
        cell.alignment = { vertical: 'middle' };
        cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
      });

      let qNo = 1;
      QUIZ_QUESTIONS.forEach(q => {
        const ans = answers[q.id];
        if (ans) {
          const labelText = Array.isArray(ans) ? ans.map(a => a.label).join(', ') : ans.label;
          const comment = comments[q.id];
          const fullAnswer = comment ? `${labelText}\n(Note: ${comment})` : labelText;
          const row = sheet.addRow(["", qNo, q.title, fullAnswer]);
          const isEven = qNo % 2 === 0;
          row.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
          row.getCell(3).alignment = { wrapText: true, vertical: 'middle' };
          row.getCell(4).alignment = { wrapText: true, vertical: 'middle' };
          [2, 3, 4].forEach(colIdx => {
            const cell = row.getCell(colIdx);
            cell.font = { color: { argb: 'FF334155' } };
            if (isEven) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F3FF' } };
            }
            cell.border = {
              bottom: { style: 'thin', color: { argb: 'FFEDE9FE' } },
              left: { style: 'thin', color: { argb: 'FFEDE9FE' } },
              right: { style: 'thin', color: { argb: 'FFEDE9FE' } }
            };
          });
          qNo++;
        }
      });

      sheet.addRow([]);

      // 5. Deliverables Section Title
      const tableTitleRow = sheet.addRow(["", "SELECTED DELIVERABLES", "", ""]);
      tableTitleRow.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
      sheet.mergeCells(`B${tableTitleRow.number}:D${tableTitleRow.number}`);

      // 5. Grouped Deliverables - Each route is a section header
      let serialNo = 1;

      Object.keys(groupedDeliverables).forEach(routeId => {
        const route = groupedDeliverables[routeId];

        // Route Header Row (purple band)
        const routeRow = sheet.addRow(["", route.title, "", ""]);
        routeRow.height = 24;
        sheet.mergeCells(`B${routeRow.number}:D${routeRow.number}`);
        routeRow.getCell(2).font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
        routeRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } };
        routeRow.getCell(2).alignment = { vertical: 'middle' };

        // Column sub-headers for this route
        const subHeaderRow = sheet.addRow(["", "No.", "Line Item / Category", "Deliverable"]);
        subHeaderRow.height = 22;
        [2, 3, 4].forEach(colIdx => {
          const cell = subHeaderRow.getCell(colIdx);
          cell.font = { bold: true, size: 10, color: { argb: 'FF4C1D95' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
          cell.alignment = { vertical: 'middle' };
          cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
        });

        // Data rows under this route
        let rowIdx = 0;
        let categoryIdx = 0;
        Object.keys(route.lineItems).forEach(liId => {
          const li = route.lineItems[liId];
          const startRow = sheet.rowCount + 1;
          const isEvenCategory = categoryIdx % 2 === 0;

          li.items.forEach((d, idx) => {
            const liName = idx === 0 ? li.name : "";
            const dName = (answers['q6_duration']?.id === 'q6_o1' && d.phaseTwoFor6M) ? `${d.name} (Phase 2)` : d.name;
            const priority = priorities[d.id];
            const dNameFinal = (priority && priority !== 'Standard') ? `${dName} — ${priority} Priority` : dName;
            const row = sheet.addRow(["", serialNo, liName, dNameFinal]);

            [2, 3, 4].forEach(colIdx => {
              const cell = row.getCell(colIdx);
              cell.font = { color: { argb: 'FF334155' } };
              if (isEvenCategory) {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F3FF' } };
              } else {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
              }
              cell.border = {
                bottom: { style: 'thin', color: { argb: 'FFEDE9FE' } },
                left: { style: 'thin', color: { argb: 'FFEDE9FE' } },
                right: { style: 'thin', color: { argb: 'FFEDE9FE' } }
              };
            });
            // Number column alignment
            row.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };

            // Deliverable column alignment
            row.getCell(4).alignment = { vertical: 'middle', wrapText: true };

            serialNo++;
            rowIdx++;
          });

          const endRow = sheet.rowCount;
          if (endRow > startRow) {
            sheet.mergeCells(`C${startRow}:C${endRow}`);
          }
          const groupCell = sheet.getCell(`C${startRow}`);
          groupCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
          // Keep the background consistent for the merged cell
          if (isEvenCategory) {
            groupCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F3FF' } };
          } else {
            groupCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
          }
          categoryIdx++;
        });

        // Spacer row between routes
        sheet.addRow([]);
      });

      // Ungrouped Data (if any)
      if (ungroupedIds.length > 0) {
        const otherRow = sheet.addRow(["", "Other Deliverables", "", ""]);
        otherRow.height = 24;
        sheet.mergeCells(`B${otherRow.number}:D${otherRow.number}`);
        otherRow.getCell(2).font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
        otherRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } };

        const otherSubHeader = sheet.addRow(["", "No.", "Category", "Deliverable"]);
        [2, 3, 4].forEach(colIdx => {
          const cell = otherSubHeader.getCell(colIdx);
          cell.font = { bold: true, size: 10, color: { argb: 'FF4C1D95' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
          cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
        });

        ungroupedIds.forEach((dId, idx) => {
          const name = DELIVERABLE_NAME_FALLBACKS[dId] || dId;
          const priority = priorities[dId];
          const nameFinal = (priority && priority !== 'Standard') ? `${name} — ${priority} Priority` : name;
          const row = sheet.addRow(["", serialNo, "Ungrouped", nameFinal]);
          row.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
          [2, 3, 4].forEach(colIdx => {
            const cell = row.getCell(colIdx);
            cell.font = { color: { argb: 'FF334155' } };
            if (idx % 2 === 0) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F3FF' } };
            }
            cell.border = {
              bottom: { style: 'thin', color: { argb: 'FFEDE9FE' } },
              left: { style: 'thin', color: { argb: 'FFEDE9FE' } },
              right: { style: 'thin', color: { argb: 'FFEDE9FE' } }
            };
          });
          serialNo++;
        });
      }

      // Write to ArrayBuffer and convert to Base64 in browser
      const buffer = await workbook.xlsx.writeBuffer();
      let binary = '';
      const bytes = new Uint8Array(buffer);
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const excelBase64 = window.btoa(binary);

      attachments.push({ filename: `PBH_ScopeOfWork_${safeCompanyName}.xlsx`, content: excelBase64 });
    } catch (err) {
      console.error("Failed to generate Excel attachment:", err);
    }

    // Beautifully format the Quiz Answers for Supabase storage
    const formattedAnswers = QUIZ_QUESTIONS.map(q => {
      const ans = answers[q.id];
      const comment = comments[q.id] || "";
      
      let type = q.multiSelect ? "Multiple Choice (MCQ)" : "Single Choice";
      if (q.options && q.options.length === 2 && (q.options[0].label.toLowerCase() === 'yes' || q.options[0].label.toLowerCase() === 'no')) {
        type = "Binary (Yes/No)";
      }

      let selectedLabels = [];
      if (ans) {
        if (Array.isArray(ans)) {
          selectedLabels = ans.map(a => a.label);
        } else {
          selectedLabels = [ans.label];
        }
      }

      return {
        question_id: q.id,
        question_text: q.title,
        question_type: type,
        selected_answers: selectedLabels,
        user_comments: comment
      };
    });

    const turnstilePass = await getTurnstilePass(turnstileToken);

    const saveLeadPromise = fetch('/api/save-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadForm: sanitizedLeadForm,
        answers,
        formattedAnswers,
        selectedDeliverables,
        startingPoint,
        clusters,
        routes,
        selectedRoutes,
        priorities,
        context,
        turnstileToken,
        turnstilePass,
        hp_company_website: honeypot
      })
    }).then(res => res.json()).catch(err => ({ success: false, error: err.message }));

    const emailPromise = sendEmailViaResend(subject, htmlContent, attachments, null, { turnstileToken, turnstilePass, hp_company_website: honeypot });

    // Send a copy to the respondent as well
    // Send a highly professional, dedicated copy to the respondent
    const clientSubject = `Your Brand Strategy Blue Print by PurpleBlue House`;
    const clientHtmlContent = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f5; margin: 0; padding: 40px 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <!-- Header -->
          <div style="background-color: #010836; padding: 40px 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">Your Brand Strategy Blueprint</h1>
            <p style="color: #94a3b8; margin: 10px 0 0 0; font-size: 14px;">Customized Blueprint for ${sanitizedLeadForm.company}</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 40px 30px;">
            <p style="color: #334155; font-size: 16px; margin-bottom: 20px;">Hello. Namaste. ${sanitizedLeadForm.name},</p>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin-bottom: 20px;">
              Thank you for completing the PurpleBlue House Scope Builder.<br/>
              Based on your responses, we've prepared your Brand Strategy Blueprint, a personalised assessment of your brand's current position, key opportunities, and the strategic initiatives that can help accelerate its next phase of growth.
            </p>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin-bottom: 20px;">
              You'll find your Brand Strategy Blueprint attached to this email. We hope it provides valuable clarity as you evaluate your brand's next steps.
            </p>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin-bottom: 30px;">
              Our team will review your Brand Strategy Blueprint and reach out shortly to discuss the recommendations, answer any questions, and explore the most relevant path forward for your brand. In the meantime, explore our work at <a href="https://purplebluehouse.com/work" style="color: #6865fa; text-decoration: underline;">our case studies</a>.
            </p>
            <p style="color: #334155; font-size: 15px; line-height: 1.6; margin-bottom: 0;">
              Warm Regards,<br/>
              Team PurpleBlue House
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px;">© ${new Date().getFullYear()} PurpleBlue House. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
    // The client only gets the beautiful PDF, not the raw Excel
    const clientAttachments = attachments.filter(a => a.filename.endsWith('.pdf'));
    const clientEmailPromise = sendEmailViaResend(clientSubject, clientHtmlContent, clientAttachments, sanitizedLeadForm.email, { turnstileToken, turnstilePass, hp_company_website: honeypot });

    const [saveLeadResult, result, clientResult] = await Promise.all([saveLeadPromise, emailPromise, clientEmailPromise]);
    setIsSubmitting(false);

    if (result && result.success) {
      if (!saveLeadResult.success) {
        console.warn("Failed to save lead to Sanity:", saveLeadResult.error);
      }
      setStep(N_QUIZ + 5);
    } else {
      alert("Failed to send the email report. Error: " + (result?.error || "Unknown Error from Resend API"));
    }
  };

  const calculateCompleteness = () => {
    let score = 50;
    if (answers.q1_stage) score += 20;
    if (clusters.length > 0) score += 15;
    if (selectedDeliverables.length > 0) score += 15;
    return score;
  };

  const LiveScopePreview = () => {
    const completeness = calculateCompleteness();
    const circumference = 2 * Math.PI * 40;
    const strokeDashoffset = circumference - (completeness / 100) * circumference;

    const currentQuestionId = step > 0 && step <= QUIZ_QUESTIONS.length ? QUIZ_QUESTIONS[step - 1].id : null;
    const currentAnswer = currentQuestionId ? answers[currentQuestionId] : null;
    const currentAnswersArray = currentAnswer ? (Array.isArray(currentAnswer) ? currentAnswer : [currentAnswer]) : [];
    const hasSelection = currentAnswersArray.length > 0;

    return (
    <div className="border border-white/20 rounded-[24px] flex flex-col h-full shadow-[0_40px_80px_rgba(0,0,0,0.6),_inset_0_0_40px_rgba(255,255,255,0.05)] relative overflow-hidden w-full print-blueprint-container backdrop-blur-3xl" style={{ backgroundColor: hexToRgba(palette.orange, 0.15) }}>
      
      {/* Tech Grid Background overlay */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '16px 16px' }} />

      {/* Moving Light Reflections & Ambient Gradients using PBH palette */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] opacity-20 pointer-events-none print:hidden"
        style={{
          
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] to-transparent pointer-events-none" />

      {/* Edge Glow Sweeper */}
      <motion.div
        animate={{ top: ['-10%', '110%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 w-[2px] h-[30%] opacity-80"
        style={{ background: `linear-gradient(to bottom, transparent, ${palette.orange}, transparent)`, boxShadow: `0 0 20px ${palette.orange}` }}
      />

      <div className="relative z-10 p-8 pt-12 md:pt-8 flex flex-col h-full">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-white/20 pb-5 mb-8">
          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center w-4 h-4">
              <motion.div 
                animate={{ scale: [1, 2.5], opacity: [0.8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: palette.accent }}
              />
              <div className="w-2.5 h-2.5 rounded-full z-10" style={{ backgroundColor: palette.accent, boxShadow: `0 0 15px ${palette.accent}` }} />
            </div>
            <h3 className="text-[13px] font-medium uppercase tracking-widest text-white drop-shadow-md pt-1 font-primary">
              {sb.liveBlueprintSidebar?.widgetTitle || 'Live Blueprint'}
            </h3>
          </div>

        </div>
        
        <div className="relative flex-grow flex min-h-0">
          {/* Connection Lines Spine */}
          <div className="absolute left-[11px] top-4 bottom-10 w-[2px] bg-white/20 overflow-hidden rounded-full shadow-[0_0_5px_rgba(255,255,255,0.1)]">
            <motion.div
              animate={{ y: [-100, 800] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
              className="w-full h-[80px]"
              style={{ background: `linear-gradient(to bottom, transparent, ${palette.primary}, #fff, transparent)`, boxShadow: `0 0 15px ${palette.primary}` }}
            />
          </div>

          <div className="pl-10 space-y-10 w-full overflow-y-auto pr-2 custom-scrollbar pb-8 relative">
            
            {/* 1. CURRENT STATE */}
            <div className="group relative">
              <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }} className="absolute -left-10 top-1 w-[6px] h-[6px] rounded-full bg-white border z-10" style={{ borderColor: palette.primary, boxShadow: `0 0 12px ${palette.primary}` }} />
              <div className="text-[13px] font-medium uppercase tracking-widest mb-3 font-primary flex items-center gap-2 drop-shadow-md text-white">
                <Terminal className="w-4 h-4" style={{ color: palette.primary }} />
                {sb.liveBlueprintSidebar?.systemStateHeading || 'System State'}
              </div>
              <div className="relative bg-white/[0.03] border border-white/10 rounded-[16px] overflow-hidden p-6 shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-colors duration-500 hover:bg-white/[0.05]">
                {/* Scanning line */}
                <motion.div
                  animate={{ y: ['0%', '200%', '0%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-[2px] z-0"
                  style={{ top: '0%', background: `linear-gradient(to right, transparent, ${hexToRgba(palette.primary, 0.8)}, transparent)`, boxShadow: `0 0 15px ${palette.primary}` }}
                />
                
                <AnimatePresence mode="popLayout">
                  {hasSelection ? (
                    <motion.div 
                      key="stage-selected"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="relative z-10"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-[15px] text-white font-primary tracking-tight">{sb.liveBlueprintSidebar?.activeProfileLabel || 'Active Profile'}</div>
                      </div>
                      <div className="text-[13px] font-light text-white/70 font-secondary leading-snug drop-shadow-sm">
                        {currentAnswersArray.map((ans, idx) => (
                          <div key={idx} className="mb-1">{ans.label}</div>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="stage-pending"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="flex items-center gap-3 relative z-10"
                    >
                      <Loader2 className="w-5 h-5 animate-spin" style={{ color: palette.primary }} />
                      <div className="text-[13px] font-semibold text-white/70 tracking-widest uppercase font-secondary">{sb.liveBlueprintSidebar?.awaitingInitializationText || 'Awaiting Initialization...'}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 2. STRATEGIC GAPS */}
            <div className="group relative">
              <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} className="absolute -left-10 top-1 w-[6px] h-[6px] rounded-full bg-white border z-10" style={{ borderColor: palette.orange, boxShadow: `0 0 12px ${palette.orange}` }} />
              <div className="text-[13px] font-medium uppercase tracking-widest mb-3 font-primary flex items-center gap-2 text-white drop-shadow-md">
                <AlertCircle className="w-4 h-4" style={{ color: palette.orange }} />
                {sb.liveBlueprintSidebar?.strategicGapsHeading || 'Strategic Gaps'}
              </div>
              <div className="relative bg-white/[0.03] border border-white/10 rounded-[16px] p-6 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-colors duration-500 hover:bg-white/[0.05]" style={{ boxShadow: `0 10px 30px rgba(0,0,0,0.2), inset 0 0 30px ${hexToRgba(palette.orange, 0.05)}` }}>
                {clusters.length > 0 && (
                  <motion.div 
                    className="absolute inset-0 border rounded-[16px]"
                    style={{ borderColor: hexToRgba(palette.orange, 0.6) }}
                    animate={{ opacity: [0.1, 0.8, 0.1] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  />
                )}
                <div className="flex flex-wrap gap-3 relative z-10 min-h-[40px]">
                  <AnimatePresence>
                    {clusters.length > 0 ? clusters.map((c, i) => (
                      <motion.div 
                        key={c} 
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
                        className="px-4 py-2 text-[13px] font-medium uppercase tracking-widest rounded-[8px] font-primary flex items-center gap-2 group/chip cursor-default" 
                        style={{ 
                          backgroundColor: hexToRgba(palette.orange, 0.2), 
                          color: '#FFF', 
                          border: `1px solid ${hexToRgba(palette.orange, 0.6)}`,
                          boxShadow: `0 0 20px ${hexToRgba(palette.orange, 0.3)}`,
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <Zap className="w-4 h-4" style={{ color: '#FFD700' }} />
                        {c}
                      </motion.div>
                    )) : (
                      <motion.span 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-[13px] font-medium text-white/50 tracking-widest uppercase font-primary flex items-center gap-3"
                      >
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: palette.orange }}/>
                        {sb.liveBlueprintSidebar?.analyzingVulnerabilitiesText || 'Analyzing Vulnerabilities...'}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* 3. DELIVERABLES SCOPE */}
            <div className="group relative">
              <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 1 }} className="absolute -left-10 top-1 w-[6px] h-[6px] rounded-full bg-white border border-white/80 shadow-[0_0_10px_rgba(255,255,255,0.5)] z-10" />
              <div className="text-[13px] font-medium text-white uppercase tracking-widest mb-3 font-primary flex items-center gap-2 drop-shadow-md">
                <Layers className="w-4 h-4" style={{ color: palette.blue }} />
                {sb.liveBlueprintSidebar?.activeDirectivesHeading || 'Active Directives'}
              </div>
              <div className="bg-white/[0.03] border border-white/10 rounded-[16px] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.2)] min-h-[140px] backdrop-blur-xl transition-colors duration-500 hover:bg-white/[0.05]">
                {selectedDeliverables.length > 0 ? (
                  <ul className="space-y-4">
                    <AnimatePresence>
                      {selectedDeliverables.map(id => DELIVERABLES_BY_ID.get(id)).filter(Boolean).map((d, i) => (
                        <motion.li 
                          layout
                          initial={{ opacity: 0, x: -20, backgroundColor: hexToRgba(palette.blue, 0.2) }}
                          animate={{ opacity: 1, x: 0, backgroundColor: hexToRgba(palette.blue, 0.05) }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ duration: 0.4, delay: i * 0.05 }}
                          key={d.id} 
                          className="flex items-start gap-4 rounded-[12px] -mx-2 px-3 py-3 border border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <div className="mt-0.5 shrink-0 bg-white/10 rounded-full p-1 border border-white/20">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={palette.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <motion.path 
                                d="M20 6L9 17l-5-5" 
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.5, delay: i * 0.05 + 0.2 }}
                              />
                            </svg>
                          </div>
                          <div>
                            <div className="text-[15px] font-bold text-white tracking-wide font-secondary drop-shadow-sm">{d.name}</div>
                            <div className="text-[13px] font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-1.5" style={{ color: palette.blue }}>
                              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: palette.blue }} />
                              {sb.liveBlueprintSidebar?.directiveVerifiedLabel || 'Directive Verified'}
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 opacity-70">
                    <Target className="w-10 h-10 mb-5 text-white/30" />
                    <div className="text-[13px] font-medium text-white/50 uppercase tracking-widest font-primary flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse"/>
                      {sb.liveBlueprintSidebar?.standbyForDirectivesText || 'Standby for Directives'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 4. HEALTH SCORE */}
            <div className="group relative">
              <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity, delay: 1.5 }} className="absolute -left-10 top-10 w-[6px] h-[6px] rounded-full bg-white border z-10" style={{ borderColor: palette.green, boxShadow: `0 0 12px ${palette.green}` }} />
              <div className="bg-gradient-to-br border border-white/20 rounded-[16px] p-8 shadow-[0_20px_40px_rgba(0,0,0,0.3)] flex items-center justify-between backdrop-blur-xl border-t-white/30" >
                <div>
                  <div className="text-[13px] font-medium uppercase tracking-widest mb-2 font-primary flex items-center gap-2 text-white">
                    <Activity className="w-4 h-4" style={{ color: palette.green }} />
                    System Health
                  </div>
                  <div className="text-[13px] font-bold text-white/90 tracking-widest font-secondary drop-shadow-md">STRATEGIC COMPLETENESS</div>
                </div>
                
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle 
                      cx="50" cy="50" r="40" 
                      fill="transparent" 
                      stroke="rgba(255,255,255,0.1)" 
                      strokeWidth="8"
                    />
                    <motion.circle 
                      cx="50" cy="50" r="40" 
                      fill="transparent" 
                      stroke={completeness === 100 ? palette.green : palette.blue} 
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 1.5, ease: "easeOut", type: "spring" }}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(0 0 12px ${hexToRgba(completeness === 100 ? palette.green : palette.blue, 0.8)})` }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <motion.span 
                      key={completeness}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="t-body font-bold text-white font-secondary drop-shadow-md"
                    >
                      {completeness}%
                    </motion.span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
    );
  };

  const stepsArray = [
    // 0: Opening Question (Replacing Welcome Splash)
    <div key="s0" className="flex flex-col max-md:justify-start md:justify-center xl:justify-start h-full text-left w-full mx-auto md:mx-0">
      <FadeUp>
        <div className="text-[13px] font-medium text-white/50 uppercase tracking-widest mb-6 xl:mb-4 font-primary">{finalSettings.assessmentPage?.phase1Label || 'Phase 1 / Discovery'} (0/{N_QUIZ})</div>
        <h2 className="t-display font-light mb-4 xl:mb-2 font-primary leading-tight">{finalSettings.assessmentPage?.welcomeTitle || "Let's start with the basics."}</h2>
        <p className="t-body text-white/50 mb-10 max-w-2xl">{finalSettings.assessmentPage?.welcomeText || "Before we map your strategic gaps, please tell us who we are building this scope for."}</p>
        
        <div className="space-y-6 max-w-xl">
          <div>
            <label className="block t-body font-medium text-white/50 uppercase tracking-widest mb-3 font-primary">{finalSettings.assessmentPage?.companyInputLabel || 'Brand / Business Name'}</label>
            <input 
              type="text" 
              value={leadForm.company}
              onChange={(e) => setLeadForm({...leadForm, company: e.target.value})}
              className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-[12px] px-5 py-4 t-body font-light text-white font-secondary focus:outline-none focus:border-cyan-400 focus:bg-white/5 transition-all"
              placeholder="e.g. PurpleBlue House"
            />
          </div>
          <div className="relative z-50">
            <label className="block t-body font-medium text-white/50 uppercase tracking-widest mb-3 font-primary">{finalSettings.assessmentPage?.industryInputLabel || 'Industry / Sector'}</label>
            <div 
              onClick={() => setIsSectorDropdownOpen(!isSectorDropdownOpen)}
              className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-[12px] px-5 py-4 t-body font-light text-white font-secondary focus:outline-none hover:border-cyan-400 transition-all cursor-pointer flex justify-between items-center"
            >
              <span className={leadForm.industry ? "text-white" : "text-white/50"}>{leadForm.industry || sb.openingScreen?.sectorPlaceholder || 'Select your sector'}</span>
              <ChevronDown className={`w-5 h-5 text-white/50 transition-transform ${isSectorDropdownOpen ? 'rotate-180' : ''}`} />
            </div>
            
            {isSectorDropdownOpen && (
              <>
                <div className="fixed inset-0 z-[90]" onClick={() => setIsSectorDropdownOpen(false)}></div>
                <div className="absolute top-full left-0 mt-2 w-full md:top-1/2 md:-translate-y-1/2 md:left-[calc(100%+24px)] md:mt-0 md:w-[360px] bg-black/60 backdrop-blur-2xl border border-white/10 rounded-[20px] shadow-[0_0_80px_rgba(0,0,0,0.8),inset_0_0_0_1px_rgba(255,255,255,0.05)] z-[100] overflow-hidden">
                  <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-white/40" />
                    <span className="t-label text-white/50 uppercase tracking-widest font-primary">{sb.openingScreen?.sectorDropdownHeader || 'Select your Sector'}</span>
                  </div>
                  <div className="px-3 pt-3 pb-1">
                    <input
                      type="text"
                      value={sectorSearch}
                      onChange={(e) => setSectorSearch(e.target.value)}
                      placeholder="Type to search..."
                      className="w-full bg-white/[0.04] border border-white/10 rounded-[10px] px-4 py-2.5 t-body font-light text-white font-secondary focus:outline-none focus:border-white/25 transition-all placeholder:text-white/30"
                      autoFocus
                    />
                  </div>
                  <div className="max-h-[260px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                    {SECTORS.filter(s => s.toLowerCase().includes(sectorSearch.toLowerCase())).map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setLeadForm({...leadForm, industry: s});
                          setIsSectorDropdownOpen(false);
                          setSectorSearch('');
                        }}
                        className={`w-full text-left px-4 py-3 rounded-[12px] transition-all font-secondary t-body font-light flex items-center justify-between group ${leadForm.industry === s ? 'text-white bg-white/10 shadow-sm' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                      >
                        <span>{s}</span>
                        {leadForm.industry === s && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                    {SECTORS.filter(s => s.toLowerCase().includes(sectorSearch.toLowerCase())).length === 0 && (
                      <p className="text-white/30 t-body font-light text-center py-4 font-secondary">No sectors found</p>
                    )}
                  </div>
                </div>
              </>
            )}
            
            {leadForm.industry === 'Other' && (
              <input 
                type="text" 
                value={leadForm.otherIndustry || ''}
                onChange={(e) => setLeadForm({...leadForm, otherIndustry: e.target.value})}
                className="w-full mt-4 bg-black/40 border border-white/10 rounded-[12px] px-5 py-4 t-body font-light text-white font-secondary focus:outline-none focus:border-cyan-400 focus:bg-white/5 transition-all"
                placeholder="Please specify your sector"
              />
            )}
          </div>
          
          <PremiumButton 
            onClick={() => {
              if (leadForm.company) setStep(1);
            }} 
            className={`w-full sm:w-auto px-10 py-4 mt-4 ${!leadForm.company ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {finalSettings.assessmentPage?.startBtn || 'Start Scope Builder'}
          </PremiumButton>
        </div>
      </FadeUp>
    </div>,

    // 1 to N: Quiz Questions
    ...QUIZ_QUESTIONS.map((q, i) => {
      const isMultiSelect = q.multiSelect;
      const currentAnswer = answers[q.id];
      const hasAnswer = isMultiSelect ? (Array.isArray(currentAnswer) && currentAnswer.length > 0) : !!currentAnswer;

      return (
      <div key={`q${i}`} className="flex flex-col max-md:justify-start md:justify-center xl:justify-start h-full w-full text-left mx-auto md:mx-0">
        <FadeUp>
          <div className="text-[13px] font-medium text-white/50 uppercase tracking-widest mb-6 xl:mb-4 font-primary">{finalSettings.assessmentPage?.phase1Label || 'Phase 1 / Discovery'} ({i + 1}/{N_QUIZ})</div>
          <h2 className="t-display-workflow font-light mb-4 xl:mb-2 font-primary leading-tight">{q.title}</h2>
          {isMultiSelect && <p className="t-body text-cyan-400 mb-8 xl:mb-5">{finalSettings.assessmentPage?.multiSelectHint || 'Select all that apply.'}</p>}
          {!isMultiSelect && <p className="t-body text-white/40 mb-8 xl:mb-5">{q.hint || finalSettings.assessmentPage?.singleSelectHint || 'Select the most accurate statement.'}</p>}
          
          <StaggerGroup className="space-y-3 xl:space-y-0 w-full max-w-3xl xl:max-w-none xl:grid xl:grid-cols-2 xl:gap-x-5 xl:gap-y-4">
            {q.options.map((opt, j) => {
              const isSelected = isMultiSelect
                ? (Array.isArray(currentAnswer) && currentAnswer.some(a => a.id === opt.id))
                : (currentAnswer?.id === opt.id);

              return (
                <StaggerItem key={opt.id} className="xl:h-full">
                  <button
                    onClick={() => handleQuizSelect(q.id, opt, isMultiSelect)}
                    className="w-full xl:h-full text-left p-5 rounded-[12px] border transition-all duration-300 flex items-center gap-4 font-secondary hover:translate-x-1"
                    style={{
                      borderColor: isSelected ? palette.primary : hexToRgba(palette.secondary, 0.16),
                      backgroundColor: isSelected ? hexToRgba(palette.secondary, 0.16) : hexToRgba(palette.secondary, 0.045),
                      color: isSelected ? 'white' : 'rgba(255,255,255,0.6)'
                    }}
                  >
                    <span className="font-secondary italic opacity-40 t-body w-6 shrink-0">0{j + 1}</span>
                    <span className="flex-1">
                      <span className="t-body font-light block">{opt.label}</span>
                      {opt.desc && <span className="t-body text-white/40 mt-1 block font-light leading-snug">{opt.desc}</span>}
                    </span>
                    {isMultiSelect && isSelected && <Check className="w-5 h-5 shrink-0" style={{ color: palette.primary }} />}
                  </button>
                </StaggerItem>
              )
            })}
          </StaggerGroup>

          <StaggerGroup className="mt-6 xl:mt-4 w-full max-w-3xl xl:max-w-none">
            <StaggerItem>
              <textarea
                placeholder="Add any additional context or comments (optional)..."
                value={comments[q.id] || ''}
                onChange={(e) => setComments(prev => ({ ...prev, [q.id]: e.target.value }))}
                className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] p-4 text-white/80 font-secondary focus:outline-none focus:border-cyan-400 focus:bg-white/5 transition-all t-body resize-none xl:h-[68px]"
                rows={2}
              />
            </StaggerItem>
          </StaggerGroup>

          <div className="mt-10 xl:mt-6 flex flex-wrap gap-4 items-center">
            <PremiumButton 
              onClick={hasAnswer ? handleContinue : undefined} 
              className={`px-10 py-4 ${!hasAnswer ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {finalSettings.assessmentPage?.continueBtn || 'Continue'} <ArrowRight className="w-5 h-5 ml-2" />
            </PremiumButton>
            {isMultiSelect && (
              <button 
                onClick={() => {
                  const allValidOptions = q.options.filter(o => !o.id.startsWith('none'));
                  setAnswers(prev => ({ ...prev, [q.id]: allValidOptions }));
                }}
                className="px-6 py-4 border border-white/20 rounded-[12px] text-white/60 hover:text-white hover:bg-white/5 transition-colors font-secondary t-body font-medium"
              >
                {finalSettings.assessmentPage?.selectAllBtn || 'Select All'}
              </button>
            )}
          </div>
        </FadeUp>
      </div>
      );
    }),

    // N+1: Brand Audit Result
    <div key="diag" className="flex flex-col max-md:justify-start md:justify-center h-full w-full text-left mx-auto md:mx-0">
      <FadeUp>
        <div className="t-body font-medium text-white/50 uppercase tracking-widest mb-6 flex items-center gap-2 font-primary" style={{ color: palette.primary }}><Sparkles className="w-4 h-4" /> {finalSettings.assessmentPage?.diagPhaseLabel || 'Discovery Insights'}</div>
        <h2 className="t-display font-light mb-6 font-primary leading-tight">{finalSettings.assessmentPage?.diagTitle || 'Your brand opportunity areas.'}</h2>
        <p className="t-body text-white/50 mb-12 max-w-3xl">{finalSettings.assessmentPage?.diagPrefixText || 'Based on your responses, we recommend building your brand through'} <strong className="text-white">{clusters.join(' & ')}</strong>. Your suggested blueprint has been pre-selected below.</p>
        <StaggerGroup className="grid sm:grid-cols-2 gap-4 mb-12 w-full max-w-4xl">
          {routes.map(r => {
            const rColor = palette[ROUTES_INFO[r].type] || palette.primary;
            return (
              <StaggerItem key={r}>
                <div className="border border-white/10 rounded-[16px] p-6 text-left flex flex-col h-full w-full" style={{ backgroundColor: palette.panel }}>
                  <div className={`w-12 h-12 rounded-[12px] flex items-center justify-center mb-6 shadow-sm`} style={{ backgroundColor: rColor, color: palette.bgDeep }}>{ROUTES_INFO[r].icon}</div>
                  <h4 className="t-body font-medium mb-2">{ROUTES_INFO[r].title}</h4>
                  <p className="t-body text-white/40">{ROUTES_INFO[r].desc}</p>
                  
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setReadMorePopup(ROUTES_INFO[r]);
                    }}
                    className="t-body uppercase tracking-wider font-medium text-cyan-400 hover:text-cyan-300 transition-colors mt-4 self-start"
                  >
                    {finalSettings.assessmentPage?.readMoreBtn || 'Read More'}
                  </button>
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
        <div className="flex gap-6 items-center">
          <PremiumButton onClick={() => setStep(N_QUIZ + 2)}>{finalSettings.assessmentPage?.selectDeliverablesBtn || 'Select Deliverables'}</PremiumButton>
          <button onClick={() => setStep(N_QUIZ)} className="text-white/40 hover:text-white t-body transition-colors font-secondary">Back</button>
        </div>
      </FadeUp>
    </div>,

    // N+3: Deliverables Selection
    <div key="delivSel" className="flex flex-col h-full w-full py-10 text-left mx-auto md:mx-0">
      <FadeUp>
        <div className="t-body font-medium text-white/50 uppercase tracking-widest mb-6 font-primary">{finalSettings.assessmentPage?.detailsPhaseLabel || 'Phase 3 / Details'}</div>
        <h2 className="t-display font-light mb-2 font-primary leading-tight">{finalSettings.assessmentPage?.buildScopeTitle || 'Your Suggested PBH Blueprint'}</h2>
        <p className="t-body text-white/50 mb-6">{finalSettings.assessmentPage?.buildScopeText || 'Based on your responses, we have pre-selected the routes and deliverables that may be most relevant to your brand. You can remove anything that does not feel relevant.'}</p>
        {(() => {
          const dId = answers['q6_duration']?.id;
          const is3Month = dId === 'q6_o3';
          const overLimit = is3Month && selectedDeliverables.length > 8;

          if (overLimit) {
            return (
              <div className="mb-8 bg-cyan-900/10 border border-cyan-500/20 text-cyan-100 p-4 md:px-5 md:py-4 rounded-[10px] flex items-start gap-3 t-body">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                <span className="opacity-80 leading-relaxed">
                  <strong className="text-cyan-300 font-medium">Scope Advisory:</strong> A 3-month engagement is best suited for a focused intervention (typically 5-8 foundational items), but your blueprint currently contains {selectedDeliverables.length} deliverables. You can uncheck items below to keep this scope lean, or consider a 6-month engagement for a fuller PBH process.
                </span>
              </div>
            );
          }

          const msgs = {
            q6_o1: sb.deliverablesScreen?.durationMessage6Month || 'This looks like a strong 6-month scope. We have prioritised the most relevant foundations and systems. PBH will refine this further in the proposal.',
            q6_o2: sb.deliverablesScreen?.durationMessage1Year || 'This looks suited to a long-term PBH engagement. We have kept the blueprint broad so the work can be phased thoughtfully.',
            q6_o3: sb.deliverablesScreen?.durationMessage3Month || 'A 3-month engagement is best suited for a focused intervention. You can keep this scope lean or choose a 6-month engagement for a fuller PBH process.',
          };
          const msg = msgs[dId];
          return msg ? (
            <p className="t-body text-white/60 mb-8 border border-white/10 rounded-[10px] px-5 py-3 bg-white/[0.03]">{msg}</p>
          ) : null;
        })()}
        <div className="relative">
          <div className="max-h-[65vh] overflow-y-auto custom-scrollbar rounded-[20px] border border-white/10 bg-white/[0.02] p-6 md:p-8">
        <StaggerGroup className="space-y-10 w-full pb-10">
          {selectedRoutes.map(rId => {
            const route = ROUTES_INFO[rId];
            const rColor = palette[route.type] || palette.primary;
            return (
              <StaggerItem key={rId}>
                <h4 className="t-body font-medium tracking-widest uppercase mb-4 pb-2 border-b border-white/5 flex items-center gap-2 font-primary" style={{ color: rColor }}>{route.icon} {route.title}</h4>
                <div className="space-y-6 w-full max-w-4xl">
                  {route.lineItems.map(li => {
                    const delivs = DELIVERABLES_MASTER.filter(d => d.lineItem === li.id);
                    if (delivs.length === 0) return null;
                    return (
                      <div key={li.id} className="bg-white/[0.01] border border-white/5 rounded-[12px] w-full overflow-hidden">
                        <div className="bg-[#010D54] py-4 px-6 border-b border-white/10 mb-6 flex justify-between items-center gap-4">
                          <div>
                            <h5 className="font-medium text-white t-body font-primary">{li.name}</h5>
                            {li.desc && <p className="t-body text-white/50 mt-1">{li.desc}</p>}
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const allIds = delivs.map(d => d.id);
                              setSelectedDeliverables(prev => {
                                const newSet = new Set(prev);
                                allIds.forEach(id => newSet.add(id));
                                return Array.from(newSet);
                              });
                            }}
                            className="t-body uppercase tracking-widest text-white/50 hover:text-white transition-colors border border-white/20 px-3 py-1.5 rounded shrink-0"
                          >
                            {finalSettings.assessmentPage?.selectAllBtn || 'Select All'}
                          </button>
                        </div>
                        <div className="px-6 pb-6">
                        <div className="grid gap-3 w-full">
                          {delivs.map(d => {
                            const isSelected = selectedDeliverables.includes(d.id);
                            const isWarning = warnings.includes(d.id);
                            return (
                              <div key={d.id} className={`p-4 rounded-[8px] border transition-all flex flex-col gap-3 font-secondary w-full ${isSelected ? 'border-[#2A97D9] bg-[#2A97D9]/10' : 'border-white/10 bg-white/[0.03] hover:-translate-y-[1px]'}`}>
                                <div className="flex items-start gap-4 cursor-pointer" onClick={() => handleDeliverableToggle(d.id)}>
                                  <div className={`w-4 h-4 rounded-sm border mt-1 flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#2A97D9] border-[#2A97D9]' : 'border-white/30'}`}>{isSelected && <Check className="w-3 h-3 text-white" />}</div>
                                  <div className="flex-1 text-left">
                                    <div className={`font-medium t-body mb-1 ${isSelected ? 'text-white' : 'text-white/70'}`}>{d.name} {isWarning && <span className="ml-2 t-body bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded border border-yellow-500/30">{sb.deliverablesScreen?.missingPrereqsBadge || 'Missing Prereqs'}</span>} {answers['q6_duration']?.id === 'q6_o1' && d.phaseTwoFor6M && <span className="ml-2 t-body bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded border border-purple-500/30">Phase 2</span>}</div>
                                    {d.interdependence !== 'None' && (
                                      <div className="t-body text-white/40 mt-1">{sb.deliverablesScreen?.requiresPrefixLabel || 'Requires:'} {formatInterdependence(d.interdependence)}</div>
                                    )}
                                  </div>
                                </div>
                                {isSelected && (
                                  <div className="pl-8 flex items-center gap-3 mt-2 border-t border-white/5 pt-3">
                                    <span className="t-body uppercase tracking-widest text-white/40">{sb.deliverablesScreen?.priorityLabel || 'Priority:'}</span>
                                    <div className="relative">
                                      <select value={priorities[d.id] || 'Standard'} onChange={e => setPriorities(p => ({ ...p, [d.id]: e.target.value }))} className="appearance-none bg-white/5 border border-white/10 rounded px-2 py-1 pr-7 t-body text-white outline-none">
                                        <option value="Standard" style={{ backgroundColor: palette.bgDeep }}>{sb.deliverablesScreen?.priorityStandardLabel || 'Standard'}</option>
                                        <option value="High" style={{ backgroundColor: palette.bgDeep }}>{sb.deliverablesScreen?.priorityHighLabel || 'High'}</option>
                                        <option value="Critical" style={{ backgroundColor: palette.bgDeep }}>{sb.deliverablesScreen?.priorityCriticalLabel || 'Critical'}</option>
                                      </select>
                                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/80" />
                                    </div>
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                      </div>
                    )
                  })}
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
          </div>
          {/* Scroll Indicator */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center justify-center opacity-80 animate-bounce">
            <div className="w-10 h-10 rounded-full border border-white/20 bg-[#0A0A10]/80 backdrop-blur-md flex items-center justify-center shadow-lg">
              <ChevronDown className="w-5 h-5 text-white/80" />
            </div>
          </div>
        </div>
        <div className="pt-8 border-t border-white/10 mt-auto flex gap-6 items-center">
          <PremiumButton disabled={selectedDeliverables.length === 0} onClick={() => setStep(N_QUIZ + 3)}>{finalSettings.assessmentPage?.nextProjectContextBtn || 'Next: Project Context'}</PremiumButton>
          <button onClick={() => setStep(N_QUIZ + 1)} className="text-white/40 hover:text-white t-body transition-colors font-secondary">Back</button>
        </div>
      </FadeUp>
    </div>,

    // N+4: Context
    <div key="ctxSel" className="flex flex-col max-md:justify-start md:justify-center h-full w-full text-left mx-auto md:mx-0">
      <FadeUp>
        <div className="t-body font-medium text-white/50 uppercase tracking-widest mb-6 font-primary">{finalSettings.assessmentPage?.execPhaseLabel || 'Phase 4 / Execution'}</div>
        <h2 className="t-display font-light mb-10 font-primary leading-tight">{finalSettings.assessmentPage?.projectContextTitle || 'Project Context.'}</h2>
        <div className="space-y-6 w-full mb-12 max-w-3xl">
          <div className="w-full">
            <label className="block t-body font-medium text-white/50 uppercase tracking-widest mb-3 font-primary">{finalSettings.assessmentPage?.commencementLabel || 'what is your expected commencement date?'}</label>
            <select value={context.commencement} onChange={e => setContext({ ...context, commencement: e.target.value })} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-5 py-4 t-body font-light text-white focus:outline-none appearance-none font-secondary" style={{ '--tw-ring-color': palette.blue }}>
              <option value="Immediately" style={{ backgroundColor: palette.bgDeep }}>{sb.contextScreen?.commencementOption1 || 'Immediately'}</option>
              <option value="In 1-2 Months" style={{ backgroundColor: palette.bgDeep }}>{sb.contextScreen?.commencementOption2 || 'In 1-2 Months'}</option>
              <option value="In 3-6 Months" style={{ backgroundColor: palette.bgDeep }}>{sb.contextScreen?.commencementOption3 || 'In 3-6 Months'}</option>
              <option value="Still Exploring" style={{ backgroundColor: palette.bgDeep }}>{sb.contextScreen?.commencementOption4 || 'Still Exploring'}</option>
            </select>
          </div>
        </div>
        <div className="flex gap-6 items-center">
          <PremiumButton disabled={!context.commencement} onClick={() => setStep(N_QUIZ + 4)}>{finalSettings.assessmentPage?.finalizeBlueprintBtn || 'Finalize Blueprint'}</PremiumButton>
          <button onClick={() => setStep(N_QUIZ + 2)} className="text-white/40 hover:text-white t-body transition-colors font-secondary">Back</button>
        </div>
      </FadeUp>
    </div>,

    // N+5: Lead Capture
    <div key="leadCap" className="flex flex-col max-md:justify-start md:justify-center h-full w-full text-left mx-auto md:mx-0">
      <FadeUp>
        <div className="t-body font-medium uppercase tracking-widest mb-6 font-primary" style={{ color: palette.blue }}>{finalSettings.assessmentPage?.finalStepLabel || 'Final Step'}</div>
        <h2 className="t-display font-light mb-6 font-primary leading-tight">{finalSettings.assessmentPage?.leadTitle || 'Where should we send your Scope Snapshot?'}</h2>
        <p className="t-body text-white/50 mb-10 max-w-3xl">{finalSettings.assessmentPage?.leadText || 'Enter your details below to instantly generate your strategy report and brief our consulting team.'}</p>
        <form onSubmit={submitLead} noValidate className="space-y-4 w-full font-secondary max-w-3xl">
          <div>
            <input
              required
              type="text"
              name="name"
              autoComplete="name"
              aria-invalid={Boolean(leadFormErrors.name)}
              placeholder={finalSettings.forms?.namePlaceholder || "Full Name"}
              value={leadForm.name}
              onChange={e => handleLeadFormChange('name', e.target.value)}
              className={`w-full bg-white/[0.02] border rounded-[12px] px-5 py-4 t-body font-light font-secondary text-white focus:outline-none transition-colors ${leadFormErrors.name ? 'border-red-400/70 focus:border-red-300' : 'border-white/10 focus:border-white/30'}`}
              style={{ '--tw-ring-color': palette.blue }}
            />
            {leadFormErrors.name && <p className="t-body mt-2 text-red-300">{leadFormErrors.name}</p>}
          </div>
          <div>
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              aria-invalid={Boolean(leadFormErrors.email)}
              placeholder={finalSettings.forms?.emailPlaceholder || "Work Email"}
              value={leadForm.email}
              onChange={e => handleLeadFormChange('email', e.target.value)}
              className={`w-full bg-white/[0.02] border rounded-[12px] px-5 py-4 t-body font-light font-secondary text-white focus:outline-none transition-colors ${leadFormErrors.email ? 'border-red-400/70 focus:border-red-300' : 'border-white/10 focus:border-white/30'}`}
              style={{ '--tw-ring-color': palette.blue }}
            />
            {leadFormErrors.email && <p className="t-body mt-2 text-red-300">{leadFormErrors.email}</p>}
          </div>
          <div>
            <input
              required
              type="text"
              name="phone"
              autoComplete="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              aria-invalid={Boolean(leadFormErrors.phone)}
              placeholder={finalSettings.forms?.phonePlaceholder || "Phone Number"}
              value={leadForm.phone}
              onBeforeInput={e => {
                if (e.data && /\D/.test(e.data)) e.preventDefault();
              }}
              onKeyDown={handlePhoneKeyDown}
              onPaste={handlePhonePaste}
              onDrop={e => e.preventDefault()}
              onChange={e => handleLeadFormChange('phone', e.target.value)}
              className={`w-full bg-white/[0.02] border rounded-[12px] px-5 py-4 t-body font-light font-secondary text-white focus:outline-none transition-colors ${leadFormErrors.phone ? 'border-red-400/70 focus:border-red-300' : 'border-white/10 focus:border-white/30'}`}
              style={{ '--tw-ring-color': palette.blue }}
            />
            {leadFormErrors.phone && <p className="t-body mt-2 text-red-300">{leadFormErrors.phone}</p>}
          </div>

          {/* Honeypot field for bot protection */}
          <input
            type="text"
            name="hp_company_website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            style={{ display: 'none', position: 'absolute', left: '-9999px' }}
          />

          <TurnstileWidget
            onVerify={setTurnstileToken}
            onExpire={() => setTurnstileToken('')}
          />

          <div className="pt-4 flex gap-4 items-center">
            <PremiumButton type="submit" disabled={isSubmitting} className="w-full sm:w-auto px-10">
              {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {finalSettings.assessmentPage?.processingText || 'Processing...'}</> : (finalSettings.assessmentPage?.generateReportBtn || 'Generate Report & Send Brief')}
            </PremiumButton>
            <button type="button" onClick={() => setStep(N_QUIZ + 3)} disabled={isSubmitting} className="text-white/40 hover:text-white t-body transition-colors disabled:opacity-50">Back</button>
          </div>
        </form>
      </FadeUp>
    </div>,

    // N+6: The Scope Snapshot Report
    <div key="snap" className="flex flex-col max-md:justify-start md:justify-center h-full w-full py-12 print:py-0 print:block print:h-auto print-snapshot">
      <FadeUp className="relative p-[1px] rounded-[24px] bg-gradient-to-b from-white/20 to-white/5 w-full print:p-0 print:!bg-white print:rounded-none">
        <div className="rounded-[23px] p-8 md:p-14 relative overflow-hidden text-left shadow-[0_50px_100px_rgba(0,0,0,0.8)] print:p-0 print:shadow-none print:rounded-none print:overflow-visible print-blueprint-container print:!bg-white print:!text-[#010d54]" style={{ backgroundColor: '#010d54' }}>
          <div className="flex flex-col md:flex-row justify-between items-start border-b border-white/10 pb-8 mb-10 relative z-10 gap-6 w-full print:break-inside-avoid">
            <div>
              <div className="t-body font-medium text-white/50 uppercase tracking-widest mb-3 flex items-center gap-2 font-primary" style={{ color: palette.primary }}><FileText className="w-4 h-4" /> {finalSettings.assessmentPage?.scopeSnapshotLabel || 'Official Scope Snapshot'}</div>
              <h2 className="t-display font-light text-white mb-2 font-primary leading-tight">{leadForm.company || 'Your Brand'}</h2>
              <p className="t-body text-white/50">Prepared for {leadForm.name || 'Client'}</p>
            </div>
            <div className="md:text-right">
              <div className="t-body text-white/30 uppercase tracking-widest mb-1 font-primary">Date Generated</div>
              <div className="t-body font-medium text-white/70 font-secondary">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-16 relative z-10 w-full print:block">
            <div className="space-y-10 w-full md:w-1/2 print:w-full print:mb-8">
              <div className="bg-white/[0.02] border border-white/5 rounded-[16px] p-8 mb-8 relative overflow-hidden w-full print:break-inside-avoid print:overflow-visible">
                <h4 className="t-body uppercase tracking-widest text-white/40 mb-8 font-primary print:break-after-avoid">{sb.scopeSnapshotScreen?.brandAlignmentProfileHeading || 'Brand Alignment Profile'}</h4>
                <BrandHealthRadar clusters={clusters} />
              </div>

              <div className="w-full print:break-inside-avoid print:mb-8">
                <h4 className="t-body uppercase tracking-widest text-white/40 mb-4 border-b border-white/5 pb-2 font-primary print:!text-[#6865fa] print:!border-[#d4cefc] print:break-after-avoid">{sb.scopeSnapshotScreen?.recommendedEcosystemsHeading || 'Recommended Ecosystems'}</h4>
                <div className="flex flex-wrap gap-2 w-full">
                  {selectedRoutes.map(r => <span key={r} className="ecosystem-pill px-3 py-1.5 bg-white/5 text-white/70 t-body border border-white/10 rounded-full flex items-center gap-2 font-secondary print:!bg-[#d4cefc] print:!text-[#010d54] print:!border-[#6865fa]">{ROUTES_INFO[r]?.icon} {ROUTES_INFO[r]?.title}</span>)}
                </div>
              </div>

              <div className="w-full print:break-inside-avoid print:mb-8">
                <h4 className="t-body uppercase tracking-widest text-white/40 mb-4 border-b border-white/5 pb-2 font-primary print:!text-[#6865fa] print:!border-[#d4cefc] print:break-after-avoid">{sb.scopeSnapshotScreen?.executionContextHeading || 'Execution Context'}</h4>
                <div className="t-body text-white/70 font-light space-y-3 bg-white/[0.02] p-6 rounded-[12px] border border-white/5 font-secondary w-full print:!bg-[#f4f3ff] print:!border-[#d4cefc] print:!text-[#010d54]">
                  <p className="flex justify-between border-b border-white/5 pb-2 print:!border-[#d4cefc]"><span className="text-white/40 print:!text-[#6865fa]">{sb.scopeSnapshotScreen?.brandStageLabel || 'Brand Stage'}</span> <span className="text-right">{answers.q1_stage ? answers.q1_stage.label : (sb.scopeSnapshotScreen?.notSelectedFallback || 'Not Selected')}</span></p>
                  <p className="flex justify-between border-b border-white/5 pb-2 print:!border-[#d4cefc]"><span className="text-white/40 print:!text-[#6865fa]">{sb.scopeSnapshotScreen?.commencementDateLabel || 'Expected Commencement Date'}</span> <span className="text-right">{context.duration}</span></p>
                  <p className="flex justify-between"><span className="text-white/40 text-left print:!text-[#6865fa]">{sb.scopeSnapshotScreen?.suggestedStartingPointLabel || 'Suggested Starting Point'}</span> <span className="starting-point text-right text-[#6865FA] print:!text-[#010d54]">{computeSuggestedStartingPoint(selectedDeliverables, priorities)}</span></p>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 relative print:w-full print:mt-8 print:block">
              <h4 className="t-body uppercase tracking-widest text-white/40 mb-4 border-b border-white/5 pb-2 font-primary print:!text-[#6865fa] print:!border-[#d4cefc] print:break-after-avoid">{sb.scopeSnapshotScreen?.selectedDeliverablesBlueprintHeading || 'Selected Deliverables Blueprint'}</h4>
              <div className="relative w-full">
                <ul className="space-y-3 w-full max-h-[350px] md:max-h-[450px] overflow-y-auto custom-scrollbar pr-3 pb-8 print:max-h-none print:overflow-visible print:pr-0 print:pb-0">
                  {selectedDeliverables.map(id => DELIVERABLES_BY_ID.get(id)).filter(Boolean).map(d => (
                    <li key={d.id} className="deliverable-item flex items-start gap-3 bg-white/[0.02] p-4 rounded-[12px] border border-white/5 w-full print:break-inside-avoid print:!bg-[#f4f3ff] print:!border-[#d4cefc] print:block">
                      <div className="flex items-start gap-3 w-full">
                        <div className="p-1.5 rounded-md shrink-0 mt-0.5 print:!bg-[#010d54]" style={{ backgroundColor: hexToRgba(palette.blue, 0.2) }}><CheckSquare className="w-4 h-4 print:!stroke-white print:!text-white" style={{ color: palette.blue }} /></div>
                        <div className="w-full">
                          <div className="t-body font-medium text-white font-secondary flex items-center justify-between print:!text-[#010d54]">
                            <span>{d.name} {warnings.includes(d.id) && <AlertCircle className="w-3 h-3 inline text-yellow-400 ml-1" />}</span>
                            <span className="t-body uppercase tracking-widest text-white/40 print:!text-[#6865fa]">{priorities[d.id] || 'Standard'}</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                {/* Scroll Indicator Gradient (Hidden on Print) */}
                {selectedDeliverables.length > 3 && (
                  <div 
                    className="absolute bottom-0 left-0 right-3 h-32 pointer-events-none flex items-end justify-center pb-8 print:hidden z-20" 
                    style={{ background: `linear-gradient(to top, ${palette.bgDeep} 15%, transparent)` }}
                  >
                    <div className="bg-white/10 p-2 rounded-full backdrop-blur-sm animate-bounce shadow-[0_0_15px_rgba(255,255,255,0.1)] border border-white/20 flex flex-col items-center justify-center">
                      <ChevronDown className="w-5 h-5 text-white" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 w-full print:!border-[#d4cefc] print:break-inside-avoid print:mt-8">
            <p className="t-body print-footer-note text-white/40 max-w-md print:!">{sb.scopeSnapshotScreen?.confirmationText || 'This snapshot has been securely routed to our partners. We will review your requirements and reach out within 24 hours to schedule a discovery alignment.'}</p>
            <div className="flex gap-4 w-full sm:w-auto print:hidden">
              <PremiumButton onClick={() => window.print()} variant="secondary" className="w-full sm:w-auto px-6 py-3"><Printer className="w-4 h-4 mr-2" /> {sb.scopeSnapshotScreen?.printBtn || 'Print'}</PremiumButton>
              <PremiumButton onClick={() => navigate('home')} className="w-full sm:w-auto px-6 py-3">{sb.scopeSnapshotScreen?.returnToWebsiteBtn || 'Return to Website'}</PremiumButton>
            </div>
          </div>
        </div>
      </FadeUp>
    </div>
  ];

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-28 pb-0 relative w-full print:overflow-visible print:pt-0 print:pb-0 print:!bg-white print:!text-[#010d54] print:!bg-none bg-[#010d54]">
      {step === 0 && (
        /* Brand mark: fills the empty right-hand space on the opening screen, equidistant top/bottom of the full viewport */
        <motion.div className="hidden lg:block absolute right-[7%] top-1/2 -translate-y-1/2 z-[1] pointer-events-none">
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}>
            <motion.div animate={{ y: [0, -18, 0], rotate: [-1.5, 1.5, -1.5] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} className="relative">
              <div className="absolute inset-0 blur-[110px] opacity-40 rounded-full" style={{ background: `radial-gradient(circle, ${palette.primary}, transparent 70%)` }} />
              <img src="/combination-white.png" alt="" className="relative w-[320px] xl:w-[380px] 2xl:w-[440px] h-auto drop-shadow-2xl" />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
      {readMorePopup && (
        <div className="fixed inset-0 z-[200000] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-sm text-left">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0C185C] border border-white/10 p-8 rounded-[24px] max-w-lg w-full shadow-2xl relative">
            <button onClick={() => setReadMorePopup(null)} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <div className={`w-12 h-12 rounded-[12px] flex items-center justify-center mb-6 shadow-sm`} style={{ backgroundColor: palette[readMorePopup.type] || palette.primary, color: palette.bgDeep }}>{readMorePopup.icon}</div>
            <h3 className="t-display font-light mb-4 text-white">{readMorePopup.title}</h3>
            <div className="mt-6 t-body text-white/60 font-secondary font-light leading-relaxed flex flex-col gap-4 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
              {(readMorePopup.expandedDesc || readMorePopup.desc).split('\n').map((paragraph, idx) => (
                paragraph.trim() ? <p key={idx}>{paragraph}</p> : null
              ))}
            </div>
            <div className="mt-8">
              <PremiumButton onClick={() => setReadMorePopup(null)} className="w-full">Close</PremiumButton>
            </div>
          </motion.div>
        </div>
      )}

      {dependencyModal && (
        <div className="fixed inset-0 z-[200000] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-sm text-left">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0C185C] border border-white/10 p-8 rounded-[24px] max-w-lg w-full shadow-2xl">
            {dependencyModal.type === 'add' ? (
              <>
                <h3 className="t-display font-light mb-4 text-white">Missing Prerequisites</h3>
                <p className="t-body text-white/60 mb-6">This deliverable requires {dependencyModal.related.length} other foundation(s) to be executed properly:</p>
                <ul className="mb-8 space-y-2 max-h-40 overflow-y-auto custom-scrollbar font-secondary border border-white/5 bg-white/[0.02] p-4 rounded-lg">
                  {dependencyModal.related.map(id => {
                    const name = delivIdToName[normalizeDeliverableId(id)] || 'Required foundation';
                    return <li key={id} className="t-body text-white/80 flex items-center gap-2"><ArrowRight className="w-3 h-3 text-[#6865FA] shrink-0" /> {name}</li>;
                  })}
                </ul>
                <div className="flex flex-col gap-3 font-secondary">
                  <button onClick={() => {
                    setSelectedDeliverables(prev => [...new Set([...prev, dependencyModal.deliverable, ...dependencyModal.related])]);
                    setDependencyModal(null);
                  }} className="bg-[#6865FA] text-white py-3 rounded-[8px] font-medium t-body hover:brightness-110">{sb.dependencyModals?.addPrerequisitesBtn || 'Add all required prerequisites'}</button>
                  <button onClick={() => {
                    setSelectedDeliverables(prev => [...prev, dependencyModal.deliverable]);
                    setWarnings(prev => [...prev, dependencyModal.deliverable]);
                    setDependencyModal(null);
                  }} className="bg-white/5 border border-white/10 text-white py-3 rounded-[8px] font-medium t-body hover:bg-white/10">{sb.dependencyModals?.keepWithWarningBtn || 'Keep this deliverable with a warning'}</button>
                  <button onClick={() => setDependencyModal(null)} className="text-white/50 py-2 t-body hover:text-white">{sb.dependencyModals?.cancelBtn || 'Cancel'}</button>
                </div>
              </>
            ) : (
              <>
                <h3 className="t-display font-light mb-4 text-white">{sb.dependencyModals?.breakingDependenciesHeading || 'Warning: Breaking Dependencies'}</h3>
                <p className="t-body text-white/60 mb-6">{(sb.dependencyModals?.breakingDependenciesBodyTemplate || 'Removing this will also break the foundation for {count} dependent deliverable(s):').replace('{count}', dependencyModal.related.length)}</p>
                <ul className="mb-8 space-y-2 max-h-40 overflow-y-auto custom-scrollbar font-secondary border border-white/5 bg-white/[0.02] p-4 rounded-lg">
                  {dependencyModal.related.map(id => {
                    const name = delivIdToName[normalizeDeliverableId(id)] || 'Required foundation';
                    return <li key={id} className="t-body text-white/80 flex items-center gap-2"><X className="w-3 h-3 text-red-400 shrink-0" /> {name}</li>;
                  })}
                </ul>
                <div className="flex flex-col gap-3 font-secondary">
                  <button onClick={() => {
                    setSelectedDeliverables(prev => prev.filter(x => x !== dependencyModal.deliverable && !dependencyModal.related.includes(x)));
                    setWarnings(prev => prev.filter(x => x !== dependencyModal.deliverable && !dependencyModal.related.includes(x)));
                    setDependencyModal(null);
                  }} className="bg-red-500/20 border border-red-500/30 text-red-400 py-3 rounded-[8px] font-medium t-body hover:bg-red-500/30">{sb.dependencyModals?.removeAllDependentsBtn || 'Remove this and all dependents'}</button>
                  <button onClick={() => setDependencyModal(null)} className="text-white/50 py-2 t-body hover:text-white">{sb.dependencyModals?.cancelKeepInScopeBtn || 'Cancel (Keep in scope)'}</button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}

      {(step === 0 || step === (N_QUIZ + 5)) && (
        <div className="fixed top-[104px] md:top-[120px] left-[3%] z-50 flex items-center gap-3 print:hidden">
          <button onClick={() => navigate('home')} className="flex items-center gap-2.5 t-body uppercase tracking-[0.25em] font-secondary transition-colors hover:opacity-70 px-4 py-2 xl:py-1.5 rounded-full border text-white/60 hover:text-white border-white/20 bg-white/5 backdrop-blur-md">
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
        </div>
      )}

      {step > 0 && step < (N_QUIZ + 5) && (
        <div className="fixed top-[104px] md:top-[120px] left-0 w-full z-30 print:hidden flex items-center bg-black/40 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-4 xl:py-2.5 shadow-lg shadow-black/20">
          <button
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-2.5 t-body uppercase tracking-[0.25em] font-secondary transition-colors hover:opacity-70 px-4 py-2 xl:py-1.5 rounded-full border text-white/60 hover:text-white border-white/20 bg-white/5 backdrop-blur-md shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          <div className="flex-1 ml-6 md:ml-10 flex flex-col gap-2 xl:gap-1.5 relative max-w-4xl">
            <div className="flex justify-between items-end px-1">
              <span className="text-[13px] uppercase tracking-[0.2em] font-bold font-secondary text-white/90 drop-shadow-md">
                {step <= N_QUIZ
                  ? (sb.phaseProgressLabels?.phase1Label || 'Phase 1 // Brand Audit')
                  : step <= N_QUIZ + 1
                  ? (sb.phaseProgressLabels?.phase2Label || 'Phase 2 // Scope Architecture')
                  : step <= N_QUIZ + 3
                  ? (sb.phaseProgressLabels?.phase3Label || 'Phase 3 // Details & Context')
                  : (sb.phaseProgressLabels?.finalVerificationLabel || 'Final Verification')}
              </span>
              <span className="text-[13px] font-bold text-white/50 font-secondary tracking-wider">
                {Math.round((step / (N_QUIZ + 4)) * 100)}%
              </span>
            </div>
            
            <div className="relative w-full h-[6px] bg-[#0A103D] rounded-full overflow-visible border border-white/5 shadow-inner">
               {/* Background Track Markers */}
               <div className="absolute inset-0 flex justify-between items-center px-1 opacity-20">
                 <div className="w-1 h-1 rounded-full bg-white" />
                 <div className="w-1 h-1 rounded-full bg-white" />
                 <div className="w-1 h-1 rounded-full bg-white" />
                 <div className="w-1 h-1 rounded-full bg-white" />
               </div>

               {/* Filled track with sweeping light */}
               <motion.div 
                 className="absolute top-0 left-0 h-full rounded-full overflow-hidden" 
                 style={{ 
                   background: `linear-gradient(90deg, ${hexToRgba(palette.blue, 0.8)}, ${palette.primary})`,
                   boxShadow: `0 0 15px ${hexToRgba(palette.primary, 0.5)}`
                 }} 
                 initial={{ width: 0 }} 
                 animate={{ width: `${(step / (N_QUIZ + 5)) * 100}%` }} 
                 transition={{ duration: 0.8, type: "spring", bounce: 0.2 }} 
               >
                 <motion.div
                   className="absolute top-0 bottom-0 w-32 bg-gradient-to-r from-transparent via-white to-transparent opacity-60"
                   animate={{ left: ['-100%', '200%'] }}
                   transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                 />
               </motion.div>
               
               {/* Leading edge beacon */}
               <motion.div 
                 className="absolute top-1/2 -translate-y-1/2 w-[14px] h-[14px] rounded-full bg-white z-10 flex items-center justify-center cursor-default"
                 style={{ boxShadow: `0 0 20px ${palette.primary}, 0 0 10px white` }}
                 initial={{ left: 0 }}
                 animate={{ left: `calc(${(step / (N_QUIZ + 5)) * 100}% - 7px)` }}
                 transition={{ duration: 0.8, type: "spring", bounce: 0.2 }}
               >
                 <div className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ backgroundColor: palette.primary }} />
                 <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: palette.primary }} />
               </motion.div>
            </div>
          </div>
        </div>
      )}
      <div className={`w-full px-[3%] flex flex-col md:flex-row justify-between relative gap-8 print:flex-col print:gap-12 ${step === 0 ? 'max-md:pt-[145px] md:pt-[100px] xl:pt-[80px]' : step < (N_QUIZ + 5) ? 'max-md:pt-[100px] md:pt-[60px] xl:pt-[40px]' : ''}`}>
        <div className="flex-1 flex max-md:items-start md:items-center justify-start max-md:pt-0 md:pt-4 xl:pt-0 pb-32 md:pb-12 min-h-[70vh] md:min-h-[80vh] w-full print:min-h-0 print:pt-0 print:pb-0">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }} className="w-full h-full flex flex-col max-md:justify-start md:justify-center">
              {stepsArray[step]}
            </motion.div>
          </AnimatePresence>
        </div>
        {step > 0 && step < (N_QUIZ + 5) && (
          <div className="hidden md:block w-[400px] lg:w-[550px] xl:w-[30%] shrink-0 sticky top-[180px] self-start h-[calc(100vh-200px)] pb-8 z-10 print:block print:w-full print:max-w-full print:static print:h-auto">
            <LiveScopePreview />
          </div>
        )}
      </div>
      {step > 0 && step < (N_QUIZ + 5) && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 w-full">
          <button onClick={() => setIsMobilePreviewOpen(!isMobilePreviewOpen)} className="w-full border-t border-white/10 p-4 flex items-center justify-between t-body font-medium backdrop-blur-xl font-secondary" style={{ backgroundColor: palette.panel }}>
            <span className="flex items-center gap-2"><FileText className="w-4 h-4" style={{ color: palette.primary }} /> View Live Scope {selectedDeliverables.length > 0 && `(${selectedDeliverables.length})`}</span>
            {isMobilePreviewOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <AnimatePresence>
            {isMobilePreviewOpen && (
              <motion.div initial={{ height: 0 }} animate={{ height: '60vh' }} exit={{ height: 0 }} className="overflow-hidden border-t border-white/5 w-full" style={{ backgroundColor: palette.panel }}>
                <div className="p-6 h-full overflow-y-auto pb-20 w-full"><LiveScopePreview /></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

const MenuHoverCard = ({ children, color, onClick }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <motion.div
      onClick={onClick}
      onMouseMove={handleMouseMove}
      initial="initial"
      whileHover="hover"
      className="group relative cursor-pointer p-6 rounded-[16px] transition-all duration-500 h-full flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.45)] w-full"
      style={{
        background: `linear-gradient(135deg, ${hexToRgba(palette.secondary, 0.08)} 0%, ${hexToRgba(palette.secondary, 0.02)} 100%)`,
        border: `1px solid ${hexToRgba(palette.secondary, 0.15)}`,
        borderBottom: `2px solid ${color}`,
        backdropFilter: 'blur(24px) saturate(150%)',
        WebkitBackdropFilter: 'blur(24px) saturate(150%)'
      }}
    >
      <motion.div variants={{ initial: { opacity: 0 }, hover: { opacity: 0.95 } }} transition={{ duration: 0.4 }} className="absolute inset-0 rounded-[16px] z-0 pointer-events-none" style={{ backgroundColor: palette.primary }} />
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[16px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-0 w-full"
        style={{ background: useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, ${hexToRgba(palette.secondary, 0.2)}, transparent 80%)` }}
      />
      <motion.div
        variants={{ initial: { scale: 0.8, opacity: 0, rotate: 0 }, hover: { scale: 1.8, opacity: 0.1, rotate: 90 } }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -right-12 -bottom-12 w-48 h-48 blur-[40px] rounded-[100%] pointer-events-none z-0"
        style={{ backgroundColor: color }}
      />
      <div className="relative z-10 flex flex-col h-full w-full">{children}</div>
    </motion.div>
  );
};

const NavLink = ({ children, onClick, active, onMouseEnter, onMouseLeave, href }) => {
  return (
    <a
      href={href || '#'}
      onClick={(e) => { e.preventDefault(); onClick && onClick(); }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`relative px-3 xl:px-5 py-2.5 cursor-pointer transition-colors capitalize rounded-full overflow-hidden font-secondary ${active ? 'text-white' : 'text-white/50 hover:text-white'}`}
    >
      {active && <motion.div layoutId="nav-indicator" className="absolute inset-0 rounded-full bg-white/[0.08] border border-white/10 z-0" />}
      <span className="relative z-10">{children}</span>
    </a>
  );
};

const Header = ({ navigate, current }) => {
  const { SITE_SETTINGS, ROUTES_INFO, CASE_STUDIES } = useContext(GlobalContext);
  const finalSettings = SITE_SETTINGS || {};
  const [scrolled, setScrolled] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobile, setExpandedMobile] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      setScrolled(prev => (prev === isScrolled ? prev : isScrolled));
      
      const isPastHero = window.scrollY > (window.innerHeight * 0.85);
      setScrolledPastHero(prev => (prev === isPastHero ? prev : isPastHero));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (activeMenu) {
      document.documentElement.classList.add('mega-menu-open');
    } else {
      document.documentElement.classList.remove('mega-menu-open');
    }

    return () => {
      document.documentElement.classList.remove('mega-menu-open');
    };
  }, [activeMenu]);

  // Close mobile menu whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [current]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  const handleMouseEnter = (menu) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(menu);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 260);
  };

  const ServicesMegaMenu = () => (
    <div className="flex gap-12 text-left w-full">
      <div className="w-1/3 pr-12 border-r border-white/5 flex flex-col items-start">
        <div className="w-12 h-12 rounded-[12px] flex items-center justify-center mb-6 border" style={{ backgroundColor: palette.primary, borderColor: hexToRgba(palette.primary, 0.2), color: palette.bgDeep }}><Layers className="w-6 h-6" /></div>
        <h3 className="t-display font-light mb-4 text-white">Consulting Ecosystems</h3>
        <p className="t-body text-white/50 mb-8">We deliver across three distinct pillars depending on your growth stage and communication gaps.</p>
        <button onClick={() => { navigate('services'); setActiveMenu(null); }} className="t-body text-white/70 hover:text-white flex items-center gap-2 group mt-auto font-medium font-secondary">View All Services <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></button>
      </div>
      <div className="w-2/3 grid grid-cols-3 gap-6">
        {Object.values(ROUTES_INFO).map(route => {
          const rColor = palette[route.type] || palette.primary;
          return (
            <MenuHoverCard key={route.id} color={rColor} onClick={() => { navigate(`service-detail/${route.id.toLowerCase()}`); setActiveMenu(null); }}>
              <motion.div variants={{ initial: { y: 0, scale: 1 }, hover: { y: -4, scale: 1.05 } }} transition={{ type: "spring", stiffness: 400, damping: 15 }} className="w-12 h-12 rounded-[12px] border border-white/10 flex items-center justify-center mb-5 shadow-inner" style={{ backgroundColor: rColor, color: palette.bgDeep, border: 'none' }}>{route.icon}</motion.div>
              <h4 className="t-body font-primary font-medium text-white mb-2">{route.title}</h4>
              <p className="t-body text-white/40">{route.desc}</p>
            </MenuHoverCard>
          )
        })}
      </div>
    </div>
  );

  const WorkMegaMenuCarousel = ({ items, onNavigate }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    return (
      <div className="relative w-full h-[340px] flex items-center justify-center perspective-[1000px] overflow-hidden rounded-[24px] border border-white/5 bg-white/[0.02]">
        {items.map((cs, i) => {
          const offset = i - currentIndex;
          const absOffset = Math.abs(offset);
          const isActive = offset === 0;
          
          const img = cs.bannerVideo || cs.fullStory?.heroVideo || cs.fullStory?.heroImg || cs.bannerImage || null;
          const thumbnailMediaProps = getCaseStudyThumbnailMediaProps(cs);
          
          return (
            <motion.div
              key={cs.id}
              className={`absolute top-1/2 left-[25%] rounded-2xl overflow-hidden shadow-2xl cursor-pointer group ${isActive ? 'shadow-black/60 border border-white/10' : 'shadow-black/20'}`}
              initial={false}
              animate={{
                x: `calc(-50% + ${offset * 240}px)`,
                y: '-50%',
                scale: isActive ? 1.05 : 1,
                rotateY: offset * -12,
                zIndex: 30 - absOffset,
                opacity: absOffset > 2 ? 0 : (isActive ? 1 : 0.7)
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{ width: '320px', height: '240px', transformOrigin: 'center center' }}
              onClick={(e) => {
                 if (!isActive) {
                   e.stopPropagation();
                   setCurrentIndex(i);
                 } else {
                   onNavigate(cs.id);
                 }
              }}
            >
              {img ? (
                <CaseStudyMedia 
                  src={img} 
                  className={thumbnailMediaProps.className} 
                  style={thumbnailMediaProps.style}
                  alt={cs.client} 
                />
              ) : (
                <div className="w-full h-full" style={{ backgroundColor: '#010d54' }} />
              )}
              
              {/* Default state — hidden on hover */}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent group-hover:opacity-0 transition-opacity duration-300 flex flex-col justify-end">
                 <h4 className="text-white font-medium t-body font-primary leading-tight">{cs.client}</h4>
              </div>
              
              {/* Hover panel — clipping wrapper ensures nothing exceeds the card */}
              <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none group-hover:pointer-events-auto">
                <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[0.16,1,0.3,1]">
                  <div className="bg-gradient-to-t from-black/90 via-black/70 to-transparent backdrop-blur-xl px-4 py-4 text-left">
                    <h3 className="font-primary text-white t-body font-semibold leading-snug mb-0.5 drop-shadow-md">{cs.client}</h3>
                    {(cs.preview || cs.challenge) && (
                      <p className="t-body text-white/60 mb-2 line-clamp-1">{cs.preview || cs.challenge}</p>
                    )}
                    {((cs.roles && cs.roles.length > 0) || (cs.tags && cs.tags.length > 0)) && (
                      <div className="flex flex-wrap gap-1.5 mb-2.5">
                        {((cs.roles && cs.roles.length > 0) ? cs.roles : cs.tags).slice(0,2).map(t => (
                          <span key={t} className="px-2 py-0.5 rounded-full border border-white/25 bg-white/10 text-white/75 t-label font-secondary tracking-wide uppercase backdrop-blur-sm">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="inline-block px-3 py-1 rounded-full bg-[#F5C518]/90 text-black t-label font-semibold font-secondary shadow-[0_4px_20px_rgba(245,197,24,0.3)]">
                      View Case Study
                    </span>
                  </div>
                </div>
              </div>
              
              {isActive && (
                 <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity z-20">
                   <ArrowUpRight size={14} />
                 </div>
              )}
            </motion.div>
          );
        })}
        
        {/* Controls */}
        <div className="absolute bottom-4 right-4 flex gap-2 z-50">
          <button 
            onClick={(e) => { e.stopPropagation(); setCurrentIndex(prev => Math.max(0, prev - 1)); }}
            className={`w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors ${currentIndex === 0 ? 'text-white/30 cursor-not-allowed' : 'text-white hover:bg-white/20'}`}
          >
            <ChevronLeft size={16} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setCurrentIndex(prev => Math.min(items.length - 1, prev + 1)); }}
            className={`w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors ${currentIndex === items.length - 1 ? 'text-white/30 cursor-not-allowed' : 'text-white hover:bg-white/20'}`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  };

  const WorkMegaMenu = () => (
    <div className="flex gap-12 text-left w-full">
      <div className="w-1/3 pr-12 border-r border-white/5 flex flex-col items-start">
        <div className="w-12 h-12 rounded-[12px] flex items-center justify-center mb-6 border" style={{ backgroundColor: palette.blue, borderColor: hexToRgba(palette.blue, 0.2), color: palette.bgDeep }}><Briefcase className="w-6 h-6" /></div>
        <h3 className="t-display font-light mb-4 text-white">Selected Work</h3>
        <p className="t-body text-white/60 mb-8 max-w-xl">Case studies and full visual archive proving our thinking across strategy, identity, and campaigns.</p>
        <button onClick={() => { navigate('work'); setActiveMenu(null); }} className="t-body text-white/70 hover:text-white flex items-center gap-2 group mt-auto font-medium font-secondary">View Full Archive <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></button>
      </div>
      <div className="w-2/3">
        <WorkMegaMenuCarousel 
          items={CASE_STUDIES.slice(0, 5)} 
          onNavigate={(id) => { navigate('work/' + id); setActiveMenu(null); }} 
        />
      </div>
    </div>
  );

  const AboutMegaMenu = () => (
    <div className="flex gap-12 text-left w-full">
      <div className="w-1/3 pr-12 border-r border-white/5 flex flex-col items-start">
        <div className="w-12 h-12 rounded-[12px] flex items-center justify-center mb-6 border" style={{ backgroundColor: palette.primary, borderColor: hexToRgba(palette.primary, 0.2), color: palette.bgDeep }}><Dna className="w-6 h-6" /></div>
        <h3 className="t-display font-light mb-4 text-white">Who We Are</h3>
        <p className="t-body text-white/50 mb-8">A Brand Communication Studio which co-creates brands backed by cutting-edge innovation; with a SciArt-Driven Approach.</p>
      </div>
      <div className="w-2/3 grid grid-cols-2 gap-6 w-full">
        <MenuHoverCard color={palette.primary} onClick={() => { navigate('about'); setActiveMenu(null); }}>
          <h4 className="t-body font-primary font-medium text-white mb-2">About PBH</h4>
          <p className="t-body text-white/40">Our Vision, Mission, and Core Values.</p>
        </MenuHoverCard>
        <MenuHoverCard color={palette.blue} onClick={() => { navigate('method'); setActiveMenu(null); }}>
          <h4 className="t-body font-primary font-medium text-white mb-2">The PBH Method</h4>
          <p className="t-body text-white/40">Our step-by-step strategic process.</p>
        </MenuHoverCard>
        <MenuHoverCard color={palette.accent} onClick={() => { navigate('story'); setActiveMenu(null); }}>
          <h4 className="t-body font-primary font-medium text-white mb-2">Our Story</h4>
          <p className="t-body text-white/40">How art and science collided.</p>
        </MenuHoverCard>
        <MenuHoverCard color={palette.purple} onClick={() => { navigate('team'); setActiveMenu(null); }}>
          <h4 className="t-body font-primary font-medium text-white mb-2">The Team</h4>
          <p className="t-body text-white/40">The innovators behind the curtain.</p>
        </MenuHoverCard>
      </div>
    </div>
  );

  return (
    <>
    <header
      onMouseEnter={() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      }}
      onMouseLeave={handleMouseLeave}
      className={`fixed top-0 left-0 right-0 z-[10000] isolate w-full max-w-full box-border transition-all duration-300 border-b ${scrolled || activeMenu
        ? 'py-3 xl:py-2 shadow-[0_24px_90px_rgba(0,0,0,0.85)] border-white/10'
        : 'py-6 xl:py-4 border-transparent bg-transparent'
        }`}
      style={{
        backgroundColor: scrolled || activeMenu ? 'color-mix(in srgb, var(--dynamic-bg, #010836) 98%, transparent)' : 'transparent',
        backdropFilter: scrolled || activeMenu ? 'blur(18px) saturate(140%)' : 'none',
        WebkitBackdropFilter: scrolled || activeMenu ? 'blur(18px) saturate(140%)' : 'none'
      }}
    >
      <div className="w-full max-w-full box-border px-4 sm:px-6 md:px-[3%] flex flex-wrap justify-between items-center relative z-[10001]">
        <div className="flex items-center gap-3 lg:gap-0 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(o => !o)}
            aria-label="Toggle navigation menu"
            className="lg:hidden flex flex-col justify-center items-center w-9 h-9 gap-1.5 shrink-0 rounded-[6px] border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] transition-colors"
          >
            <span className={`block w-5 h-0.5 bg-white transition-all duration-300 origin-center ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all duration-300 ${mobileMenuOpen ? 'opacity-0 scale-x-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all duration-300 origin-center ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
          
          <div className={`font-primary font-medium tracking-wide cursor-pointer flex items-center gap-3 hover:opacity-80 transition-all duration-300 text-white ${scrolled || activeMenu ? 't-body' : 't-body'}`} onClick={() => navigate('home')}>
            <img src="https://static.wixstatic.com/media/32f09f_d2e483f6417246ba946ed54bbb518bb8~mv2.png" alt="PurpleBlue House" className={`w-auto object-contain shrink-0 transition-all duration-300 ${scrolled || activeMenu ? 'h-6 xl:h-[22px]' : 'h-8 xl:h-[29px]'}`} />
            <span className="leading-tight whitespace-nowrap">PurpleBlue House</span>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 t-body font-medium tracking-wide bg-white/[0.04] border border-white/10 rounded-full px-3 xl:px-5 py-3 xl:py-2 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_50px_rgba(0,0,0,0.35)] font-secondary">
          <NavLink href="/work" onClick={() => { navigate('work'); setActiveMenu(null); }} onMouseEnter={() => handleMouseEnter('work')} active={current.startsWith('work') || activeMenu === 'work'}>{finalSettings.navigation?.navWork || 'Work'}</NavLink>
          <NavLink href="/services" onClick={() => { navigate('services'); setActiveMenu(null); }} onMouseEnter={() => handleMouseEnter('services')} active={current.startsWith('services') || activeMenu === 'services'}>{finalSettings.navigation?.navServices || 'Services'}</NavLink>
          <NavLink href="/about" onClick={() => { navigate('about'); setActiveMenu(null); }} onMouseEnter={() => handleMouseEnter('about')} active={['about', 'method', 'story', 'team'].includes(current) || activeMenu === 'about'}>{finalSettings.navigation?.navAbout || 'About Us'}</NavLink>
          <NavLink href="/journal" onClick={() => { navigate('journal'); setActiveMenu(null); }} onMouseEnter={() => setActiveMenu(null)} active={current.startsWith('journal') || current.startsWith('article')}>{finalSettings.navigation?.navJournal || 'Journal'}</NavLink>
          <NavLink href="/contact" onClick={() => { navigate('contact'); setActiveMenu(null); }} onMouseEnter={() => setActiveMenu(null)} active={current === 'contact'}>{finalSettings.navigation?.navContact || 'Contact Us'}</NavLink>
        </nav>

        <div className="hidden lg:flex items-center">
          <PremiumButton onClick={() => { navigate('build-my-brand-blueprint'); setActiveMenu(null); }} className="px-4 xl:px-6 py-2 xl:py-2.5 rounded-[9px] t-body shadow-lg text-sm xl:text-base whitespace-nowrap" style={{ backgroundColor: 'var(--dynamic-btn-bg, #6865fa)', boxShadow: 'none' }}>
            {BRAND_BLUEPRINT_CTA}
          </PremiumButton>
        </div>

        <div className={`lg:hidden flex items-center transition-all duration-300 ${current === 'home' && !scrolledPastHero ? 'opacity-0 pointer-events-none -translate-y-2' : 'opacity-100 translate-y-0'}`}>
          <button onClick={() => navigate('build-my-brand-blueprint')} className="text-[10px] sm:text-xs font-medium text-white px-3 py-1.5 rounded-[6px] tracking-wide shadow-md font-primary leading-tight whitespace-normal text-center max-w-[100px] sm:max-w-none" style={{ backgroundColor: 'var(--dynamic-btn-bg, #6865fa)' }}>
            Begin Brand<br className="sm:hidden" />Discovery
          </button>
        </div>
      </div>
    </header>

      {/* Mobile full-screen navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden fixed inset-0 top-0 z-[9999] flex flex-col pt-24 pb-12 px-6 overflow-y-auto"
            style={{
              backgroundColor: `${palette.bgDeep}F5`,
              backdropFilter: 'blur(24px) saturate(160%)',
              WebkitBackdropFilter: 'blur(24px) saturate(160%)'
            }}
          >
            <nav className="flex flex-col gap-1 font-secondary">
              {/* Work */}
              <motion.button initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 0 * 0.045, ease: [0.16, 1, 0.3, 1] }} onClick={() => { navigate('work'); setMobileMenuOpen(false); }} className={`w-full text-left t-display font-light py-4 border-b border-white/5 transition-colors text-white`}>
                {finalSettings.navigation?.navWork || 'Work'}
              </motion.button>

              {/* Services Accordion */}
              <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 1 * 0.045, ease: [0.16, 1, 0.3, 1] }} className="border-b border-white/5">
                <button onClick={() => setExpandedMobile(expandedMobile === 'services' ? null : 'services')} className="w-full text-left t-display font-light py-4 flex justify-between items-center transition-colors text-white">
                  {finalSettings.navigation?.navServices || 'Services'}
                  <ChevronDown className={`w-6 h-6 transition-transform duration-300 ${expandedMobile === 'services' ? 'rotate-180 text-white' : 'text-white/50'}`} />
                </button>
                <AnimatePresence>
                  {expandedMobile === 'services' && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="flex flex-col gap-4 pb-6 pl-4 border-l border-white/10 ml-2 mt-2">
                        {Object.values(ROUTES_INFO).map(route => (
                          <button key={route.id} onClick={() => { navigate(`service-detail/${route.id.toLowerCase()}`); setMobileMenuOpen(false); }} className={`text-left t-body transition-colors ${current === `service-detail/${route.id.toLowerCase()}` ? 'text-white' : 'text-white/50 hover:text-white'}`}>
                            {route.title}
                          </button>
                        ))}
                        <button onClick={() => { navigate('services'); setMobileMenuOpen(false); }} className={`text-left t-body transition-colors flex items-center gap-2 mt-2 ${current === 'services' ? 'text-white' : 'text-white/70 hover:text-white'}`}>
                          View All Services <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* About Us Accordion */}
              <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 2 * 0.045, ease: [0.16, 1, 0.3, 1] }} className="border-b border-white/5">
                <button onClick={() => setExpandedMobile(expandedMobile === 'about' ? null : 'about')} className="w-full text-left t-display font-light py-4 flex justify-between items-center transition-colors text-white">
                  {finalSettings.navigation?.navAbout || 'About Us'}
                  <ChevronDown className={`w-6 h-6 transition-transform duration-300 ${expandedMobile === 'about' ? 'rotate-180 text-white' : 'text-white/50'}`} />
                </button>
                <AnimatePresence>
                  {expandedMobile === 'about' && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="flex flex-col gap-4 pb-6 pl-4 border-l border-white/10 ml-2 mt-2">
                        <button onClick={() => { navigate('about'); setMobileMenuOpen(false); }} className={`text-left t-body transition-colors ${current === 'about' ? 'text-white' : 'text-white/50 hover:text-white'}`}>About PBH</button>
                        <button onClick={() => { navigate('method'); setMobileMenuOpen(false); }} className={`text-left t-body transition-colors ${current === 'method' ? 'text-white' : 'text-white/50 hover:text-white'}`}>The PBH Method</button>
                        <button onClick={() => { navigate('story'); setMobileMenuOpen(false); }} className={`text-left t-body transition-colors ${current === 'story' ? 'text-white' : 'text-white/50 hover:text-white'}`}>Our Story</button>
                        <button onClick={() => { navigate('team'); setMobileMenuOpen(false); }} className={`text-left t-body transition-colors ${current === 'team' ? 'text-white' : 'text-white/50 hover:text-white'}`}>The Team</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Journal */}
              <motion.button initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 3 * 0.045, ease: [0.16, 1, 0.3, 1] }} onClick={() => { navigate('journal'); setMobileMenuOpen(false); }} className={`w-full text-left t-display font-light py-4 border-b border-white/5 transition-colors text-white`}>
                {finalSettings.navigation?.navJournal || 'Journal'}
              </motion.button>

              {/* Contact Us */}
              <motion.button initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 4 * 0.045, ease: [0.16, 1, 0.3, 1] }} onClick={() => { navigate('contact'); setMobileMenuOpen(false); }} className={`w-full text-left t-display font-light py-4 border-b border-white/5 transition-colors text-white`}>
                {finalSettings.navigation?.navContact || 'Contact Us'}
              </motion.button>
            </nav>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.38 }}
              className="mt-10"
            >
              <button
                onClick={() => { navigate('build-my-brand-blueprint'); setMobileMenuOpen(false); }}
                className="w-full py-4 rounded-[12px] t-body font-semibold text-white font-primary uppercase tracking-widest whitespace-nowrap"
                style={{ backgroundColor: palette.primary }}
              >
                {BRAND_BLUEPRINT_CTA}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {activeMenu && (
          <motion.div
            key="mega-menu-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[88px] md:top-[96px] xl:top-[88px] left-[3%] right-[3%] z-[10000] pointer-events-auto"
            onMouseEnter={() => {
              if (timeoutRef.current) clearTimeout(timeoutRef.current);
            }}
            onMouseLeave={handleMouseLeave}
          >
            {/* Invisible hover bridge between nav and mega menu */}
            <div className="h-[28px] w-full" />

            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="origin-top w-full"
            >
              <div
                className="relative overflow-hidden rounded-[28px] border p-10 shadow-[0_80px_180px_rgba(0,0,0,0.95)] w-full"
                style={{
                  backgroundColor: `${palette.panel}FC`,
                  borderColor: 'rgba(255,255,255,0.16)',
                  backdropFilter: 'blur(28px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(28px) saturate(180%)'
                }}
              >
                {/* Solid base so content behind never bleeds through */}
                <div
                  className="absolute inset-0 pointer-events-none w-full"
                  style={{
                    background: `
                      linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02)),
                      ${palette.panel}
                    `
                  }}
                />

                {/* Glass highlight */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-80 pointer-events-none w-full" />

                {/* Inner glow */}
                <div
                  className="absolute -top-40 right-10 w-[420px] h-[420px] rounded-full blur-[120px] opacity-25 pointer-events-none"
                  style={{ backgroundColor: palette.primary }}
                />

                <div className="relative z-10 w-full">
                  {activeMenu === 'services' && <ServicesMegaMenu />}
                  {activeMenu === 'work' && <WorkMegaMenu />}
                  {activeMenu === 'about' && <AboutMegaMenu />}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const SelectedCollaboratorsSection = () => {
  const logos = [
    { name: "Hero Lectro",               src: "/clients/logos/hero_lectro/hero_lectro_transparent.png" },
    { name: "Firefox",                   src: "/clients/logos/firefox/1_firefox.png" },
    { name: "IIT Delhi",                 src: "/clients/logos/iit/iitd_raw_images_01.png", centerCrop: true },
    { name: "Arise Ventures",            src: "/clients/logos/arise_ventures/Asset 3@4x.png" },
    { name: "Navankur",                  src: "/clients/logos/navankur/5_navankur.png" },
    { name: "Earthy Souls",              src: "/clients/logos/earthy_souls/6_earthy.png" },
    { name: "EBT",                       src: "/clients/logos/ebt/7_ebt.png" },
    { name: "Snow Leopard Trust",        src: "/clients/logos/snow_leopard_trust/SLT-Logo-2016-300ppi-Transparent-BlackText-01.png", invert: true },
    { name: "Back To Roots",             src: "/clients/logos/back_to_roots/back_to_roots_logo.png" },
    { name: "Observer Research Found.",  src: "/clients/logos/orf/ORF_Logo_CMYK-2.png" },
    { name: "Param Innovation",          src: "/clients/logos/param/9_param.png" },
    { name: "Veauli",                    src: "/clients/logos/veauli_techniks/10_veauli.png" },
    { name: "IGF",                       src: "/clients/logos/igf/3_igf.png" },
  ];

  const renderLogo = (logo, idx) => (
    <div key={`${logo.name}-${idx}`} className="flex items-center justify-center shrink-0 mx-4 md:mx-5 group cursor-pointer">
      <div className={`flex items-center justify-center px-8 md:px-10 py-5 md:py-6 rounded-2xl border ${logo.noContainer ? 'border-transparent bg-transparent' : 'border-white/[0.07] bg-white/[0.03]'} transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] ${logo.noContainer ? '' : 'group-hover:border-white/[0.18] group-hover:bg-white/[0.07]'}`}>
        {logo.centerCrop ? (
          <img
            src={logo.src}
            alt={logo.name}
            loading="lazy"
            decoding="async"
            style={{ objectFit: 'cover', objectPosition: 'center center', ...(logo.invert ? { filter: 'brightness(0) invert(1)' } : {}) }}
            className={`h-28 md:h-40 w-[260px] md:w-[360px] transition-all duration-500 opacity-80 group-hover:opacity-100 ${logo.mixBlendScreen ? 'mix-blend-screen' : ''} ${logo.mixBlendMultiply ? 'mix-blend-multiply' : ''}`}
          />
        ) : (
          <img
            src={logo.src}
            alt={logo.name}
            loading="lazy"
            decoding="async"
            style={logo.invert ? { filter: 'brightness(0) invert(1)' } : {}}
            className={`h-28 md:h-40 max-w-[260px] md:max-w-[360px] w-auto object-contain transition-all duration-500 opacity-80 group-hover:opacity-100 ${logo.mixBlendScreen ? 'mix-blend-screen' : ''} ${logo.mixBlendMultiply ? 'mix-blend-multiply' : ''}`}
          />
        )}
      </div>
    </div>
  );

  return (
    <section className="py-28 md:py-40 w-full relative overflow-hidden" style={{ background: palette.bgDeep }}>
      {/* Top rule */}
      <div className="w-full h-px mb-20 md:mb-28" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08) 30%, rgba(255,255,255,0.08) 70%, transparent)' }} />

      <div className="w-full max-w-[90rem] mx-auto px-[5%] mb-16 md:mb-24 flex items-center gap-6">
        <h3 className="t-body uppercase tracking-[0.35em] font-primary text-white/25 font-medium shrink-0">
          Selected Collaborations
        </h3>
        <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, rgba(255,255,255,0.08), transparent)' }} />
      </div>

      <div className="relative w-full overflow-hidden z-10">
        <div className="absolute left-0 top-0 bottom-0 w-24 md:w-56 z-20 pointer-events-none"  />
        <div className="absolute right-0 top-0 bottom-0 w-24 md:w-56 z-20 pointer-events-none"  />

        <div className="flex w-max items-center animate-collab-marquee hover:[animation-play-state:paused]" style={{ willChange: 'transform' }}>
          {[...logos, ...logos].map(renderLogo)}
        </div>
      </div>

      {/* Bottom rule */}
      <div className="w-full h-px mt-20 md:mt-28" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08) 30%, rgba(255,255,255,0.08) 70%, transparent)' }} />
    </section>
  );
};

const SciArtAnimatedBalls = ({ isHome = false }) => {
  const sizeClass = isHome ? "w-24 h-24 md:w-32 md:h-32" : "w-32 h-32";
  const plusSize = isHome ? "w-6 h-6 md:w-8 md:h-8" : "w-8 h-8";
  
  return (
    <div className="flex gap-4 md:gap-8 items-center z-10 relative mt-4 md:mt-0">
      {/* SCI BALL */}
      <motion.div 
        animate={{ y: [-5, 5, -5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative"
      >
        <motion.div 
          animate={{ boxShadow: ['0 0 40px rgba(42,151,217,0.6)', '0 0 100px rgba(42,151,217,1)', '0 0 40px rgba(42,151,217,0.6)'] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className={`${sizeClass} rounded-full flex items-center justify-center backdrop-blur-md relative z-10`} 
          style={{ backgroundColor: isHome ? palette.bgDeep : 'rgba(0,0,0,0.2)', border: `1px solid rgba(255,255,255,0.1)` }}
        >
          <span className="t-body font-medium tracking-tight text-white/90">SCI</span>
        </motion.div>
      </motion.div>

      <motion.div 
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="flex items-center justify-center opacity-40"
      >
        <Plus className={plusSize} style={{ color: isHome ? palette.bgDeep : 'white' }} />
      </motion.div>

      {/* ART BALL */}
      <motion.div 
        animate={{ y: [5, -5, 5] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative"
      >
        <motion.div 
          animate={{ boxShadow: ['0 0 40px rgba(104,101,250,0.6)', '0 0 100px rgba(104,101,250,1)', '0 0 40px rgba(104,101,250,0.6)'] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className={`${sizeClass} rounded-full flex items-center justify-center backdrop-blur-md relative z-10`} 
          style={{ backgroundColor: isHome ? palette.bgDeep : 'rgba(0,0,0,0.2)', border: `1px solid rgba(255,255,255,0.1)` }}
        >
          <span className="t-body font-medium tracking-tight text-white/90">ART</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

const HomeHorizontalReveal = ({children, delay=0, className="", style={}, direction=-1, ...props}) => {
  const ref=useRef(null);
  const visible=useInView(ref,{once:true,margin:"-10%"});
  const reduced=useReducedMotion();
  return <motion.div ref={ref} initial={{opacity:0,x:reduced?0:direction*40}} animate={visible?{opacity:1,x:0}:{opacity:0,x:reduced?0:direction*40}} transition={{duration:reduced?0:0.8,delay:reduced?0:delay,ease:[0.16,1,0.3,1]}} className={className} style={style} {...props}>{children}</motion.div>;
};
const HomeHorizontalItem = ({children,className=""}) => <motion.div variants={{hidden:{opacity:0,x:-40},visible:{opacity:1,x:0,transition:{duration:0.8,ease:[0.16,1,0.3,1]}}}} className={className}>{children}</motion.div>;

const HomePage = ({ navigate }) => {
  const { SITE_SETTINGS, ROUTES_INFO, PROBLEM_DATA, CASE_STUDIES, JOURNAL_ARTICLES, TEAM_MEMBERS } = useContext(GlobalContext);
  const [activeMobileCard, setActiveMobileCard] = useState(null);
  const finalSettings = SITE_SETTINGS || {};
  // PERF: the three decorative ambient mesh-glow blobs below (blurred +
  // mix-blend-screen + infinite loop) are expensive to keep compositing while
  // scrolled far out of view, so each is only rendered while its section is
  // near the viewport — same useInView-gating pattern already used for
  // decorative loops in the case-study experience components.
  const meshGlowRef1 = useRef(null);
  const isMeshGlow1InView = useInView(meshGlowRef1, { margin: '200px' });
  const meshGlowRef2 = useRef(null);
  const isMeshGlow2InView = useInView(meshGlowRef2, { margin: '200px' });


  const rgbPrimary = hexToRgbStr(palette.primary);

  const storyMedia = SITE_SETTINGS?.storyPage?.nameSectionMedia;
  const [storyGalleryIndex, setStoryGalleryIndex] = useState(null);
  const storyGallery = [
    ...(SITE_SETTINGS?.storyPage?.ecosystemHighlights || []),
    ...(Array.isArray(storyMedia) ? storyMedia : storyMedia ? [storyMedia] : [])
  ].map(item => {
    const asset = item?.image?.asset || item?.asset;
    const ref = asset?._ref;
    const src = typeof item === 'string' ? item : item?.imageUrl || (typeof item?.image === 'string' ? item.image : null) || item?.url || asset?.url || (ref?.startsWith('image-') ? 'https://cdn.sanity.io/images/5nzj8z3i/production/' + ref.slice(6).replace(/-([a-z0-9]+)$/i,'.$1') + '?fm=webp&w=1400' : null);
    return {src,alt:item?.title || item?.alt || 'PurpleBlue House brand imagery'};
  }).filter((item,index,items) => item.src && typeof item.src === 'string' && items.findIndex(other => other.src === item.src) === index).slice(0,6);
  const storyFallbacks = [
    {src:'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80',alt:'Brand Boulevard'},
    {src:'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80',alt:'SciArt Saga'},
    {src:'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80',alt:'Storytelling Corner'},
    {src:'/creators-connect-stage-enhanced-4240x2384.jpg',alt:'PurpleBlue House at Creators Connect'},
    {src:'/og-image.jpg',alt:'PurpleBlue House brand artwork'},
    {src:'/creators-connect-bookmark-1450x4330.webp',alt:'PurpleBlue House event brand collateral'}
  ];
  const visibleStoryGallery = [...storyGallery, ...storyFallbacks.filter(item => !storyGallery.some(existing => existing.src === item.src))].slice(0,6);
  const heroProjects = [
    { name:'Arise Ventures', match:/arise/i, fallback:'https://static.wixstatic.com/media/32f09f_075a9f91e6064746bf9f928ac934a255~mv2.png?q=80&w=1600' },
    { name:'Snow Leopard Trust', match:/snow[\s-]*leopard/i, fallback:'https://cdn.sanity.io/images/5nzj8z3i/production/9a5a42fdcc91c97e0550125a6f4dd266511e1cc8-1661x938.heif?fm=webp&w=1600' },
    { name:'Firefox Bicycles', match:/firefox/i, fallback:new URL('./assets/firefox/ecosystem.png',import.meta.url).href },
    { name:'Creators Connect', match:/creators[\s-]*connect/i, fallback:'/creators-connect-stage-enhanced-4240x2384.jpg' }
  ];
  const renderBentoProject = (index, extraClass = '') => {
    const project = heroProjects[index];
    const cs = CASE_STUDIES.find(item => project.match.test(item.client || '') || project.match.test(item.id || ''));
    const media = cs?.bannerVideo || cs?.fullStory?.heroVideo || cs?.bannerImage || cs?.fullStory?.heroImg || cs?.imageUrl || project.fallback;
    const thumbnail = getCaseStudyThumbnailMediaProps(cs || {client:project.name});
    return (
      <button key={project.name} type="button" data-pbh-copy-ignore onClick={() => navigate(cs ? 'work/' + cs.id : 'work')}
        aria-label={'View case study: ' + project.name}
        className={'pbh-hero-tile group text-left cursor-pointer ' + extraClass}
        style={{backgroundColor:palette.panel}}>
        <div className="absolute inset-0 pointer-events-none">
          <img src={project.fallback} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
          <CaseStudyMedia key={typeof media === 'string' ? media : project.name} src={media} alt={project.name} className={'absolute inset-0 '+thumbnail.className.replace('object-contain','object-cover').replace(/group-hover:scale-\S+/g,'')} style={thumbnail.style} sizes="(min-width: 1024px) 45vw, 100vw" priority={index === 0} onError={(event) => { event.currentTarget.style.visibility='hidden'; }} />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 py-4 lg:px-5 bg-gradient-to-t from-black/90 via-black/70 to-transparent">
          <h2 className="font-primary text-white t-body font-semibold leading-snug mb-0.5 drop-shadow-md">{project.name}</h2>
          <ArrowUpRight aria-hidden="true" className="w-5 h-5 shrink-0 text-white" />
        </div>
      </button>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen text-[#F4F4F5] w-full relative" style={{ backgroundColor: palette.bgDeep }}>

      <section className="pbh-hero-section relative min-h-screen flex flex-col w-full pt-28 pb-8 px-[3%]" style={{ backgroundColor: '#100e46' }} aria-label="PurpleBlue House">
        <style>{`
          .pbh-hero-bento { display:flex; flex-direction:column; gap:12px; width:100%; margin:auto 0; }
          .pbh-hero-row { display:flex; gap:12px; min-width:0; }
          .pbh-hero-row-top { min-height:clamp(300px,38vh,420px); }
          .pbh-hero-row-bottom { min-height:clamp(300px,38vh,420px); }
          .pbh-hero-stack { display:flex; flex-direction:column; gap:12px; flex:1; min-width:0; }
          .pbh-hero-stack > .pbh-hero-tile, .pbh-hero-stack > .pbh-hero-row { flex:1; min-height:145px; }
          .pbh-bento-number { position:absolute; top:12px; right:12px; z-index:20; border-radius:999px; padding:4px 9px; background:rgba(0,0,0,.65); pointer-events:none; }
          .pbh-hero-row-bottom > .pbh-hero-stack { min-height:302px; }
          .pbh-hero-row-bottom > .pbh-hero-tile { min-height:302px; }
          .pbh-hero-tile { position:relative; min-width:0; flex:1; overflow:hidden; border-radius:24px; border:1px solid rgba(255,255,255,.1); transition:flex-grow .55s cubic-bezier(.16,1,.3,1),border-color .35s; }
          .pbh-hero-lead { flex:1.05; }
          @media (min-width:1024px) { .pbh-hero-lead h1 > span { white-space:nowrap; } }
          .pbh-hero-feature { flex:1.2; }
          .pbh-hero-project-wide { flex:1.05; }
          .pbh-hero-tile:focus-visible { outline:2px solid #ffcd00; outline-offset:-4px; }
          @media (min-width:1024px) {
            .pbh-hero-row-top { height:clamp(300px,38vh,420px); }
            .pbh-hero-row-bottom { height:clamp(302px,38vh,420px); }
            .pbh-hero-row > * { flex:0 0 calc((100% - var(--gaps,12px)) * var(--share,.5)); box-sizing:border-box; transition:flex-basis .55s cubic-bezier(.16,1,.3,1),border-color .35s; }
            .pbh-hero-row-top > :first-child { --share:.4666666667; }
            .pbh-hero-row-top > :last-child { --share:.5333333333; }
            .pbh-hero-row-bottom { --gaps:24px; }
            .pbh-hero-row-bottom > :first-child { --share:.3442622951; }
            .pbh-hero-row-bottom > .pbh-hero-stack, .pbh-hero-row-bottom > .pbh-hero-merged { --share:.32786885245; }
            .pbh-hero-stack > .pbh-hero-row { --gaps:12px; }
            .pbh-hero-stack > .pbh-hero-row > * { --share:.5; }
          }
          @media (hover:hover) and (min-width:1024px) {
            .pbh-hero-row:has(> .pbh-hero-tile:is(:hover,:focus-visible)) > .pbh-hero-tile:is(:hover,:focus-visible) { flex-basis:calc((100% - var(--gaps,12px)) * var(--share,.5) * 1.1); border-color:rgba(255,255,255,.3); }
            .pbh-hero-row-top:has(> :first-child:is(:hover,:focus-visible)) > :last-child { flex-basis:calc((100% - 12px) * .48666666663); }
            .pbh-hero-row-top:has(> :last-child:is(:hover,:focus-visible)) > :first-child { flex-basis:calc((100% - 12px) * .41333333337); }
            .pbh-hero-row-bottom:has(> :first-child:is(:hover,:focus-visible)) > :not(:first-child) { flex-basis:calc((100% - 24px) * .310655737695); }
            .pbh-hero-row-bottom:has(> .pbh-hero-stack > .pbh-hero-tile:is(:hover,:focus-visible)) > .pbh-hero-stack:has(> .pbh-hero-tile:is(:hover,:focus-visible)) { flex-basis:calc((100% - 24px) * .360655737695); }
            .pbh-hero-row-bottom:has(> .pbh-hero-stack > .pbh-hero-tile:is(:hover,:focus-visible)) > .pbh-hero-stack:not(:has(> .pbh-hero-tile:is(:hover,:focus-visible))) { flex-basis:calc((100% - 24px) * .3114754098275); }
            .pbh-hero-row-bottom:has(> .pbh-hero-stack > .pbh-hero-tile:is(:hover,:focus-visible)) > :first-child { flex-basis:calc((100% - 24px) * .3278688524775); }
            .pbh-hero-stack > .pbh-hero-row:has(> .pbh-hero-tile:is(:hover,:focus-visible)) > .pbh-hero-tile:not(:is(:hover,:focus-visible)) { flex-basis:calc((100% - 12px) * .45); }
          }
          @media (hover:hover) and (min-width:1024px) {
            .pbh-hero-row-bottom:has(> .pbh-hero-merged:is(:hover,:focus-visible)) > :first-child { flex-basis:calc((100% - 24px) * .3278688524775); }
            .pbh-hero-row-bottom:has(> .pbh-hero-merged:is(:hover,:focus-visible)) > .pbh-hero-stack { flex-basis:calc((100% - 24px) * .3114754098275); }
          }
          @media (max-width:1023px) {
            .pbh-hero-row-top { flex-direction:column; }
            .pbh-hero-row-top > .pbh-hero-tile { min-height:300px; }
            .pbh-hero-row-bottom { flex-wrap:wrap; }
            .pbh-hero-row-bottom > .pbh-hero-tile { flex:1 1 100%; min-height:240px; }
            .pbh-hero-row-bottom > .pbh-hero-stack { flex:1 1 calc(50% - 12px); min-height:340px; }
          }
          @media (max-width:600px) {
            .pbh-hero-row-bottom > .pbh-hero-stack { flex:1 1 100%; min-height:380px; }
            .pbh-hero-row-top > .pbh-hero-tile { min-height:260px; }
          }
          .pbh-hero-work-stack > .pbh-hero-tile:first-child { flex:3 1 0; min-height:0; }
          .pbh-hero-work-stack > .pbh-hero-tile:last-child { flex:1 1 0; min-height:0; }
          @media (max-width:600px) {
            .pbh-hero-section { min-height:0; padding-left:16px; padding-right:16px; padding-bottom:16px; }
            .pbh-hero-bento { display:grid; grid-template-columns:repeat(10,minmax(0,1fr)); grid-template-rows:minmax(180px,auto) 190px 150px 112px 56px; gap:8px; margin:0; }
            .pbh-hero-bento .pbh-hero-row, .pbh-hero-bento .pbh-hero-stack { display:contents; }
            .pbh-hero-bento .pbh-hero-tile { min-height:0; min-width:0; }
            .pbh-hero-row-top > .pbh-hero-lead { grid-area:1 / 1 / 2 / 11; }
            .pbh-hero-row-top > .pbh-hero-feature { grid-area:2 / 1 / 3 / 7; }
            .pbh-hero-row-bottom > .pbh-hero-project-wide { grid-area:2 / 7 / 3 / 11; }
            .pbh-hero-work-stack > .pbh-hero-tile:first-child { grid-area:3 / 1 / 4 / 5; }
            .pbh-hero-work-stack > .pbh-hero-tile:last-child { grid-area:5 / 1 / 6 / 11; }
            .pbh-hero-row-bottom > .pbh-hero-stack:last-child > .pbh-hero-tile { grid-area:3 / 5 / 4 / 11; }
            .pbh-hero-row-bottom > .pbh-hero-stack:last-child > .pbh-hero-row > :first-child { grid-area:4 / 1 / 5 / 6; }
            .pbh-hero-row-bottom > .pbh-hero-stack:last-child > .pbh-hero-row > :last-child { grid-area:4 / 6 / 5 / 11; }
            .pbh-hero-work-stack > .pbh-hero-tile:last-child { padding-top:8px; padding-bottom:8px; }
          }
          @media (prefers-reduced-motion:reduce) { .pbh-hero-bento * { transition:none !important; animation:none !important; } }
        `}</style>
        <div className="pbh-hero-bento">
          <div className="pbh-hero-row pbh-hero-row-top">
            <div className="pbh-hero-tile pbh-hero-lead flex flex-col justify-center p-6 lg:p-8" style={{background:`linear-gradient(135deg, ${palette.primary}, ${palette.bgDeep})`}}>
              <div className="mb-5 inline-flex w-fit items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{backgroundColor:palette.accent}} />
                <span className="t-label text-white/70">{SITE_SETTINGS?.homePage?.heroEyebrow || "Strategy · Story · Systems"}</span>
              </div>
              <h1 className="t-display font-medium text-white font-primary"><span className="block">Breakthroughs</span><span className="block">happen when we</span><span className="block italic text-white/60">move as one.</span></h1>
            </div>
            {renderBentoProject(0, 'pbh-hero-feature')}
          </div>
          <div className="pbh-hero-row pbh-hero-row-bottom">
            {renderBentoProject(1, 'pbh-hero-project-wide')}
            <div className="pbh-hero-stack pbh-hero-work-stack">
              {renderBentoProject(2)}
              <button type="button" onClick={() => navigate('work')} className="pbh-hero-tile text-left flex items-center justify-between gap-3 p-5 md:p-6" style={{background:`linear-gradient(135deg, ${palette.bgDeep}, ${palette.primary})`}}>
                <span className="t-body font-primary font-semibold text-white">{SITE_SETTINGS?.homeExploreButton || 'Explore Our Work'}</span>
                <ArrowRight aria-hidden="true" className="w-6 h-6 shrink-0 text-white" />
              </button>
            </div>
            <div className="pbh-hero-stack">
              <div className="pbh-hero-row">
                <div className="pbh-hero-tile p-4 flex flex-col justify-center" style={{background:`linear-gradient(135deg, ${palette.bgDeep}, ${palette.primary})`}}>
                  <span className="t-display font-primary text-white">{String(Object.keys(ROUTES_INFO || {}).length).padStart(2,'0')}</span>
                  <span className="t-label text-white/70">Brand routes</span>
                </div>
                <div className="pbh-hero-tile p-4 flex flex-col items-center justify-center gap-3" style={{backgroundColor:palette.secondary}}>
                  <div aria-hidden="true" className="relative flex items-center justify-center w-full h-12"><span className="w-12 h-12 rounded-full" style={{backgroundColor:palette.primary}}/><span className="w-12 h-12 rounded-full -ml-4" style={{backgroundColor:palette.bgDeep}}/></div>
                  <span className="t-body font-primary font-semibold" style={{color:palette.bgDeep}}>Sci + Art</span>
                </div>
              </div>
              {renderBentoProject(3)}
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 px-[3%] relative w-full text-left" style={{ background: `linear-gradient(to bottom, ${palette.bgDeep}, ${SURFACE.purpleDeep})` }}>
        <div className="grid md:grid-cols-2 gap-16 items-center w-full">
          <HomeHorizontalReveal>
            <h3 className="t-label mb-6" style={{ color: palette.primary }}>{SITE_SETTINGS?.aboutPage?.philosophyLabel || "Our Philosophy"}</h3>
            <h2 className="t-display mb-6" style={{ color: 'white' }}>{SITE_SETTINGS?.aboutPage?.philosophyTitle || "Engineering breakthroughs with the SciArt framework."}</h2>
            <p className="t-body" style={{ color: 'rgba(255,255,255,0.7)' }}>{SITE_SETTINGS?.aboutPage?.philosophyText || "We bridge the divide between rigorous strategic logic and intense imagination. Science gives us the framework, the data, and the scalable systems. Art gives us the empathy, the visual impact, and the connection. Together, they create brands engineered for the future."}</p>
          </HomeHorizontalReveal>
          <HomeHorizontalReveal delay={0.2} className="relative h-[300px] md:h-[400px] flex items-center justify-center rounded-[32px] border border-black/5 overflow-hidden shadow-2xl w-full" style={{ backgroundColor: palette.secondary }}>
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" style={{ mixBlendMode: 'multiply' }} />
            <div className="absolute inset-0" style={{  }} />
            <SciArtAnimatedBalls isHome={true} />
          </HomeHorizontalReveal>
        </div>
      </section>

      <section ref={meshGlowRef2} className="py-32 px-[3%] relative w-full text-left overflow-hidden" style={{ background: `linear-gradient(to bottom, ${SURFACE.purpleDeep}, #100e46)` }}>
        {/* Ambient Mesh Glow (Light Purple) */}
        <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none z-0">
          {isMeshGlow2InView && <motion.div animate={{ x: ['5%', '-5%', '5%'], y: ['5%', '-5%', '5%'] }} transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vh] rounded-full blur-[140px] opacity-30 mix-blend-screen" style={{ backgroundColor: palette.secondary }} />}
        </div>
        <div className="relative z-10 w-full">
          <HomeHorizontalReveal><h2 className="t-display mb-20">{SITE_SETTINGS?.servicesHeader || "We connect strategy, story, and execution."}</h2></HomeHorizontalReveal>
        <StaggerGroup className="grid md:grid-cols-3 gap-6 w-full">
          {Object.values(ROUTES_INFO).map((route, i) => {
            const rColor = palette[route.type] || palette.primary;
            return (
              <HomeHorizontalItem key={route.id}>
                <div className="rounded-[24px] h-full w-full">
                  <div className="border rounded-[24px] p-6 md:p-8 aspect-[4/3] flex flex-row items-center justify-between gap-4 md:gap-6 hover:border-black/10 transition-all duration-500 w-full text-left" style={{ backgroundColor: palette.secondary, borderColor: hexToRgba(palette.primary, 0.15) }}>
                    <div className="self-center relative w-[35%] md:w-1/2 aspect-square flex-shrink-0 flex items-center justify-center">
                      {serviceArtworkByRoute[route.id] ? (
                        <img src={serviceArtworkByRoute[route.id]} alt={route.title} className="relative z-10 w-full h-full object-contain mix-blend-multiply contrast-125 saturate-150" />
                      ) : (
                        <div className="relative z-10 w-14 h-14 rounded-[12px] flex items-center justify-center shadow-lg" style={{ backgroundColor: rColor, color: 'white' }}>{route.icon}</div>
                      )}
                    </div>
                    <div className="flex flex-col items-start justify-center flex-1 min-w-0 min-h-0 pl-2 pr-6 md:pr-0">
                      <h4 className="font-primary t-body font-semibold leading-snug mb-2 md:mb-3 text-left" style={{ color: palette.bgDeep }}>{route.title}</h4>
                      <p className="t-body mb-4 md:mb-6 text-left line-clamp-4 md:line-clamp-3" style={{ color: hexToRgba(palette.bgDeep, 0.7) }}>{route.desc}</p>
                      <PremiumButton variant="ghost" onClick={() => navigate(`service-modal/${route.id.toLowerCase()}`)} className="self-start !px-5 !py-2.5 !rounded-full border border-black/30 bg-black/[0.03] group hover:!bg-black/10 t-label flex items-center whitespace-nowrap" style={{ color: palette.bgDeep }}>{SITE_SETTINGS?.homePage?.exploreRouteLabel || "Explore Route"} <ArrowRight className="w-4 h-4 ml-1 md:ml-2 group-hover:translate-x-1 transition-transform" /></PremiumButton>
                    </div>
                  </div>
                </div>
              </HomeHorizontalItem>
            )
          })}
        </StaggerGroup>
        </div>
      </section>

      <section className="py-32 px-[3%] relative w-full" style={{ backgroundColor: palette.bgDeep }}>
        {/* Decorative geometric shapes — reduced & intentional */}
        <div className="absolute top-16 right-[8%] w-[100px] h-[100px] rounded-full border-[3px] opacity-[0.06] pointer-events-none" style={{ borderColor: palette.primary }} />
        <div className="absolute bottom-24 left-[5%] w-[60px] h-[60px] rounded-[14px] border-[3px] opacity-[0.05] pointer-events-none rotate-45" style={{ borderColor: palette.accent }} />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-24 gap-6 w-full text-left">
          <HomeHorizontalReveal delay={0.1}><h2 className="t-display">{SITE_SETTINGS?.homePage?.selectedWorkTitle || "Selected"} <AnimatedItalic className="text-white/50">{SITE_SETTINGS?.homePage?.selectedWorkTitleItalic || "Work."}</AnimatedItalic></h2></HomeHorizontalReveal>
          <PremiumButton variant="ghost" onClick={() => navigate('work')} className="!px-0 !py-0 group" style={{ color: palette.primary }}>{SITE_SETTINGS?.homePage?.selectedWorkCta || "View Archive"} <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></PremiumButton>
        </div>
        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full">
          {[1,2,3,0].map(index => {
            const project = heroProjects[index];
            const cs = CASE_STUDIES.find(item => project.match.test(item.client || '') || project.match.test(item.id || ''));
            return {...cs, id:cs?.id || null, client:project.name, thumbnailFallback:project.fallback};
          }).map((cs, i) => {
            const hexColor = palette[cs.type] || palette.primary;
            const visibleTags = getVisibleCaseStudyTags(cs);
            const thumbnailMediaProps = getCaseStudyThumbnailMediaProps(cs);
            return (
              <HomeHorizontalItem key={i}>
                <div data-pbh-copy-ignore onClick={(e) => {
                  if (window.innerWidth < 1024) {
                    if (activeMobileCard !== cs.id) {
                      e.preventDefault();
                      setActiveMobileCard(cs.id);
                    } else {
                      navigate(cs.id ? 'work/' + cs.id : 'work');
                    }
                  } else {
                    navigate(cs.id ? 'work/' + cs.id : 'work');
                  }
                }} className="group relative border border-white/10 rounded-[24px] overflow-hidden cursor-pointer w-full aspect-[4/3] bg-[#0a0a0a] shadow-2xl transition-all duration-700 hover:border-white/30 hover:translate-y-[-4px]">

                  {/* Background Image */}
                  <div className="absolute inset-0 z-0">
                    <img src={cs.thumbnailFallback} alt={cs.client} className="absolute inset-0 w-full h-full object-cover" />
                    {(cs.bannerVideo || cs.fullStory?.heroVideo || cs.bannerImage || cs.fullStory?.heroImg || cs.imageUrl) ? (
                      <CaseStudyMedia
                        src={cs.bannerVideo || cs.fullStory?.heroVideo || cs.bannerImage || cs.fullStory?.heroImg || cs.imageUrl}
                        alt={cs.client}
                        className={"absolute inset-0 " + thumbnailMediaProps.className}
                        onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                        style={thumbnailMediaProps.style}
                      />
                    ) : null}
                  </div>

                  {/* Hover panel — clipping wrapper ensures nothing exceeds the card */}
                  <div className={`absolute inset-0 z-10 overflow-hidden pointer-events-none ${activeMobileCard === cs.id ? 'pointer-events-auto' : ''} lg:group-hover:pointer-events-auto`}>
                    <div className={`absolute inset-x-0 bottom-0 transition-transform duration-500 ease-[0.16,1,0.3,1] ${activeMobileCard === cs.id ? 'translate-y-0' : 'translate-y-full'} lg:translate-y-full lg:group-hover:translate-y-0`}>
                      <div className="bg-gradient-to-t from-black/90 via-black/70 to-transparent backdrop-blur-xl px-4 py-4 lg:px-5 lg:py-4 text-left">
                        <h3 className="font-primary text-white t-body font-semibold leading-snug mb-0.5 drop-shadow-md">{cs.client}</h3>
                        {(cs.preview || cs.challenge) && (
                          <p className="t-body font-secondary text-white/60 mb-2 line-clamp-1">{cs.preview || cs.challenge}</p>
                        )}
                        {visibleTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {visibleTags.slice(0, 2).map(t => (
                              <span key={t} className="px-2.5 py-0.5 rounded-full border border-white/25 bg-white/10 text-white/75 t-label font-secondary tracking-wide uppercase backdrop-blur-sm">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        <span onClick={(e) => {
                          if (window.innerWidth < 1024) {
                            e.stopPropagation();
                            navigate(cs.id ? 'work/' + cs.id : 'work');
                          }
                        }} className="inline-block px-4 py-1.5 rounded-full bg-[#F5C518]/90 text-black t-label font-semibold font-secondary shadow-[0_4px_20px_rgba(245,197,24,0.3)] cursor-pointer">
                          View Case Study
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </HomeHorizontalItem>
            )
          })}
          {[0,1].map(index => <HomeHorizontalItem key={'placeholder-'+index}>
            <div className="relative border border-white/10 rounded-[24px] overflow-hidden w-full aspect-[4/3] flex items-center justify-center" style={{backgroundColor:palette.panel}}>
              <span className="t-body text-white/50">Project coming soon</span>
            </div>
          </HomeHorizontalItem>)}
        </StaggerGroup>
      </section>

      <section ref={meshGlowRef1} className="py-24 px-[3%] relative w-full text-left overflow-hidden" style={{ background: `linear-gradient(to bottom, #100e46, ${SURFACE.purpleDeep})` }}>
        {/* Ambient Mesh Glow (Primary Purple) */}
        <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none z-0">
          {isMeshGlow1InView && <motion.div animate={{ x: ['-5%', '5%', '-5%'], y: ['-5%', '5%', '-5%'] }} transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vh] rounded-full blur-[140px] opacity-40 mix-blend-screen" style={{ backgroundColor: palette.primary }} />}
        </div>
        <div className="relative z-10 w-full">
        <div className="geo-diamond hidden md:block" style={{ top: '12%', right: '8%' }} />
        <HomeHorizontalReveal><h2 className="t-display mb-16">{SITE_SETTINGS?.homePage?.problemTitle || "Scaling a breakthrough"} <br /><AnimatedItalic className="text-white/50">{SITE_SETTINGS?.homePage?.problemTitleItalic || "requires deep alignment."}</AnimatedItalic></h2></HomeHorizontalReveal>
        <HomeHorizontalReveal><p className="t-body text-white/50 max-w-3xl mb-16">{SITE_SETTINGS?.homePage?.problemBody || "Low engagement, inconsistent visuals, and scattered teams aren't just creative issues they are strategic bottlenecks. We align your brand thinking with execution to drive sustainable, long-term growth."}</p></HomeHorizontalReveal>
        <StaggerGroup className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
          {PROBLEM_DATA.map((prob, i) => (
            <HomeHorizontalItem key={i}><ProblemHoverCard title={prob.title} icon={prob.icon} type={prob.type} /></HomeHorizontalItem>
          ))}
        </StaggerGroup>
        </div>
      </section>

      <PremiumLogoMarquee navigate={navigate} caseStudies={CASE_STUDIES} clientLogos={finalSettings.clientLogos} />

      <section className="py-32 px-[3%] text-center relative overflow-hidden w-full" style={{ backgroundColor: palette.bgDeep }}>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] opacity-[0.05] blur-[100px] pointer-events-none rounded-full" style={{ backgroundColor: palette.blue }} />
        <HomeHorizontalReveal>
          <Globe className="w-12 h-12 mx-auto mb-8 opacity-40" style={{ color: palette.blue }} />
          <h2 className="t-display mb-8 max-w-4xl mx-auto">{SITE_SETTINGS?.aboutPage?.globalTitle || "Elevating Indian Innovation to the Global Stage."}</h2>
          <p className="t-body text-white/50 max-w-2xl mx-auto">{SITE_SETTINGS?.aboutPage?.globalText || "Championing the rise of breakthrough ideas, fostering a future where creativity and ingenuity fuel human progress on a worldwide scale."}</p>
        </HomeHorizontalReveal>
      </section>

      <section className="py-32 px-[3%] relative w-full text-left" style={{ background: `linear-gradient(to bottom, ${palette.bgDeep}, ${palette.panel})` }}>
        {/* Decorative geometric accent — intentional, reduced */}
        <div className="absolute top-12 left-[6%] w-[70px] h-[70px] rounded-full border-[3px] opacity-[0.05] pointer-events-none" style={{ borderColor: palette.accent }} />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-6 w-full text-left">
          <HomeHorizontalReveal delay={0.1}><h2 className="t-display">{SITE_SETTINGS?.homePage?.journalTitle || "From the"} <AnimatedItalic className="text-white/50">{SITE_SETTINGS?.homePage?.journalTitleItalic || "House."}</AnimatedItalic></h2></HomeHorizontalReveal>
          <span onClick={() => navigate('journal')} className="t-label text-white/40 hover:text-white cursor-pointer transition-colors flex items-center gap-2 group">{SITE_SETTINGS?.homePage?.journalCta || "View Journal"} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
        </div>
        <StaggerGroup className="grid md:grid-cols-3 gap-6 w-full">
          {JOURNAL_ARTICLES.slice(0, 3).map((article, i) => {
            const articleColor = palette[article.type] || palette.primary;
            return (
            <HomeHorizontalItem key={i}>
              <div onClick={() => navigate('article/' + article.id)} className="relative rounded-[24px] p-8 h-full flex flex-col hover:-translate-y-2 transition-all duration-300 cursor-pointer group w-full border" style={{ backgroundColor: palette.secondary, borderColor: hexToRgba(palette.bgDeep, 0.1) }}>
                <div className="relative z-10 flex flex-col h-full">
                  <span className="t-label mb-6 px-3 py-1 rounded-full w-fit" style={{ color: palette.bgDeep, border: `1px solid ${hexToRgba(palette.bgDeep, 0.2)}`, backgroundColor: hexToRgba(palette.bgDeep, 0.05) }}>{article.tag}</span>
                  <h4 className="t-body font-primary font-semibold mb-12 group-hover:opacity-70 transition-opacity" style={{ color: palette.bgDeep }}>{article.title}</h4>
                  <div className="mt-auto flex justify-between items-center t-label pt-6 w-full" style={{ borderTop: `1px solid ${hexToRgba(palette.bgDeep, 0.1)}`, color: hexToRgba(palette.bgDeep, 0.7) }}>
                    <span>{article.time}</span>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center group-hover:bg-black/5 transition-all" style={{ border: `1px solid ${hexToRgba(palette.bgDeep, 0.2)}` }}>
                      <ArrowRight className="w-3.5 h-3.5" style={{ color: palette.bgDeep }} />
                    </div>
                  </div>
                </div>
              </div>
            </HomeHorizontalItem>
            )
          })}
        </StaggerGroup>
      </section>

      <section className="py-32 px-[3%] relative w-full text-left" style={{backgroundColor:palette.bgDeep}}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-6 w-full text-left">
          <HomeHorizontalReveal><h2 className="t-display">{SITE_SETTINGS?.storyPage?.pageLabel || "Our Story"}</h2></HomeHorizontalReveal>
          <PremiumButton variant="ghost" onClick={() => navigate('story')} className="!px-0 !py-0 group" style={{color:palette.primary}}>Our Story <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></PremiumButton>
        </div>
        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full">
          {visibleStoryGallery.map((item,index) => <HomeHorizontalItem key={index}>
            <div className="relative aspect-[4/3] rounded-[24px] overflow-hidden border border-white/10" style={{backgroundColor:palette.panel}}>
              <button type="button" className="absolute inset-0 w-full h-full cursor-zoom-in" onClick={() => setStoryGalleryIndex(index)} aria-label={"View " + item.alt}><img src={item.src} alt={item.alt} loading="lazy" decoding="async" className="w-full h-full object-cover" /></button>
            </div>
          </HomeHorizontalItem>)}
        </StaggerGroup>
        {storyGalleryIndex !== null && visibleStoryGallery[storyGalleryIndex] && (
          <div role="dialog" aria-modal="true" aria-label="Our Story image gallery" className="fixed inset-0 z-[1000] bg-black/90 flex items-center justify-center p-6" onClick={() => setStoryGalleryIndex(null)} onKeyDown={e => {if(e.key === 'Escape') setStoryGalleryIndex(null);}}>
            <button autoFocus type="button" className="absolute top-6 right-6 t-body text-white" onClick={() => setStoryGalleryIndex(null)}>Close ×</button>
            <img src={visibleStoryGallery[storyGalleryIndex].src} alt={visibleStoryGallery[storyGalleryIndex].alt} className="max-w-full max-h-[85vh] object-contain" onClick={e => e.stopPropagation()} />
          </div>
        )}

      </section>

      <section className="py-32 md:py-48 px-[3%] relative w-full flex flex-col items-center justify-center text-center overflow-hidden" style={{ backgroundColor: palette.bgDeep }}>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-[100%] blur-[200px] opacity-[0.22] pointer-events-none" style={{ backgroundColor: SURFACE.lavender }} />
        <div className="absolute top-[-10%] left-[-5%] w-[420px] h-[420px] rounded-full blur-[160px] opacity-[0.08] pointer-events-none" style={{ backgroundColor: '#ffffff' }} />
        <HomeHorizontalReveal className="relative z-10 w-full flex flex-col items-center">
          <h2 className="t-label mb-6" style={{ color: '#ffcd00' }}>{SITE_SETTINGS?.homePage?.finalCtaEyebrow || "Start with clarity."}</h2>
          <h1 className="t-display mb-12">{SITE_SETTINGS?.homePage?.finalCtaTitle || "Build your brand scope"} <br /><AnimatedItalic className="text-white/60">{SITE_SETTINGS?.homePage?.finalCtaTitleItalic || "before the first call."}</AnimatedItalic></h1>
          <PremiumButton onClick={() => navigate('build-my-brand-blueprint')} className="px-12 py-6 t-body font-medium w-full sm:w-auto">{BRAND_DISCOVERY_CTA}</PremiumButton>
        </HomeHorizontalReveal>
      </section>
    </motion.div>
  );
};

const BrandBoulevardMarquee = React.memo(({ images, client, bgHex }) => {
  // Duplicate the array enough times to ensure it fills ultra-wide screens seamlessly
  const displayImages = useMemo(() => {
    if (!images || images.length === 0) return [];
    let result = [...images];
    while (result.length < 12) {
      result = [...result, ...images];
    }
    return result;
  }, [images]);

  if (displayImages.length === 0) return null;

  // Animation variants for smooth pausing on hover
  const marqueeVariants = {
    animate: {
      x: ["0%", "-50%"],
      transition: {
        x: {
          repeat: Infinity,
          repeatType: "loop",
          duration: displayImages.length * 5, // Speed scales with content
          ease: "linear",
        },
      },
    },
  };

  return (
    <div className="w-full overflow-hidden relative py-16 flex flex-col bg-[#010626]">
      {/* Edge Fades for seamless looping */}
      <div className="absolute inset-y-0 left-0 w-[5%] md:w-[15%] z-10 pointer-events-none"  />
      <div className="absolute inset-y-0 right-0 w-[5%] md:w-[15%] z-10 pointer-events-none"  />
      
      {/* Single Marquee Row */}
      <motion.div
        className="flex w-max group/row"
        variants={marqueeVariants}
        animate="animate"
        whileHover={{ animationPlayState: "paused" }}
        style={{ animationPlayState: "running" }}
      >
        <div className="flex gap-6 px-3">
          {displayImages.map((img, idx) => (
             <div key={`set1-${idx}`} className="h-[45vh] md:h-[55vh] lg:h-[60vh] shrink-0 rounded-[16px] overflow-hidden border border-white/5 relative group/card bg-white/5 transition-all duration-700 hover:scale-[1.02] hover:-translate-y-1">
               <div className="h-full w-auto group-hover/row:opacity-50 group-hover/card:opacity-100 transition-opacity duration-500">
                 <img src={img} alt={`${client} showcase`} loading="lazy" decoding="async" className="h-full w-auto object-cover md:object-contain rounded-[16px]" />
               </div>
             </div>
          ))}
        </div>
        <div className="flex gap-6 px-3">
          {displayImages.map((img, idx) => (
             <div key={`set2-${idx}`} className="h-[45vh] md:h-[55vh] lg:h-[60vh] shrink-0 rounded-[16px] overflow-hidden border border-white/5 relative group/card bg-white/5 transition-all duration-700 hover:scale-[1.02] hover:-translate-y-1">
               <div className="h-full w-auto group-hover/row:opacity-50 group-hover/card:opacity-100 transition-opacity duration-500">
                 <img src={img} alt={`${client} showcase`} loading="lazy" decoding="async" className="h-full w-auto object-cover md:object-contain rounded-[16px]" />
               </div>
             </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
});

const WorkDetailPage = ({ navigate, projectId }) => {
  const { CASE_STUDIES, CASE_STUDIES_LOADING, FAQS } = useContext(GlobalContext);

  const caseStudies = CASE_STUDIES;
  let projectIndex = caseStudies.findIndex(p => p.id === projectId);
  
  if (projectIndex === -1 && projectId) {
    const searchStr = projectId.replace(/-/g, ' ').toLowerCase();
    projectIndex = caseStudies.findIndex(p => (p.client || '').toLowerCase().includes(searchStr));
  }

  // If the project wasn't found and Sanity data is still loading, show a
  // loading spinner instead of falling back to index 0 (which would flash
  // the wrong case study name/content).
  if (projectIndex === -1 && CASE_STUDIES_LOADING) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: palette.bgDeep }}>
        <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
      </div>
    );
  }
  
  const safeProjectIndex = projectIndex !== -1 ? projectIndex : 0;
  const project = caseStudies[safeProjectIndex];
  const nextProject = caseStudies[(safeProjectIndex + 1) % caseStudies.length];
  const prevProject = caseStudies[(safeProjectIndex - 1 + caseStudies.length) % caseStudies.length];
  const hexColor = palette[project.type] || palette.primary;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [projectId]);

  const clientName = (project.client || project.title || projectId || '').toLowerCase();
  const projectString = JSON.stringify(project).toLowerCase();

  // Pick the experience template for this client, then append the shared,
  // CMS-driven Team Credits section so it appears under EVERY case study.
  const experience = <SnowLeopardExperience navigate={navigate} project={project} hexColor={hexColor} />;

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center" style={{ background: palette.bgDeep }}><div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" /></div>}>
      {experience}
    </Suspense>
  );
};


const AboutPage = ({ navigate }) => {
  const { SITE_SETTINGS, CORE_VALUES, TIMELINE } = useContext(GlobalContext);
  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>

        {/* Section 1: Hero */}
        <FadeUp>
          <h2 className="t-body font-medium uppercase tracking-widest mb-6 font-primary" style={{ color: palette.primary }}>{SITE_SETTINGS?.aboutPage?.pageLabel || "About PurpleBlue House"}</h2>
          <h1 className="t-display font-light mb-12 tracking-tight max-w-5xl">{renderWithItalics(SITE_SETTINGS?.aboutPage?.heroTitle || "We build breakthrough brands backed by cutting-edge innovation, powered by a *SciArt approach.*")}</h1>
        </FadeUp>

        {/* Section 2: Vision & Mission */}
        <FadeUp delay={0.2} className="grid md:grid-cols-2 gap-16 border-t border-white/10 pt-24 mb-24 w-full">
          <div>
            <h3 className="t-body tracking-widest uppercase mb-6 font-primary text-white/40">{SITE_SETTINGS?.aboutPage?.visionLabel || "Our Vision"}</h3>
            <p className="t-body text-white/60">{SITE_SETTINGS?.aboutPage?.visionText || "To be the defining strategic partner for the world's most ambitious breakthrough innovations, shaping the next era of global progress."}</p>
          </div>
          <div>
            <h3 className="t-body tracking-widest uppercase mb-6 font-primary text-white/40">{SITE_SETTINGS?.aboutPage?.missionLabel || "Our Mission"}</h3>
            <p className="t-body text-white/60">{SITE_SETTINGS?.aboutPage?.missionText || "We empower forward-thinking organizations globally, translating complex capabilities into compelling narratives. By championing breakthrough ideas, we build resilient brand systems that scale across the next decade and beyond."}</p>
          </div>
        </FadeUp>

        {/* Section 3: Purpose */}
        <FadeUp className="border border-white/10 rounded-[24px] p-8 md:p-16 mb-24 text-center relative overflow-hidden w-full" style={{ backgroundColor: palette.panel }}>
          <div className="absolute inset-0 opacity-10 mix-blend-screen pointer-events-none w-full" style={{  }} />
          <h3 className="t-body tracking-widest uppercase mb-6 font-primary" style={{ color: palette.blue }}>{SITE_SETTINGS?.aboutPage?.purposeLabel || "Our Purpose"}</h3>
          <h2 className="t-display font-light leading-tight max-w-4xl mx-auto text-white/90">{renderWithItalics(SITE_SETTINGS?.aboutPage?.purposeText || "We exist to turn complex innovations into undeniable *market breakthroughs.*")}</h2>
        </FadeUp>

        {/* Section 4: Core Values */}
        <FadeUp><h3 className="t-display font-light mb-12 border-b border-white/10 pb-6">{SITE_SETTINGS?.coreValuesHeader || "Our Core Values"}</h3></FadeUp>
        <StaggerGroup className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-32 w-full">
          {CORE_VALUES.map((v, i) => {
            const Icon = i === 0 ? <Users /> : i === 1 ? <Dna /> : i === 2 ? <Zap /> : <Globe />;
            return (
              <StaggerItem key={i}>
                <div className="bg-[#d4cefc] border border-white/20 rounded-[16px] p-8 hover:bg-[#ded9ff] transition-colors h-full w-full">
                  <div className="mb-6 w-12 h-12 rounded-[12px] flex items-center justify-center bg-[#6865fa]/10" style={{ color: palette.primary }}>{Icon}</div>
                  <h4 className="t-body font-medium mb-4 text-[#010d54]">{v.title}</h4>
                  <p className="t-body text-[#010d54]/65">{v.description}</p>
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGroup>

        {/* Section 5: The SciArt Philosophy */}
        <FadeUp className="border border-white/5 rounded-[32px] overflow-hidden grid md:grid-cols-2 mb-32 bg-[#050B2E] w-full">
          <div className="p-8 md:p-16 flex flex-col justify-center w-full">
            <h3 className="t-body tracking-widest uppercase mb-6 font-primary" style={{ color: palette.accent }}>{SITE_SETTINGS?.aboutPage?.philosophyLabel || "Our Philosophy"}</h3>
            <h2 className="t-display font-light mb-6">{SITE_SETTINGS?.aboutPage?.philosophyTitle || "The Fusion of Logic and Aesthetics."}</h2>
            <p className="t-body text-white/60 mb-8">
              {SITE_SETTINGS?.aboutPage?.philosophyText || "True innovation requires more than a beautiful facade. It demands rigorous strategic thinking coupled with compelling emotional resonance. Science gives us the framework, the data, and the logic. Art gives us the empathy, the visual impact, and the connection. Together, they create brands that are unbreakable."}
            </p>
          </div>
          <div className="relative min-h-[400px] flex items-center justify-center bg-[#010825] overflow-hidden w-full">
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
            <SciArtAnimatedBalls isHome={false} />
          </div>
        </FadeUp>

        {/* Section 6: Indian Heritage on a Global Stage */}
        <FadeUp className="text-center w-full mb-32">
          <Globe className="w-12 h-12 mx-auto mb-8 opacity-40" style={{ color: palette.blue }} />
          <h2 className="t-display font-light mb-8 leading-tight max-w-4xl mx-auto">{SITE_SETTINGS?.aboutPage?.globalTitle || "Elevating Indian Innovation to the Global Stage."}</h2>
          <p className="t-body text-white/50 max-w-3xl mx-auto">
            {SITE_SETTINGS?.aboutPage?.globalText || "We are rooted in the rich scientific and artistic heritage of India. Our ambition is to help local breakthrough innovators communicate with the precision and premium aesthetic required to compete and lead globally."}
          </p>
        </FadeUp>

        {/* Section 7: Final CTA */}
        <FadeUp className="text-center pt-16 border-t border-white/10 w-full">
          <PremiumButton onClick={() => navigate('build-my-brand-blueprint')} className="px-12 py-5 t-body">{BRAND_DISCOVERY_CTA}</PremiumButton>
        </FadeUp>
      </div>
    </div>
  )
};

const StoryDynamicHighlights = ({ items, title }) => {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!items || items.length === 0) return null;

  const enhancedImages = items
    .map((item, idx) => {
      let url = '';
      if (typeof item === 'string') {
        url = item;
      } else if (typeof item?.imageUrl === 'string' && item.imageUrl) {
        url = item.imageUrl;
      } else if (typeof item?.image === 'string' && item.image) {
        url = item.image;
      } else if (typeof item?.url === 'string' && item.url) {
        url = item.url;
      } else if (item?.image?.asset?.url) {
        url = item.image.asset.url;
      } else if (item?.image?.asset?._ref) {
        url = `https://cdn.sanity.io/images/5nzj8z3i/production/${item.image.asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png').replace('-webp', '.webp')}`;
      } else if (item?.asset?._ref) {
        url = `https://cdn.sanity.io/images/5nzj8z3i/production/${item.asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png').replace('-webp', '.webp')}`;
      }
      if (!url) return null;

      let aspect = item?.metadata?.dimensions?.aspectRatio || (item?.metadata?.dimensions?.width && item?.metadata?.dimensions?.height ? item.metadata.dimensions.width / item.metadata.dimensions.height : 0);
      if (!aspect && typeof url === 'string') {
        const match = url.match(/-(\d+)x(\d+)\./);
        if (match) aspect = parseInt(match[1], 10) / parseInt(match[2], 10);
      }
      if (!aspect || aspect <= 0) aspect = 1.4;
      const isPortrait = aspect < 0.92;
      return {
        url,
        aspect: parseFloat(aspect.toFixed(2)) || 1.4,
        isPortrait,
        title: item.title || 'Highlight',
        desc: item.desc || '',
        alt: item.title || 'Highlight',
        key: item._key || `${url}-${idx}`,
        originalIndex: idx
      };
    })
    .filter(Boolean);

  if (enhancedImages.length === 0) return null;

  // Desktop Justified Rows calculation
  const TARGET_ASPECT_SUM = 2.4;
  const slots = [];
  let currentRow = [];
  let currentRowAspectSum = 0;

  for (let i = 0; i < enhancedImages.length; i++) {
    const img = enhancedImages[i];
    if (img.aspect >= 2.0) {
      if (currentRow.length > 0) {
        slots.push({ type: 'justified-row', images: [...currentRow], aspectSum: currentRowAspectSum });
        currentRow = [];
        currentRowAspectSum = 0;
      }
      slots.push({ type: 'full-bleed-landscape', images: [img] });
      continue;
    }
    currentRow.push(img);
    currentRowAspectSum += img.aspect;
    if (currentRowAspectSum >= TARGET_ASPECT_SUM || currentRow.length >= 3) {
      slots.push({ type: 'justified-row', images: [...currentRow], aspectSum: currentRowAspectSum });
      currentRow = [];
      currentRowAspectSum = 0;
    }
  }
  if (currentRow.length > 0) {
    if (currentRow.length === 1 && currentRow[0].aspect < 1.2) {
      slots.push({ type: 'single-padded', images: currentRow });
    } else {
      slots.push({ type: 'justified-row', images: currentRow, aspectSum: currentRowAspectSum, isLast: true });
    }
  }

  return (
    <div className="w-full mb-32 relative z-20">
      <FadeUp>
        <h3 className="t-display font-light mb-10 md:mb-16 text-center">{title || "Highlights"}</h3>
      </FadeUp>

      {/* ── MOBILE EDITORIAL MASONRY STREAM (Visible ONLY on Mobile < md) ── */}
      <div className="block md:hidden w-full px-1">
        {(() => {
          if (!enhancedImages || enhancedImages.length === 0) return null;

          let list = [...enhancedImages];
          let heroTop = null;
          let heroBottom = null;

          // 1. Top Hero: If the first image is a landscape banner, feature it full-width at top
          if (list[0].aspect >= 1.2) {
            heroTop = list[0];
            list = list.slice(1);
          }

          // Dynamic 2-column greedy height-balancer (so both columns end at identical height)
          const balance = (items) => {
            const c1 = [];
            const c2 = [];
            let h1 = 0;
            let h2 = 0;
            items.forEach((img) => {
              const h = 1 / (img.aspect || 1.33);
              if (h1 <= h2) {
                c1.push(img);
                h1 += h;
              } else {
                c2.push(img);
                h2 += h;
              }
            });
            return { c1, c2, h1, h2, diff: Math.abs(h1 - h2) };
          };

          const allBalanced = balance(list);
          let col1 = allBalanced.c1;
          let col2 = allBalanced.c2;

          // 2. Bottom Hero: If the last item is landscape or balances the ends, feature it full-width at bottom
          if (list.length >= 3) {
            const lastItem = list[list.length - 1];
            const withoutLast = balance(list.slice(0, -1));
            if (lastItem.aspect >= 1.15 || withoutLast.diff <= allBalanced.diff) {
              heroBottom = lastItem;
              col1 = withoutLast.c1;
              col2 = withoutLast.c2;
            }
          }

          return (
            <>
              {/* Top Hero Banner */}
              {heroTop && (
                <motion.div
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-5%' }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setLightboxIndex(heroTop.originalIndex)}
                  style={{ aspectRatio: `${heroTop.aspect}` }}
                  className="relative w-full overflow-hidden rounded-[18px] shadow-[0_12px_36px_rgba(0,0,0,0.45)] border border-white/10 active:scale-[0.98] transition-transform bg-black/25 mb-3.5 cursor-pointer"
                >
                  <CaseStudyMedia
                    src={heroTop.url}
                    alt={heroTop.alt}
                    className="w-full h-full object-cover"
                    sizes="100vw"
                  />
                </motion.div>
              )}

              {/* 2-Column Balanced Masonry Stream — 100% natural uncropped image dimensions */}
              <div className="flex gap-3.5 w-full items-start">
                <div className="flex-1 min-w-0 flex flex-col gap-3.5">
                  {col1.map((img, i) => (
                    <motion.div
                      key={img.key || `m1-${i}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-5%' }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => setLightboxIndex(img.originalIndex)}
                      style={{ aspectRatio: `${img.aspect}` }}
                      className="relative w-full overflow-hidden rounded-[16px] shadow-[0_8px_24px_rgba(0,0,0,0.35)] border border-white/10 active:scale-[0.98] transition-transform bg-black/25 cursor-pointer"
                    >
                      <CaseStudyMedia
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                        sizes="50vw"
                      />
                    </motion.div>
                  ))}
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-3.5">
                  {col2.map((img, i) => (
                    <motion.div
                      key={img.key || `m2-${i}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-5%' }}
                      transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => setLightboxIndex(img.originalIndex)}
                      style={{ aspectRatio: `${img.aspect}` }}
                      className="relative w-full overflow-hidden rounded-[16px] shadow-[0_8px_24px_rgba(0,0,0,0.35)] border border-white/10 active:scale-[0.98] transition-transform bg-black/25 cursor-pointer"
                    >
                      <CaseStudyMedia
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                        sizes="50vw"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Bottom Hero Banner — perfectly finishes both columns flush with zero trailing gap */}
              {heroBottom && (
                <motion.div
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-5%' }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setLightboxIndex(heroBottom.originalIndex)}
                  style={{ aspectRatio: `${heroBottom.aspect}` }}
                  className="relative w-full overflow-hidden rounded-[18px] shadow-[0_12px_36px_rgba(0,0,0,0.45)] border border-white/10 active:scale-[0.98] transition-transform bg-black/25 mt-3.5 cursor-pointer"
                >
                  <CaseStudyMedia
                    src={heroBottom.url}
                    alt={heroBottom.alt}
                    className="w-full h-full object-cover"
                    sizes="100vw"
                  />
                </motion.div>
              )}
            </>
          );
        })()}
      </div>

      {/* ── DESKTOP & TABLET JUSTIFIED GRID (Visible ONLY on md+) ── */}
      <div className="hidden md:flex w-full max-w-[1600px] mx-auto px-4 md:px-8 flex-col gap-6 md:gap-8">
        {slots.map((slot, sIdx) => {
          if (slot.type === 'full-bleed-landscape') {
            const img = slot.images[0];
            return (
              <div key={`slot-${sIdx}`} className="w-full relative">
                <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ scale: 1.015, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
                  viewport={{ once: true, margin: '-8%' }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setLightboxIndex(img.originalIndex)}
                  style={{ aspectRatio: img.aspect }}
                  className="relative w-full overflow-hidden rounded-[20px] md:rounded-[28px] shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:shadow-[0_28px_80px_rgba(0,0,0,0.7)] border border-white/10 cursor-pointer origin-center bg-black/25"
                >
                  <CaseStudyMedia
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                    sizes="100vw"
                  />
                  {img.desc && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white text-sm md:text-base">
                      {img.desc}
                    </div>
                  )}
                </motion.div>
              </div>
            );
          }

          if (slot.type === 'single-padded') {
            const img = slot.images[0];
            return (
              <div key={`slot-${sIdx}`} className="w-full flex justify-center relative">
                <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ scale: 1.02, y: -4, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
                  viewport={{ once: true, margin: '-8%' }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setLightboxIndex(img.originalIndex)}
                  style={{ aspectRatio: img.aspect }}
                  className="relative max-w-[800px] w-full overflow-hidden rounded-[20px] md:rounded-[28px] shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:shadow-[0_28px_80px_rgba(0,0,0,0.7)] border border-white/10 cursor-pointer origin-center bg-black/25"
                >
                  <CaseStudyMedia
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                    sizes="(min-width: 1024px) 70vw, 100vw"
                  />
                </motion.div>
              </div>
            );
          }

          // 3-IMAGE ROW: 1 Tall Portrait + 2 Stacked Landscapes (PLL / LLP)
          if (slot.images.length === 3) {
            const portraits = slot.images.filter(img => img.isPortrait);
            const landscapes = slot.images.filter(img => !img.isPortrait);

            if (portraits.length === 1 && landscapes.length === 2) {
              const portrait = portraits[0];
              const [l1, l2] = landscapes;
              const isPLL = slot.images[0].isPortrait;

              return (
                <div key={`pll-${sIdx}`} className="flex flex-row gap-5 md:gap-8 w-full items-stretch justify-center relative">
                  {/* TALL PORTRAIT */}
                  <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ scale: 1.02, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
                    viewport={{ once: true, margin: '-8%' }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => setLightboxIndex(portrait.originalIndex)}
                    style={{ flex: `${portrait.aspect} ${portrait.aspect} 0`, aspectRatio: portrait.aspect }}
                    className={`relative w-full overflow-hidden rounded-[20px] md:rounded-[24px] shadow-[0_16px_50px_rgba(0,0,0,0.45)] hover:shadow-[0_24px_70px_rgba(0,0,0,0.7)] border border-white/10 flex items-center justify-center cursor-pointer origin-center bg-black/25 ${isPLL ? 'order-1' : 'order-2'}`}
                  >
                    <CaseStudyMedia
                      src={portrait.url}
                      alt={portrait.alt}
                      className="w-full h-full object-cover"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </motion.div>

                  {/* TWO STACKED LANDSCAPES */}
                  <div
                    style={{ flex: `${(l1.aspect * l2.aspect) / (l1.aspect + l2.aspect)} 1 0` }}
                    className={`flex flex-col gap-5 md:gap-8 w-full ${isPLL ? 'order-2' : 'order-1'}`}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 30, scale: 0.97 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      whileHover={{ scale: 1.02, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
                      viewport={{ once: true, margin: '-8%' }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => setLightboxIndex(l1.originalIndex)}
                      style={{ flex: `${l1.aspect} ${l1.aspect} 0`, aspectRatio: l1.aspect }}
                      className="relative w-full overflow-hidden rounded-[20px] md:rounded-[24px] shadow-[0_16px_50px_rgba(0,0,0,0.45)] hover:shadow-[0_24px_70px_rgba(0,0,0,0.7)] border border-white/10 flex cursor-pointer origin-center bg-black/25"
                    >
                      <CaseStudyMedia
                        src={l1.url}
                        alt={l1.alt}
                        className="w-full h-full object-cover"
                        sizes="(min-width: 768px) 50vw, 100vw"
                      />
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 40, scale: 0.97 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      whileHover={{ scale: 1.02, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
                      viewport={{ once: true, margin: '-8%' }}
                      transition={{ duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => setLightboxIndex(l2.originalIndex)}
                      style={{ flex: `${l2.aspect} ${l2.aspect} 0`, aspectRatio: l2.aspect }}
                      className="relative w-full overflow-hidden rounded-[20px] md:rounded-[24px] shadow-[0_16px_50px_rgba(0,0,0,0.45)] hover:shadow-[0_24px_70px_rgba(0,0,0,0.7)] border border-white/10 flex cursor-pointer origin-center bg-black/25"
                    >
                      <CaseStudyMedia
                        src={l2.url}
                        alt={l2.alt}
                        className="w-full h-full object-cover"
                        sizes="(min-width: 768px) 50vw, 100vw"
                      />
                    </motion.div>
                  </div>
                </div>
              );
            }
          }

          // GENERAL JUSTIFIED ROW (2 or 3 images)
          return (
            <div key={`row-${sIdx}`} className="flex flex-row gap-5 md:gap-8 w-full items-stretch justify-center relative">
              {slot.images.map((img, i) => (
                <motion.div
                  key={img.key || i}
                  initial={{ opacity: 0, y: 40, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ scale: 1.02, y: -4, transition: { type: 'spring', stiffness: 350, damping: 25 } }}
                  viewport={{ once: true, margin: '-8%' }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
                  onClick={() => setLightboxIndex(img.originalIndex)}
                  style={{ flex: `${img.aspect} ${img.aspect} 0`, aspectRatio: img.aspect }}
                  className="relative min-w-0 w-full overflow-hidden rounded-[20px] md:rounded-[24px] shadow-[0_16px_50px_rgba(0,0,0,0.45)] hover:shadow-[0_24px_70px_rgba(0,0,0,0.7)] border border-white/10 flex items-center justify-center cursor-pointer origin-center bg-black/25"
                >
                  <CaseStudyMedia
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                </motion.div>
              ))}
            </div>
          );
        })}
      </div>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-12 cursor-pointer"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 z-10 w-12 h-12 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="relative max-w-[92vw] max-h-[90vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={enhancedImages[lightboxIndex]?.url}
                alt={enhancedImages[lightboxIndex]?.alt}
                className="max-w-full max-h-[88vh] object-contain rounded-[16px] shadow-[0_24px_80px_rgba(0,0,0,0.8)] border border-white/15"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StoryNameMedia = ({ media }) => {
  const { media: allowExternalMedia } = useConsent();
  const [activeIndex, setActiveIndex] = useState(0);

  const items = Array.isArray(media) ? media : (media ? [media] : []);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (items.length === 0) {
    return (
      <div className="relative w-full max-w-[460px] aspect-[4/3] overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03] shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_62%)]">
          <div className="flex gap-4">
            <div className="h-32 w-16 rounded-full" style={{ backgroundColor: palette.primary }} />
            <div className="h-32 w-16 rounded-full" style={{ backgroundColor: palette.blue }} />
          </div>
        </div>
      </div>
    );
  }

  const currentMedia = items[activeIndex];
  const mediaType = currentMedia?.mediaType;
  const imageUrl = (!isExternalMedia(currentMedia?.imageUrl) || allowExternalMedia) ? currentMedia?.imageUrl : undefined;
  const videoUrl = (!isExternalMedia(currentMedia?.videoUrl) || allowExternalMedia) ? currentMedia?.videoUrl : undefined;
  const alt = currentMedia?.alt || 'Purple and Blue visual';

  return (
    <div className="relative w-full max-w-[460px] aspect-[4/3] overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03] shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {mediaType === 'video' && videoUrl ? (
            <video
              src={videoUrl}
              className="h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              aria-label={alt}
            />
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : null}
        </motion.div>
      </AnimatePresence>

      {items.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
          {items.map((_, idx) => (
            <div 
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                idx === activeIndex ? 'w-6 bg-white/90' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const OurStoryPage = ({ navigate }) => {
  const { SITE_SETTINGS, TIMELINE } = useContext(GlobalContext);
  
  const dummyHighlights = [
    { image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80', title: 'Brand Boulevard', desc: 'Crafting identities that resonate across global markets and cultures.' },
    { image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80', title: 'SciArt Saga', desc: 'Translating complex technological innovation into compelling human stories.' },
    { image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80', title: 'Storytelling Corner', desc: 'Building dynamic ecosystems of engagement that convert everyday audiences.' }
  ];
  const ecosystemHighlights = SITE_SETTINGS?.storyPage?.ecosystemHighlights?.length > 0 
    ? SITE_SETTINGS.storyPage.ecosystemHighlights 
    : dummyHighlights;

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>

        {/* Section 1: Hero */}
        <FadeUp className="flex flex-col items-center text-center">
          <h2 className="t-body font-medium uppercase tracking-widest mb-6 font-primary" style={{ color: palette.primary }}>{SITE_SETTINGS?.storyPage?.pageLabel || "Our Story"}</h2>
          <h1 className="t-display font-light mb-16 tracking-tight">{SITE_SETTINGS?.storyPage?.heroTitle || "Where Science Meets Art."}</h1>
        </FadeUp>

        {/* Section 2: The Spark */}
        <StaggerGroup className="space-y-8 t-body text-white/70 mb-32 w-full flex flex-col items-center text-center">
          <StaggerItem><p className="leading-relaxed max-w-4xl"><AnimatedItalic className="text-white/90 font-light">{SITE_SETTINGS?.storyPage?.sparkPara1 || "PurpleBlue House was founded to solve a critical bottleneck: breakthrough innovations were failing to reach their market potential due to fragmented communication."}</AnimatedItalic></p></StaggerItem>
          <StaggerItem><p className="max-w-4xl">{SITE_SETTINGS?.storyPage?.sparkPara2 || "We observed that visionary teams often struggle to translate complex, cutting-edge technology into clear, scalable narratives. They engineer incredible products, but the strategic story gets lost in execution."}</p></StaggerItem>
          <StaggerItem><p className="max-w-4xl">{SITE_SETTINGS?.storyPage?.sparkPara3 || "Meanwhile, standard creative approaches focus heavily on surface-level aesthetics without grasping the underlying functional truths. This disconnect limits long-term growth and dilutes the breakthrough."}</p></StaggerItem>
          <StaggerItem><p className="max-w-4xl">{SITE_SETTINGS?.storyPage?.sparkPara4 || "We built a collaborative ecosystem where rigorous logic and strategic imagination drive every decision, ensuring tomorrow's breakthroughs communicate with clarity today."}</p></StaggerItem>
        </StaggerGroup>

        {/* Section 3: The Meaning Behind the Name */}
        <FadeUp className="border border-white/5 rounded-[24px] p-8 md:p-16 mb-32 flex flex-col md:flex-row gap-12 items-center w-full" style={{ backgroundColor: palette.panel }}>
          <div className="flex md:w-1/3 justify-center">
            <StoryNameMedia media={SITE_SETTINGS?.storyPage?.nameSectionMedia} />
          </div>
          <div className="md:w-2/3">
            <h3 className="t-display font-light mb-6">{SITE_SETTINGS?.storyPage?.nameSectionTitle || "Why Purple and Blue?"}</h3>
            <p className="t-body text-white/70 mb-4">
              <strong className="text-white">{SITE_SETTINGS?.storyPage?.purpleLabel || "Purple"}</strong> {SITE_SETTINGS?.storyPage?.purpleDesc || "represents Art. It is the color of imagination, creativity, emotion, and the boundless creator spirit."}
            </p>
            <p className="t-body text-white/70 mb-4">
              <strong className="text-white">{SITE_SETTINGS?.storyPage?.blueLabel || "Blue"}</strong> {SITE_SETTINGS?.storyPage?.blueDesc || "represents Science. It is the color of depth, logic, technology, truth, and structural foundation."}
            </p>
            <p className="t-body text-white/70">
              {SITE_SETTINGS?.storyPage?.houseLabel || "The House"} {SITE_SETTINGS?.storyPage?.houseDesc || "is where they live together. A collaborative ecosystem built for the future."}
            </p>
          </div>
        </FadeUp>

        {/* Section 3.5: Dynamic Adaptable Story Highlights */}
        <StoryDynamicHighlights items={ecosystemHighlights} title={SITE_SETTINGS?.storyPage?.ecosystemHighlightsTitle} />

        {/* Section 4: The Timeline */}
        <div className="mb-32 w-full">
          <FadeUp><h3 className="t-display font-light mb-16 text-center">{SITE_SETTINGS?.ourJourneyHeader || "Our Journey"}</h3></FadeUp>
          <StaggerGroup className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent w-full">
            {TIMELINE.map((milestone, idx) => (
              <StaggerItem key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active w-full">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 bg-[#05050A] text-white/50 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow" style={{ color: palette.primary }}>
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-[16px] border border-white/5 bg-white/[0.02]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-primary t-body tracking-widest uppercase" style={{ color: palette.primary }}>{milestone.year}</span>
                  </div>
                  <h4 className="t-body font-medium text-white mb-2">{milestone.title}</h4>
                  <p className="t-body text-white/50">{milestone.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        {/* Section 5: The Future */}
        <FadeUp className="text-center mb-24 w-full">
          <h3 className="t-display font-light mb-8">{SITE_SETTINGS?.storyPage?.lookingAheadTitle || "Looking Ahead"}</h3>
          <p className="t-body text-white/60 max-w-3xl mx-auto">
            {SITE_SETTINGS?.storyPage?.lookingAheadText || "Our story is just beginning. We will continue to champion creators, disrupt traditional agency models, and build visual expressions that bridge the past and the future."}
          </p>
        </FadeUp>

        {/* Section 6: CTA */}
        <FadeUp className="text-center pt-16 border-t border-white/10 w-full">
          <PremiumButton onClick={() => navigate('contact')} className="px-12 py-5 t-body">{SITE_SETTINGS?.storyPage?.ctaButton || "Be part of our story"}</PremiumButton>
        </FadeUp>
      </div>
    </div>
  );
};

const TeamPage = ({ navigate }) => {
  const { TEAM_MEMBERS, SITE_SETTINGS } = useContext(GlobalContext);
  const finalSettings = SITE_SETTINGS || {};
  const [showCareers, setShowCareers] = useState(false);
  const [readMoreFounder, setReadMoreFounder] = useState(null);

  const allMembers = TEAM_MEMBERS || [];

  // Founders vs Core Team is a real, editable field in Sanity (`category`) —
  // not a fixed headcount or array position, so any number of founders and
  // any number of core team members can be added or removed from the CMS.
  // Enforce ONLY 1 Founder as per the user's explicit request
  const founders = allMembers.filter(m => m.category === 'founder').slice(0, 1);
  
  const coreHouseMembers = allMembers.filter(m => m.category !== 'founder');

  /* ── Jolly-style team card ──────────────────────────────────────────────
     Exact Jolly Creative Agency "Meet the Team" behavior (Refined):
     • Name + role ALWAYS static and visible below the image
     • On hover: IMAGE ONLY lifts up smoothly (translateY)
     • On hover: Quote text (no box) appears in the gap left by the image
     • B&W photo → full color on hover
  ──────────────────────────────────────────────────────────────────────── */
  const JollyCard = ({ member, colIndex, globalIndex }) => {
    const colDelay = colIndex * 0.15;
    const quoteText = typeof member.quote === 'string' ? member.quote.trim() : '';
    const bioText = typeof member.bio === 'string' ? member.bio.trim() : '';
    const hoverText = quoteText || bioText;

    // Robust fallback: try id match → name match → index match → hardcoded fallback
    const masterMatch = TEAM_MEMBERS_MASTER.find(m => m.id === member.id)
      || TEAM_MEMBERS_MASTER.find(m => m.name === member.name)
      || TEAM_MEMBERS_MASTER[globalIndex];
      
    const dummyImage = masterMatch?.image || TRANSPARENT_PIXEL;
    
    // Ensure finalImage is a valid string. If member.image is an object or invalid, force dummyImage.
    const finalImage = (typeof member.image === 'string' && member.image.trim() !== '') ? member.image : dummyImage;

    return (
      <div className="group relative w-11/12 mx-auto">
        {/* Photo — Remains stationary on hover */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: colDelay, ease: [0.25, 1, 0.5, 1] }}
            className="relative overflow-hidden group/image"
            style={{ aspectRatio: '3/4' }}
          >
            <img
              src={finalImage}
              alt={member.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-[filter] duration-[700ms] ease-out"
            />
            {/* Animated LinkedIn Overlay */}
            {(member.linkedin || masterMatch?.linkedin) && (
              <a 
                href={member.linkedin || masterMatch?.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#0077b5] flex items-center justify-center text-white opacity-0 group-hover/image:opacity-100 transition-all duration-[700ms] ease-out hover:scale-110 hover:bg-[#005582] translate-y-4 group-hover/image:translate-y-0 shadow-lg"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </a>
            )}
          </motion.div>
        </div>

        {/* Name & Role Wrapper */}
        <div className="relative z-0 pt-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: colDelay + 0.5, ease: [0.25, 1, 0.5, 1] }}
          >
            <h3 className="t-body font-semibold text-white tracking-tight leading-tight">{member.name}</h3>
            <p className="t-label text-white/40 mt-1.5">{member.role}</p>
          </motion.div>
        </div>
      </div>
    );
  };

  // Alternating column offsets for masonry stagger (Jolly's signature look)
  // Odd columns (1, 3) are pushed down to create the cascade
  const colOffsets4 = [0, 60, 0, 60]; // px

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      {readMoreFounder && (
        <div className="fixed inset-0 z-[200000] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-sm text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0C185C] border border-white/10 rounded-[24px] max-w-lg w-full shadow-2xl relative flex flex-col mt-12">
            
            {/* Banner Header */}
            <div className="h-32 w-full rounded-t-[24px] relative" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #172554 100%)' }}>
              <button onClick={() => setReadMoreFounder(null)} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors bg-black/20 hover:bg-black/40 rounded-full p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-8 pb-8 flex flex-col items-center">
              {(() => {
                const masterMatch = TEAM_MEMBERS_MASTER.find(m => m.id === readMoreFounder.id)
                  || TEAM_MEMBERS_MASTER.find(m => m.name === readMoreFounder.name)
                  || TEAM_MEMBERS_MASTER[0];
                const fallbackBio = masterMatch?.bio || "A visionary leader dedicated to innovation and strategic growth.";
                const founderImage = (typeof readMoreFounder.image === 'string' && readMoreFounder.image.trim() !== '') 
                  ? readMoreFounder.image 
                  : (masterMatch?.image || TRANSPARENT_PIXEL);

                return (
                  <>
                    <div className="w-28 h-28 rounded-full border-4 border-[#0C185C] overflow-hidden -mt-14 mb-4 bg-[#0a0a0a] shadow-xl relative z-10 shrink-0">
                      <img
                        src={founderImage}
                        alt={readMoreFounder.name}
                        className="w-full h-full object-cover origin-top scale-[1.28]"
                        style={{ objectPosition: '50% 8%' }}
                      />
                      <img src={founderImage} alt={readMoreFounder.name} className="w-full h-full object-cover grayscale" />
                    </div>
                    <h3 className="text-3xl font-primary font-medium tracking-tight mb-2 text-white">{readMoreFounder.name}</h3>
                    <div className="font-secondary text-sm tracking-wider uppercase block mb-6 text-white/50">{readMoreFounder.role || "Founder"}</div>
                    
                    <div className="w-full text-left t-body text-white/80 font-secondary font-light leading-relaxed flex flex-col gap-4 max-h-[45vh] overflow-y-auto custom-scrollbar pr-2 pt-6 border-t border-white/10 mt-2">
                      {(readMoreFounder.fullBio || readMoreFounder.bio || fallbackBio).split('\n').map((paragraph, idx) => (
                        paragraph.trim() ? <p key={idx}>{paragraph}</p> : null
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </motion.div>
        </div>
      )}
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>

        {/* Hero */}
        <FadeUp className="flex flex-col items-center text-center w-full">
          <h2 className="t-body font-medium uppercase tracking-widest mb-6 font-primary" style={{ color: palette.primary }}>{SITE_SETTINGS?.teamPage?.pageLabel || "The Team"}</h2>
          <h1 className="t-display font-light mb-24 tracking-tight">{renderWithItalics(SITE_SETTINGS?.teamPage?.heroTitle || "The minds behind the magic.")}</h1>
        </FadeUp>

        {/* Leadership Section — any number of founders, each rendered the same way */}
        {founders.length > 0 && (
          <FadeUp className="mb-32">
            <div className="flex flex-col gap-16 w-full max-w-[1050px] mx-auto">
              {founders.map((founder, i) => {
                const masterMatch = TEAM_MEMBERS_MASTER.find(m => m.id === founder.id)
                  || TEAM_MEMBERS_MASTER.find(m => m.name === founder.name)
                  || TEAM_MEMBERS_MASTER[0]; // Fallback to first dummy founder

                const founderImage = (typeof founder.image === 'string' && founder.image.trim() !== '')
                  ? founder.image
                  : TRANSPARENT_PIXEL;
                
                const linkedinUrl = founder.linkedin || masterMatch?.linkedin;
                const founderBio = founder.bio || masterMatch?.bio || "A visionary leader dedicated to innovation and strategic growth.";

                return (
                  <div 
                    key={founder.id || i} 
                    className="flex flex-col lg:flex-row items-stretch gap-8 lg:gap-16 w-full rounded-[40px] border border-white/10 p-4 lg:p-6 overflow-hidden shadow-2xl group cursor-pointer relative"
                    style={{ backgroundColor: '#282a5f' }}
                  >
                    {/* Left Image with Hover Effects */}
                    <div
                      className="w-full max-w-[400px] lg:w-[45%] shrink-0 overflow-hidden rounded-[24px] relative bg-[#0a0a0a] mx-auto lg:mx-0"
                      style={{ aspectRatio: '3 / 4' }}
                    >
                      <img
                        src={founderImage}
                        alt={founder.name || "Leadership"}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[1000ms] ease-[0.25,1,0.5,1] group-hover:scale-105"
                        style={{ objectPosition: 'center 20%' }}
                      />
                      {/* Official LinkedIn Logo Overlay */}
                      {linkedinUrl && (
                        <a
                          href={linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute top-6 right-6 z-20 w-12 h-12 rounded-full bg-[#0077b5] flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-[700ms] ease-out hover:scale-110 hover:bg-[#005582] translate-y-4 group-hover:translate-y-0 shadow-lg"
                        >
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                          </svg>
                        </a>
                      )}
                    </div>

                    {/* Right Content */}
                    <div className="w-full lg:flex-1 flex flex-col justify-center p-4 lg:p-8 lg:pr-16 relative z-10">
                      <StaggerGroup className="relative z-10 h-full flex flex-col justify-center">
                        <StaggerItem>
                          <span className="font-secondary t-body tracking-wide uppercase block mb-4" style={{ color: palette.primary }}>{founder.role || "Chief Executive Officer"}</span>
                        </StaggerItem>
                        <StaggerItem>
                          <h3 className="t-display mb-6">{founder.name || "Founder Name"}</h3>
                        </StaggerItem>
                        {founderBio && (
                          <StaggerItem>
                            <p className="t-body text-white/60 max-w-lg leading-snug whitespace-pre-wrap mb-4">
                              {founderBio}
                            </p>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setReadMoreFounder(founder);
                              }}
                              className="group/readmore mt-2 inline-flex w-fit items-center gap-3 rounded-full border border-cyan-300/25 bg-cyan-300/[0.08] px-5 py-2.5 font-secondary text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.24em] text-cyan-200 shadow-[0_0_28px_rgba(34,211,238,0.12)] transition-all duration-300 hover:border-cyan-200/60 hover:bg-cyan-300/[0.14] hover:text-white self-start"
                            >
                              <span>READ MORE</span>
                              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/readmore:translate-x-1" />
                            </button>
                          </StaggerItem>
                        )}
                      </StaggerGroup>
                    </div>
                  </div>
                );
              })}
            </div>
          </FadeUp>
        )}

        {/* Core House Label */}
        {coreHouseMembers.length > 0 && (
          <>
            <FadeUp className="flex flex-col items-center text-center w-full">
              <h3 className="t-display font-light mb-12">{SITE_SETTINGS?.teamPage?.coreHouseLabel || "The Core House"}</h3>
            </FadeUp>

            {/* ── CORE HOUSE GRID (4-column on desktop, 2-column on mobile) ── */}
            <div className="w-full mb-32">
              {(() => {
                const rows = [];
                let i = 0;
                
                while (i < coreHouseMembers.length) {
                  const rowSize = 4;
                  rows.push({
                    items: coreHouseMembers.slice(i, i + rowSize),
                    isRowOf4: true
                  });
                  i += rowSize;
                }

                let globalCounter = 0;

                return rows.map((row, rowIndex) => {
                  const isLastRow = rowIndex === rows.length - 1;
                  const isPartialRow = row.items.length < 4;
                  
                  return (
                    <div 
                      key={rowIndex} 
                      className={`w-full ${isLastRow ? 'mb-0' : 'mb-12'}`}
                    >
                      {isPartialRow ? (
                        <div className="flex flex-wrap justify-center gap-x-4 md:gap-x-6 gap-y-12 items-start w-full">
                          {row.items.map((member, idx) => {
                            globalCounter++;
                            return (
                              <div 
                                key={member.id || idx} 
                                className={`w-[calc(50%-0.5rem)] md:w-[calc(25%-1.125rem)] ${colOffsets4[idx] ? 'md:mt-[60px]' : ''}`}
                              >
                                <JollyCard member={member} colIndex={idx} globalIndex={globalCounter} />
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-x-4 md:gap-x-6 gap-y-12 items-start md:grid-cols-4">
                          {row.items.map((member, idx) => {
                            globalCounter++;
                            return (
                              <div key={member.id || idx} className={colOffsets4[idx] ? 'md:mt-[60px]' : ''}>
                                <JollyCard member={member} colIndex={idx} globalIndex={globalCounter} />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </>
        )}

        {/* Our Culture */}
        <FadeUp className="border border-white/10 rounded-[32px] p-8 md:p-16 mb-32 w-full" >
          <h3 className="t-display font-light mb-10 text-center">{SITE_SETTINGS?.teamPage?.cultureTitle || "Our Culture"}</h3>
          <StaggerGroup className="grid md:grid-cols-3 gap-8 w-full">
            <StaggerItem className="text-center">
              <div className="w-12 h-12 rounded-full mx-auto mb-6 flex items-center justify-center bg-white/5"><Globe className="w-5 h-5 text-white/70" /></div>
              <h4 className="t-body font-primary font-medium text-white mb-3">{SITE_SETTINGS?.teamPage?.cultureItems?.[0]?.title || "No Silos"}</h4>
              <p className="t-body text-white/50">{SITE_SETTINGS?.teamPage?.cultureItems?.[0]?.description || "Strategy, design, and execution sit at the same table. We believe in cross-pollination of ideas."}</p>
            </StaggerItem>
            <StaggerItem className="text-center">
              <div className="w-12 h-12 rounded-full mx-auto mb-6 flex items-center justify-center bg-white/5"><Zap className="w-5 h-5 text-white/70" /></div>
              <h4 className="t-body font-primary font-medium text-white mb-3">{SITE_SETTINGS?.teamPage?.cultureItems?.[1]?.title || "Creator-First"}</h4>
              <p className="t-body text-white/50">{SITE_SETTINGS?.teamPage?.cultureItems?.[1]?.description || "We empower our team to take ownership, innovate fearlessly, and challenge the status quo."}</p>
            </StaggerItem>
            <StaggerItem className="text-center">
              <div className="w-12 h-12 rounded-full mx-auto mb-6 flex items-center justify-center bg-white/5"><BookOpen className="w-5 h-5 text-white/70" /></div>
              <h4 className="t-body font-primary font-medium text-white mb-3">{SITE_SETTINGS?.teamPage?.cultureItems?.[2]?.title || "Continuous Learning"}</h4>
              <p className="t-body text-white/50">{SITE_SETTINGS?.teamPage?.cultureItems?.[2]?.description || "In a world driven by rapid innovation, we are perpetual students of science, art, and human behavior."}</p>
            </StaggerItem>
          </StaggerGroup>
        </FadeUp>

        {/* Join the House CTA */}
        <FadeUp className="text-center pt-32 pb-16 border-t border-white/10 w-full flex flex-col items-center">
          <div className="w-3 h-3 rounded-full bg-[#FDE68A] mb-8 shadow-[0_0_20px_#FDE68A]" />
          <h3 className="t-display font-light mb-6 text-white">{SITE_SETTINGS?.teamPage?.joinTitle || "Want to join the House?"}</h3>
          <p className="t-body text-white/50 mb-10 max-w-2xl mx-auto">{SITE_SETTINGS?.teamPage?.joinSubtext || "We are always looking for visionary strategists and artists."}</p>
          <button
            onClick={() => setShowCareers(true)}
            className="px-8 py-3 rounded-[12px] border border-white/10 bg-white/[0.02] hover:bg-white/[0.08] transition-all text-white t-body font-medium font-secondary"
          >
            {SITE_SETTINGS?.teamPage?.joinButton || "View Open Roles"}
          </button>
        </FadeUp>
        <AnimatePresence>
          {showCareers && <CareersModal onClose={() => setShowCareers(false)} formDataSettings={finalSettings.forms} />}
        </AnimatePresence>

      </div>
    </div>
  );
};

const MethodPage = ({ navigate }) => {
  const { SITE_SETTINGS, FRAMEWORK } = useContext(GlobalContext);
  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>

        {/* Section 1: Hero */}
        <FadeUp>
          <h2 className="t-body font-medium uppercase tracking-widest mb-6 font-primary" style={{ color: palette.primary }}>{SITE_SETTINGS?.methodPage?.pageLabel || "The PBH Method"}</h2>
          <h1 className="t-display font-light mb-24 tracking-tight max-w-4xl">{renderWithItalics(SITE_SETTINGS?.methodPage?.heroTitle || "The blueprint for *breakthrough brands.*")}</h1>
        </FadeUp>

        {/* Section 2: Traditional vs PBH */}
        <FadeUp className="grid md:grid-cols-2 gap-8 w-full mb-32">
          <div className="border border-white/5 rounded-[24px] p-10 relative overflow-hidden w-full" style={{ backgroundColor: palette.panel }}>
            <h3 className="text-white/40 t-body tracking-widest uppercase mb-8 font-primary">{SITE_SETTINGS?.methodPage?.traditionalTitle || "The Traditional Model"}</h3>
            <ul className="space-y-6 font-secondary">
              <li className="flex gap-4 text-white/50 font-light t-body"><X className="w-5 h-5 shrink-0 text-red-500/50 mt-0.5" /> <span>{SITE_SETTINGS?.methodPage?.traditionalModel?.[0] || "Execution disconnected from core business objectives."}</span></li>
              <li className="flex gap-4 text-white/50 font-light t-body"><X className="w-5 h-5 shrink-0 text-red-500/50 mt-0.5" /> <span>{SITE_SETTINGS?.methodPage?.traditionalModel?.[1] || "Short-term aesthetic fixes over long-term systems."}</span></li>
              <li className="flex gap-4 text-white/50 font-light t-body"><X className="w-5 h-5 shrink-0 text-red-500/50 mt-0.5" /> <span>{SITE_SETTINGS?.methodPage?.traditionalModel?.[2] || "Disjointed touchpoints that dilute brand potential."}</span></li>
            </ul>
          </div>
          <div className="border rounded-[24px] p-10 relative overflow-hidden w-full" style={{ background: `linear-gradient(to bottom right, ${hexToRgba(palette.primary, 0.1)}, transparent)`, borderColor: hexToRgba(palette.primary, 0.2) }}>
            <h3 className="t-body tracking-widest uppercase mb-8 font-medium relative z-10 font-primary" style={{ color: palette.primary }}>{SITE_SETTINGS?.methodPage?.pbhMethodTitle || "The PBH Method"}</h3>
            <ul className="space-y-6 relative z-10 font-secondary">
              <li className="flex gap-4 text-white/90 font-light t-body"><Check className="w-5 h-5 shrink-0 mt-0.5" style={{ color: palette.primary }} /> <span>{SITE_SETTINGS?.methodPage?.pbhMethod?.[0] || "Mapping the root business gap before designing anything."}</span></li>
              <li className="flex gap-4 text-white/90 font-light t-body"><Check className="w-5 h-5 shrink-0 mt-0.5" style={{ color: palette.primary }} /> <span>{SITE_SETTINGS?.methodPage?.pbhMethod?.[1] || "Modular scoping based on exact strategic requirements."}</span></li>
              <li className="flex gap-4 text-white/90 font-light t-body"><Check className="w-5 h-5 shrink-0 mt-0.5" style={{ color: palette.primary }} /> <span>{SITE_SETTINGS?.methodPage?.pbhMethod?.[2] || "Building connected systems where strategy dictates execution."}</span></li>
            </ul>
          </div>
        </FadeUp>

        {/* Section 3: The 4 Steps */}
        <FadeUp><h3 className="t-display font-light mb-16 text-center">{SITE_SETTINGS?.frameworkHeader || "Our 4-Step Framework"}</h3></FadeUp>
        <StaggerGroup className="space-y-24 mb-32 w-full">
          {FRAMEWORK.map((s, i) => (
            <StaggerItem key={i}>
              <div className="grid md:grid-cols-12 gap-8 border-t border-white/5 pt-12 relative w-full">
                <div className="absolute top-0 left-0 w-1/4 h-[1px]"  />
                <div className="md:col-span-1 t-display italic text-white/30">0{s.stepNumber}</div>
                <div className="md:col-span-6 pr-8">
                  <h3 className="t-display font-light mb-4">{s.title}</h3>
                  <p className="t-body text-white/50 max-w-2xl">{s.description}</p>
                </div>
                <div className="md:col-span-5 md:pl-12 md:border-l border-white/5 mt-6 md:mt-0">
                  <h4 className="t-body font-medium text-white/30 uppercase tracking-widest mb-6 font-primary">Key Outputs</h4>
                  <ul className="space-y-3 font-secondary">
                    {s.outputs?.map((out, j) => <li key={j} className="flex items-center gap-3 text-white/70 font-light t-body bg-white/[0.02] border border-white/5 px-4 py-3 rounded-[8px]"><Check className="w-4 h-4 shrink-0" style={{ color: palette.accent }} /> {out}</li>)}
                  </ul>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Section 4: The SciArt Application */}
        <FadeUp className="border border-white/10 rounded-[24px] p-12 mb-32 text-center w-full" style={{ backgroundColor: palette.panel }}>
          <h3 className="t-display font-light mb-6">{SITE_SETTINGS?.methodPage?.appliedSciArtTitle || "Applied SciArt"}</h3>
          <p className="t-body text-white/60">
            {SITE_SETTINGS?.methodPage?.appliedSciArtText || "Throughout every step of this method, we apply the SciArt filter. Does the strategy hold up to logical scrutiny (Science)? Does the execution evoke the right human emotion (Art)? If an output fails either test, it does not leave the House."}
          </p>
        </FadeUp>

        {/* Section 5: Timeline Overview */}
        <FadeUp><h3 className="t-display font-light mb-12 text-center">{SITE_SETTINGS?.timelineHeader || "Typical Engagement Timeline"}</h3></FadeUp>
        <StaggerGroup className="grid md:grid-cols-4 gap-4 mb-32 w-full">
          {[
            { phase: "Weeks 1-2", focus: "Discovery & Alignment", color: palette.primary },
            { phase: "Weeks 3-4", focus: "Strategy & Narrative", color: palette.blue },
            { phase: "Weeks 5-7", focus: "Design & Systems", color: palette.purple },
            { phase: "Week 8+", focus: "Handoff & Execution", color: palette.accent }
          ].map((t, idx) => (
            <StaggerItem key={idx}>
              <div className="p-6 border border-white/5 rounded-[16px] text-center h-full w-full" style={{ backgroundColor: palette.bgDeep }}>
                <div className="t-body uppercase tracking-widest mb-3 font-primary font-medium" style={{ color: t.color }}>{t.phase}</div>
                <div className="text-white font-secondary font-light">{t.focus}</div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Section 6: Final CTA */}
        <FadeUp className="pt-16 border-t border-white/10 text-center w-full">
          <h2 className="t-display font-light mb-8">{SITE_SETTINGS?.methodPage?.finalCTA || "Experience the method yourself."}</h2>
          <PremiumButton onClick={() => navigate('build-my-brand-blueprint')}>{BRAND_BLUEPRINT_CTA}</PremiumButton>
        </FadeUp>
      </div>
    </div>
  )
};

const ServicesPage = ({ navigate }) => {
  const { SITE_SETTINGS, ROUTES_INFO, CASE_STUDIES } = useContext(GlobalContext);
  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>
        <RevealText><h1 className="t-display font-light mb-6 tracking-tight max-w-4xl whitespace-pre-wrap">{renderWithItalics(SITE_SETTINGS?.servicesHeader || "Three strategic routes.\n*One connected brand system.*")}</h1></RevealText>
        <FadeUp><p className="t-body text-white/50 mb-24 max-w-3xl">{SITE_SETTINGS?.servicesSubtext || "PBH services are not isolated offerings. They are designed as connected routes that help brands move from clarity to communication to execution."}</p></FadeUp>

        <StaggerGroup className="grid gap-12 mb-32 w-full">
          {Object.values(ROUTES_INFO).map((route, i) => {
            const rColor = palette[route.type] || palette.primary;
            return (
              <StaggerItem key={route.id}>
                <SpotlightCard className="rounded-[32px] w-full">
                  <div className="border rounded-[32px] p-10 md:p-16 flex flex-col lg:flex-row gap-12 lg:gap-16 transition-colors w-full relative overflow-hidden" style={{ backgroundColor: palette.lightBlue, borderColor: hexToRgba(palette.primary, 0.15) }}>
                    <div className="lg:w-5/12 flex flex-col">
                      <div className="w-20 h-20 rounded-[20px] flex items-center justify-center mb-8 lg:mb-10 shadow-lg shrink-0" style={{ backgroundColor: rColor, color: 'white' }}>{route.icon}</div>
                      <h3 className="t-display font-light mb-4 lg:mb-6" style={{ color: palette.bgDeep }}>{route.title}</h3>
                      <p className="t-body mb-8 lg:mb-10 max-w-md" style={{ color: hexToRgba(palette.bgDeep, 0.7) }}>{route.desc}</p>

                      <div className="mt-auto pt-4 border-t border-black/10 lg:border-none lg:pt-0">
                        <PremiumButton variant="ghost" onClick={() => navigate(`service-modal/${route.id.toLowerCase()}`)} className="px-0 py-0 hover:bg-transparent group font-secondary t-body" style={{ color: palette.bgDeep }}>{SITE_SETTINGS?.servicesExploreButton || "Explore Route Details"} <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-2 transition-transform" /></PremiumButton>
                      </div>
                    </div>

                    <div className="lg:w-7/12 flex flex-col gap-10 font-secondary">
                      <div>
                        <h4 className="t-body font-medium uppercase tracking-widest mb-6 font-primary flex items-center gap-3" style={{ color: hexToRgba(palette.bgDeep, 0.6) }}><Layers className="w-4 h-4" /> Core Line Items</h4>
                        <ul className="grid sm:grid-cols-2 gap-4">
                          {route.lineItems.map(li => (
                            <li key={li.id} className="t-body font-medium flex items-start gap-3 border p-5 rounded-[16px] shadow-sm" style={{ backgroundColor: hexToRgba(palette.bgDeep, 0.02), borderColor: hexToRgba(palette.bgDeep, 0.05), color: palette.bgDeep }}>
                              <Check className="w-5 h-5 shrink-0 mt-[2px]" style={{ color: rColor }} />
                              <span className="leading-snug">{li.name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border rounded-[24px] p-8 flex flex-col h-full relative overflow-hidden mt-auto shadow-inner" style={{ backgroundColor: hexToRgba(palette.bgDeep, 0.03), borderColor: hexToRgba(palette.bgDeep, 0.05) }}>
                        <h4 className="t-body font-medium uppercase tracking-widest mb-4 font-primary flex items-center gap-3 relative z-10" style={{ color: hexToRgba(palette.bgDeep, 0.6) }}><Target className="w-4 h-4" /> Best For</h4>
                        <p className="t-body relative z-10" style={{ color: hexToRgba(palette.bgDeep, 0.8) }}>{route.bestFor}</p>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            )
          })}
        </StaggerGroup>

        {/* FAQ for Services */}
        <div className="w-full border-t border-white/10 pt-16 mb-24">
          <FadeUp><h3 className="t-display font-light mb-8 text-center">{SITE_SETTINGS?.serviceFaqs?.title || "Service FAQs"}</h3></FadeUp>
          <div className="w-full max-w-4xl mx-auto px-4">
            <details className="group border-b border-white/10 py-6 relative z-10 pointer-events-auto">
              <summary className="font-secondary text-[20px] md:text-[24px] font-light text-white cursor-pointer list-none flex justify-between items-center pr-4">
                {SITE_SETTINGS?.serviceFaqs?.[0]?.question || "Can we choose just one deliverable?"}
                <span className="transition-transform duration-300 group-open:rotate-180 text-white/50">
                  <ChevronDown className="w-5 h-5 text-white/40 flex-shrink-0" />
                </span>
              </summary>
              <div className="pt-6 t-body text-white/60 max-w-3xl pr-12">
                <p>{SITE_SETTINGS?.serviceFaqs?.[0]?.answer || "We strongly recommend going through our assessment first. If a single deliverable solves the root problem, yes. If not, we will recommend a connected system."}</p>
              </div>
            </details>
            <details className="group border-b border-white/10 py-6 relative z-10 pointer-events-auto">
              <summary className="font-secondary text-[20px] md:text-[24px] font-light text-white cursor-pointer list-none flex justify-between items-center pr-4">
                {SITE_SETTINGS?.serviceFaqs?.[1]?.question || "How do we know which route is right for us?"}
                <span className="transition-transform duration-300 group-open:rotate-180 text-white/50">
                  <ChevronDown className="w-5 h-5 text-white/40 flex-shrink-0" />
                </span>
              </summary>
              <div className="pt-6 t-body text-white/60 max-w-3xl pr-12">
                <p>{SITE_SETTINGS?.serviceFaqs?.[1]?.answer || 'You don\'t need to guess. Use our "Build My Brand Blueprint" tool, and our strategic engine will diagnose your gaps and assign the perfect route automatically.'}</p>
              </div>
            </details>
          </div>
        </div>

        <FadeUp className="text-center w-full">
          <PremiumButton onClick={() => navigate('build-my-brand-blueprint')} className="px-12 py-5 t-body">{BRAND_BLUEPRINT_CTA}</PremiumButton>
        </FadeUp>
      </div>
    </div>
  )
};

const ServiceDetailPage = ({ navigate, routeId }) => {
  const { ROUTES_INFO, DELIVERABLES_MASTER } = useContext(GlobalContext);
  const route = ROUTES_INFO[routeId?.toUpperCase()] 
    || Object.values(ROUTES_INFO).find(r => r.id.toLowerCase() === routeId?.toLowerCase() || r.title.toLowerCase().replace(/[^a-z0-9]/g, '').includes(routeId?.toLowerCase().replace(/[^a-z0-9]/g, ''))) 
    || ROUTES_INFO['BB'];
  const rColor = palette[route.type] || palette.primary;
  const serviceArtwork = serviceArtworkByRoute[route.id];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [routeId]);

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('services')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Services</button>
        <div className="mb-16 grid gap-12 min-[1500px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] min-[1500px]:items-center">
          {serviceArtwork && (
            <div className="pointer-events-none relative block min-h-[300px] md:min-h-[450px] min-[1500px]:min-h-[620px] select-none">
              <div className="absolute left-1/2 top-1/2 h-[132%] w-[132%] max-w-[920px] -translate-x-1/2 -translate-y-1/2">
                <motion.div
                  aria-hidden="true"
                  className="h-full w-full rounded-full blur-[60px] md:blur-[88px]"
                  style={{ background: 'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.9) 24%, rgba(210,224,255,0.66) 48%, rgba(190,210,255,0.34) 70%, transparent 90%)', mixBlendMode: 'screen' }}
                  animate={{ x: [0, 8, -5, 0], y: [0, -5, 4, 0], scale: [1, 1.06, 0.99, 1], opacity: [0.88, 1, 0.78, 0.88] }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
              <img
                src={serviceArtwork}
                alt=""
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 z-10 w-[90vw] max-w-[320px] md:max-w-[450px] min-[1500px]:w-[38vw] min-[1500px]:max-w-[700px] -translate-x-1/2 -translate-y-1/2 opacity-95"
              />
            </div>
          )}
          <div className="min-[1500px]:justify-self-end min-[1500px]:w-full min-[1500px]:max-w-[820px]">
            <FadeUp>
              <h1 className="t-display font-light mb-6 tracking-tight text-white">{route.title}</h1>
              <p className="t-body text-white/50 mb-12 max-w-3xl">{route.desc}</p>
            </FadeUp>

            <FadeUp className="bg-white/[0.03] border border-white/10 rounded-[24px] p-8 max-w-4xl relative overflow-hidden shadow-inner">
              <div className="absolute top-0 right-0 w-64 h-64 blur-[80px] opacity-10 pointer-events-none" style={{ backgroundColor: rColor }} />
              <h4 className="t-body font-medium text-white/40 uppercase tracking-widest mb-4 font-primary flex items-center gap-3 relative z-10"><Target className="w-5 h-5" /> Best For</h4>
              <p className="t-body text-white/90 relative z-10">{route.bestFor}</p>
            </FadeUp>
          </div>
        </div>

        <FadeUp><h3 className="t-display font-light mb-10 border-b border-white/10 pb-6 text-white">What's Included</h3></FadeUp>
        <StaggerGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20 w-full">
          {route.lineItems.map((li, i) => (
            <StaggerItem key={li.id}>
              <div className="border border-white/5 rounded-[24px] p-8 h-full w-full bg-white/[0.02] hover:bg-white/[0.04] transition-colors shadow-lg">
                <h4 className="t-body font-primary font-medium mb-8 text-white">{li.name}</h4>
                <ul className="space-y-4 font-secondary">
                  {DELIVERABLES_MASTER.filter(d => d.lineItem === li.id).map(d => (
                    <li key={d.id} className="t-body font-light text-white/80 flex items-start gap-3"><Check className="w-5 h-5 shrink-0 mt-[2px]" style={{ color: rColor }} /> <span className="leading-snug">{d.name}</span></li>
                  ))}
                </ul>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <FadeUp className="border border-white/10 rounded-[24px] p-6 pb-8 sm:p-10 md:p-12 text-center w-full relative overflow-hidden" >
          <div className="absolute top-0 right-0 w-64 h-64 blur-[100px] opacity-20 pointer-events-none" style={{ backgroundColor: rColor }} />
          <h2 className="t-display font-light mb-6 relative z-10 text-white">Find the right scope for your breakthrough.</h2>
          <PremiumButton onClick={() => navigate('build-my-brand-blueprint')} className="relative z-10">{BRAND_BLUEPRINT_CTA}</PremiumButton>
        </FadeUp>
      </div>
    </div>
  );
};

const JournalArticleMedia = ({ article, className = '', iconClassName = 'w-24 h-24 text-white/5', imageClassName = 'absolute inset-0 h-full w-full object-cover' }) => {
  const { media: allowExternalMedia } = useConsent();
  const media = article?.heroMedia;
  const isVideo = media?.mediaType === 'video' && media?.videoUrl && (!isExternalMedia(media.videoUrl) || allowExternalMedia);
  const imageUrl = (!isExternalMedia(media?.imageUrl) || allowExternalMedia) ? media?.imageUrl : undefined;
  const alt = media?.alt || article?.title || 'Journal article media';

  return (
    <div className={`relative bg-[#05050A] ${className}`}>
      {isVideo ? (
        <video
          src={media.videoUrl}
          className={`${imageClassName} transition-transform duration-1000 ease-out`}
          autoPlay
          muted
          loop
          playsInline
          aria-label={alt}
        />
      ) : imageUrl ? (
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`${imageClassName} transition-transform duration-1000 ease-out`}
        />
      ) : (
        <>
          <div className="absolute inset-0 opacity-30 mix-blend-screen" />
          <div className="absolute inset-0 flex items-center justify-center">
            <BookOpen className={iconClassName} />
          </div>
        </>
      )}
    </div>
  );
};

const ServiceModal = ({ navigate, routeId, onClose }) => {
  const { ROUTES_INFO } = useContext(GlobalContext);
  const route = ROUTES_INFO[routeId?.toUpperCase()] 
    || Object.values(ROUTES_INFO).find(r => r.id.toLowerCase() === routeId?.toLowerCase() || r.title.toLowerCase().replace(/[^a-z0-9]/g, '').includes(routeId?.toLowerCase().replace(/[^a-z0-9]/g, ''))) 
    || ROUTES_INFO['BB'];
  const rColor = palette[route.type] || palette.primary;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className="fixed inset-0 z-[100000] flex items-end md:items-center justify-center p-0 md:p-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full md:max-w-5xl max-h-[92vh] md:max-h-[90vh] overflow-y-auto rounded-t-[28px] rounded-b-none md:rounded-[32px] border border-white/10 border-b-0 md:border-b relative custom-scrollbar text-left shadow-[0_-20px_60px_rgba(0,0,0,0.6)] md:shadow-[0_50px_100px_rgba(0,0,0,0.8)] bg-gradient-to-b"
        style={{ backgroundColor: palette.bgDeep, backgroundImage: `linear-gradient(180deg, ${palette.panel}, ${palette.bgDeep})` }}
      >
        {/* Mobile drag handle */}
        <div className="md:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
        <div className="sticky top-0 right-0 w-full flex justify-end px-4 py-3 md:p-6 z-50 pointer-events-none">
          <button onClick={onClose} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all pointer-events-auto border border-white/10 shadow-lg">
            <X className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>

        <div className="px-5 md:px-16 pb-16 -mt-6 md:-mt-8 relative z-10">
          <div className="w-20 h-20 rounded-[20px] flex items-center justify-center mb-10 shadow-lg" style={{ backgroundColor: rColor, color: palette.bgDeep }}>{route.icon}</div>
          <h2 className="t-display font-light mb-6 tracking-tight text-white">{route.title}</h2>
          <p className="t-body text-white/50 mb-12 max-w-3xl">{route.desc}</p>

          <div className="bg-white/[0.03] border border-white/10 rounded-[24px] p-8 mb-16 max-w-4xl relative overflow-hidden shadow-inner">
            <div className="absolute top-0 right-0 w-64 h-64 blur-[80px] opacity-10 pointer-events-none" style={{ backgroundColor: rColor }} />
            <h4 className="t-body font-medium text-white/40 uppercase tracking-widest mb-4 font-primary flex items-center gap-3 relative z-10"><Target className="w-5 h-5" /> Best For</h4>
            <p className="t-body text-white/90 relative z-10">{route.bestFor}</p>
          </div>

          <h3 className="t-display font-light mb-10 border-b border-white/10 pb-6 text-white">What's Included</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20 w-full">
            {route.lineItems.map((li, i) => (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }} key={li.id} className="border border-white/5 rounded-[24px] p-8 h-full w-full bg-white/[0.02] hover:bg-white/[0.04] transition-colors shadow-lg">
                <h4 className="t-body font-primary font-medium mb-8 text-white">{li.name}</h4>
                <ul className="space-y-4 font-secondary">
                  {DELIVERABLES_MASTER.filter(d => d.lineItem === li.id).map(d => (
                    <li key={d.id} className="t-body font-light text-white/80 flex items-start gap-3"><Check className="w-5 h-5 shrink-0 mt-[2px]" style={{ color: rColor }} /> <span className="leading-snug">{d.name}</span></li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="border border-white/10 rounded-[24px] p-6 pb-8 sm:p-10 md:p-12 text-center w-full relative overflow-hidden" >
            <div className="absolute top-0 right-0 w-64 h-64 blur-[100px] opacity-20 pointer-events-none" style={{ backgroundColor: rColor }} />
            <h2 className="t-display font-light mb-6 relative z-10 text-white">Find the right scope for your breakthrough.</h2>
            <PremiumButton onClick={() => { onClose(); navigate('build-my-brand-blueprint'); }} className="relative z-10">{BRAND_BLUEPRINT_CTA}</PremiumButton>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

const WorkCaseStudyCard = ({ cs, thumbnailMediaProps, navigate, i }) => {
  const [isMobileHovered, setIsMobileHovered] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-20% 0px -20% 0px", once: false });

  useEffect(() => {
    let timer;
    if (window.innerWidth < 1024) {
      if (isInView) {
        setIsMobileHovered(true);
        timer = setTimeout(() => {
          setIsMobileHovered(false);
        }, 2500);
      } else {
        setIsMobileHovered(false);
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isInView]);

  const visibleTags = getVisibleCaseStudyTags(cs);

  return (
    <StaggerItem className="w-full">
      <div ref={ref} data-pbh-copy-ignore onClick={(e) => {
        navigate('work/' + cs.id);
      }} className="group relative border border-white/10 rounded-[24px] overflow-hidden cursor-pointer w-full aspect-[4/3] bg-[#0a0a0a] shadow-2xl transition-all duration-700 hover:border-white/30">

        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          {(cs.bannerVideo || cs.fullStory?.heroVideo || cs.bannerImage || cs.fullStory?.heroImg || cs.imageUrl) ? (
            <CaseStudyMedia
              src={cs.bannerVideo || cs.fullStory?.heroVideo || cs.bannerImage || cs.fullStory?.heroImg || cs.imageUrl}
              alt={cs.client}
              className={thumbnailMediaProps.className}
              style={thumbnailMediaProps.style}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-primary italic text-white/10 t-display">{cs.client ? cs.client.split(' ')[0] : 'Work'}</span>
            </div>
          )}
        </div>

        {/* Hover panel — clipping wrapper ensures nothing exceeds the card */}
        <div className="absolute inset-0 z-10 overflow-hidden pointer-events-auto lg:pointer-events-none lg:group-hover:pointer-events-auto">
          <div className={`absolute inset-x-0 bottom-0 transition-transform duration-500 ease-[0.16,1,0.3,1] ${isMobileHovered ? 'translate-y-0' : 'translate-y-full'} lg:translate-y-full lg:group-hover:translate-y-0`}>
            <div className="bg-gradient-to-t from-black/90 via-black/70 to-transparent backdrop-blur-xl px-5 py-4 text-left">
              <h3 className="font-primary text-white t-body font-semibold leading-snug mb-0.5 drop-shadow-md">{cs.client}</h3>
              {(cs.preview || cs.challenge) && (
                <p className="t-body font-secondary text-white/60 mb-2 line-clamp-1">{cs.preview || cs.challenge}</p>
              )}
              {visibleTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {visibleTags.slice(0, 2).map(t => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full border border-white/25 bg-white/10 text-white/75 t-label font-secondary tracking-wide uppercase backdrop-blur-sm">
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <span onClick={(e) => {
                if (window.innerWidth < 1024) {
                  e.stopPropagation();
                  navigate('work/' + cs.id);
                }
              }} className="inline-block px-4 py-1.5 rounded-full bg-[#F5C518]/90 text-black t-label font-semibold font-secondary shadow-[0_4px_20px_rgba(245,197,24,0.3)] cursor-pointer">
                View Case Study
              </span>
            </div>
          </div>
        </div>

      </div>
    </StaggerItem>
  );
};

const WorkPage = ({ navigate }) => {
  const { SITE_SETTINGS, CASE_STUDIES, CASE_STUDIES_LOADING } = useContext(GlobalContext);
  const [activeMobileCard, setActiveMobileCard] = useState(null);
  const [activeWorkFilter, setActiveWorkFilter] = useState('all');
  const caseStudies = [
    ...CASE_STUDIES
  ];
  const filteredCaseStudies = activeWorkFilter === 'all'
    ? caseStudies
    : caseStudies.filter((caseStudy) => getCaseStudyWorkCategory(caseStudy) === activeWorkFilter);
  const featuredCaseStudy = filteredCaseStudies[0];
  const gridCaseStudies = filteredCaseStudies.slice(1);
  const featuredIsCreatorsConnect = isCreatorsConnectCaseStudy(featuredCaseStudy);

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>
        <RevealText><h1 className="t-display mb-6 whitespace-pre-wrap">{renderWithItalics(SITE_SETTINGS?.workPageHeader || "Our Work.")}</h1></RevealText>
        <FadeUp><p className="t-body text-white/60 mb-16 max-w-3xl">{SITE_SETTINGS?.workPageSubtext || "Case studies and full visual archive proving our thinking across strategy, identity, and campaigns."}</p></FadeUp>

        {CASE_STUDIES_LOADING ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
          </div>
        ) : (
        <>

        {/* Featured Case Study Hero */}
        {featuredCaseStudy && (
        <FadeUp delay={0.1} className="mb-24 w-full">
          <div data-pbh-copy-ignore onClick={() => navigate('work/' + featuredCaseStudy.id)} className="group relative border border-white/10 rounded-[32px] overflow-hidden flex flex-col lg:flex-row h-auto lg:h-[500px] cursor-pointer w-full shadow-2xl transition-all duration-700 hover:border-white/30" style={{ backgroundColor: palette.panel }}>
            <div className={`w-full lg:w-[55%] shrink-0 relative overflow-hidden ${featuredIsCreatorsConnect ? 'bg-[#f7f4ff]' : 'bg-[#0a0a0a]'}`}>
              {(featuredCaseStudy.bannerVideo || featuredCaseStudy.fullStory?.heroVideo || featuredCaseStudy.bannerImage || featuredCaseStudy.fullStory?.heroImg || featuredCaseStudy.imageUrl) ? (
                <CaseStudyMedia 
                  src={featuredCaseStudy.bannerVideo || featuredCaseStudy.fullStory?.heroVideo || featuredCaseStudy.bannerImage || featuredCaseStudy.fullStory?.heroImg || featuredCaseStudy.imageUrl} 
                  alt={featuredCaseStudy.client} 
                  className={`w-full h-full min-h-[350px] transition-transform duration-1000 ease-out ${featuredIsCreatorsConnect ? 'object-contain' : 'object-cover group-hover:scale-105'}`}
                  style={
                    isSnowLeopardCaseStudy(featuredCaseStudy)
                      ? { objectPosition: '14% center' }
                      : featuredIsCreatorsConnect
                        ? { objectPosition: 'center center' }
                        : undefined
                  }
                />
              ) : (
                <>
                  <div className="absolute inset-0 opacity-30 mix-blend-screen transition-transform duration-1000 ease-out group-hover:scale-105"  />
                  <div className="absolute inset-0 flex items-center justify-center"><span className="t-display italic text-white/10">{featuredCaseStudy.client ? featuredCaseStudy.client.split(' ')[0] : 'Work'}</span></div>
                </>
              )}
            </div>
            <div className="w-full lg:w-[45%] p-8 lg:p-12 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-white/5">
              <span className="font-secondary t-body tracking-wide uppercase block mb-4" style={{ color: palette.primary }}>Featured Case Study • {featuredCaseStudy.sector}</span>
              <h3 className="t-display mb-6">{featuredCaseStudy.client}</h3>
              <p className="t-body text-white/60 mb-10 pb-1 max-w-lg leading-relaxed line-clamp-4">{featuredCaseStudy.challenge}</p>
              <div className="flex gap-4 mb-12 flex-wrap">
                {getVisibleCaseStudyTags(featuredCaseStudy).map(t => <span key={t} className="px-3 py-1 rounded-full border border-white/25 bg-white/10 text-white/75 t-label font-secondary tracking-wide uppercase backdrop-blur-sm">{t}</span>)}
              </div>
              <div className="mt-auto flex items-center gap-2 font-secondary t-body font-semibold text-white/70 group-hover:text-white transition-colors">{SITE_SETTINGS?.readFullCaseStudyLabel || "Read Full Case Study"} <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" /></div>
            </div>
          </div>
        </FadeUp>
        )}

        <FadeUp delay={0.2} className="flex gap-4 mb-12 border-b border-white/10 pb-6 overflow-x-auto font-secondary w-full custom-scrollbar">
          {WORK_PAGE_FILTERS.map((filter) => {
            const isActive = activeWorkFilter === filter.id;
            const label = filter.id === 'all'
              ? SITE_SETTINGS?.allProjectsButton || filter.label
              : filter.label;

            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveWorkFilter(filter.id)}
                className={`px-3 py-1 rounded-full border t-body tracking-wide uppercase shrink-0 transition-colors ${isActive ? 'border-white text-white' : 'border-white/10 text-white/50 hover:bg-white/5 hover:text-white/80'}`}
              >
                {label}
              </button>
            );
          })}
        </FadeUp>

        {filteredCaseStudies.length > 0 ? (
          <StaggerGroup key={activeWorkFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full mb-32">
          {gridCaseStudies.map((cs, i) => {
            const thumbnailMediaProps = getCaseStudyThumbnailMediaProps(cs);
            return (
              <WorkCaseStudyCard key={i} cs={cs} i={i} navigate={navigate} thumbnailMediaProps={thumbnailMediaProps} />
            )
          })}
        </StaggerGroup>
        ) : (
          <FadeUp className="mb-32 rounded-[24px] border border-white/10 bg-white/[0.03] px-8 py-16 text-center">
            <p className="t-body text-white/60">No case studies are assigned to this route yet.</p>
          </FadeUp>
        )}

        <FadeUp className="border border-white/10 rounded-[32px] p-8 md:p-16 text-center bg-[#010825] relative overflow-hidden w-full">
          <div className="absolute top-0 right-0 w-64 h-64 blur-[100px] opacity-20" style={{ backgroundColor: palette.blue }} />
          <h3 className="t-display font-light mb-6 text-white">Ready to start your project?</h3>
          <p className="t-body text-white/50 mb-10 max-w-xl mx-auto">Skip the generic agency pitch. Map your brand needs instantly using our Scope Builder.</p>
          <PremiumButton onClick={() => navigate('build-my-brand-blueprint')} className="px-10 py-4">{BRAND_BLUEPRINT_CTA}</PremiumButton>
        </FadeUp>
      </>
        )}
      </div>
    </div>
  )
};

const JournalPage = ({ navigate }) => {
  const { JOURNAL_ARTICLES, SITE_SETTINGS } = useContext(GlobalContext);
  const [activeTab, setActiveTab] = useState('All Perspectives');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      const emailPromise = fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'New Newsletter Subscriber',
          htmlContent: `
            <h3>New Newsletter Subscriber</h3>
            <p><strong>Email:</strong> ${email}</p>
          `,
          hp_company_website: honeypot
        })
      }).then(res => res.json());

      const dbPromise = fetch('/api/save-newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, hp_company_website: honeypot })
      }).then(res => res.json());

      const [emailData, dbData] = await Promise.all([emailPromise, dbPromise]);
      
      if (!emailData.success && !dbData.success) throw new Error(emailData.error || dbData.error || 'Subscription failed');
      
      setStatus('success');
      setEmail('');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    }
  };

  const featuredArticlesSource = SITE_SETTINGS?.journalPage?.featuredArticles?.length > 0
    ? SITE_SETTINGS.journalPage.featuredArticles.map(ref => JOURNAL_ARTICLES.find(a => a.id === ref.id)).filter(Boolean)
    : (JOURNAL_ARTICLES.length > 0 ? [JOURNAL_ARTICLES[0]] : []);
  const featuredIds = featuredArticlesSource.map(a => a.id);

  const tabs = SITE_SETTINGS?.journalPage?.tabs?.length > 0 ? SITE_SETTINGS.journalPage.tabs : ['All Perspectives', 'Frameworks', 'Culture', 'Design Systems'];

  const filteredArticles = JOURNAL_ARTICLES.filter(article => !featuredIds.includes(article.id)).filter(article => {
    if (activeTab === tabs[0] || activeTab === 'All Perspectives') return true;
    
    // Legacy hardcoded fallback if they still use the default tabs
    if (activeTab === 'Frameworks') return article.tag.toLowerCase().includes('framework');
    if (activeTab === 'Culture') return article.tag.toLowerCase().includes('culture');
    if (activeTab === 'Design Systems') return article.tag.toLowerCase().includes('design') || article.title.toLowerCase().includes('design system') || article.tag.toLowerCase().includes('guide');
    
    // Dynamic fallback for any new tabs
    return article.tag.toLowerCase().includes(activeTab.toLowerCase()) || article.type?.toLowerCase().includes(activeTab.toLowerCase());
  });

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>
        <RevealText><h1 className="t-display font-light mb-6 tracking-tight whitespace-pre-wrap">{renderWithItalics(SITE_SETTINGS?.journalPage?.header || "The Journal.")}</h1></RevealText>
        <FadeUp><p className="t-body text-white/50 mb-16 max-w-2xl">{SITE_SETTINGS?.journalPage?.subtext || "Essays, frameworks, and perspectives on building brands that matter."}</p></FadeUp>

        {/* Featured Articles */}
        <FadeUp delay={0.1} className="mb-24 w-full flex flex-col gap-12">
          {featuredArticlesSource.map((featuredArticle, idx) => (
            <div key={featuredArticle.id || idx} onClick={() => navigate('article/' + featuredArticle.id)} className="group relative border border-white/10 rounded-[32px] overflow-hidden flex flex-col md:flex-row h-auto md:h-[500px] cursor-pointer w-full" style={{ backgroundColor: palette.panel }}>
              <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/10 w-full">
                <span className="t-label tracking-widest block mb-6" style={{ color: palette.primary }}>Featured • {featuredArticle.tag}</span>
                <h3 className="t-body font-primary font-medium mb-8 group-hover:text-white/80 transition-colors leading-tight max-w-2xl">{featuredArticle.title}</h3>
                <p className="t-body text-white/50 mb-9 pb-1 line-clamp-3 max-w-xl">{featuredArticle.excerpt}</p>
                <div className="mt-auto flex items-center justify-between font-secondary t-body border-t border-white/5 pt-6 text-white/40">
                  <span>{featuredArticle.author}</span>
                  <span>{featuredArticle.time}</span>
                </div>
              </div>
              <JournalArticleMedia article={featuredArticle} className="md:w-1/2 h-[300px] md:h-full w-full" iconClassName="w-32 h-32 text-white/10 transition-transform duration-700 group-hover:rotate-12" />
            </div>
          ))}
        </FadeUp>



        <StaggerGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 w-full mb-32">
          {filteredArticles.length > 0 ? filteredArticles.map((article, i) => (
            <StaggerItem key={i}>
              <div onClick={() => navigate('article/' + article.id)} className="border border-white/20 rounded-[24px] p-8 min-h-[320px] md:h-[380px] flex flex-col hover:-translate-y-2 transition-transform cursor-pointer group shadow-xl w-full overflow-hidden" style={{ backgroundColor: '#d4cefc' }}>
                <div className="t-label mb-6" style={{ color: '#000000' }}>{article.tag}</div>
                <h4 className="t-body font-primary font-medium text-[#010d54] mb-5 pb-1 group-hover:text-[#6865fa] transition-colors leading-relaxed line-clamp-2">{article.title}</h4>
                <p className="t-body text-[#010d54]/65 line-clamp-3 mb-7 pb-1">{article.excerpt}</p>
                <div className="mt-auto flex justify-between items-center t-body text-[#010d54]/55 font-secondary pt-6 border-t border-[#010d54]/10">
                  <span>{article.time}</span>
                  <div className="w-8 h-8 rounded-full border border-[#010d54]/15 flex items-center justify-center group-hover:border-[#6865fa]/50 group-hover:bg-[#6865fa]/10 transition-all">
                    <ArrowRight className="w-3 h-3 group-hover:text-[#6865fa]" />
                  </div>
                </div>
              </div>
            </StaggerItem>
          )) : (
            <div className="col-span-full py-12 text-center text-white/40 font-secondary">
              {SITE_SETTINGS?.journalPage?.emptyState || "No articles found in this category."}
            </div>
          )}
        </StaggerGroup>

        {/* Newsletter CTA */}
        <FadeUp className="border border-white/10 rounded-[32px] p-8 md:p-16 flex flex-col md:flex-row gap-12 items-center w-full" >
          <div className="md:w-1/2">
            <h3 className="t-display font-light mb-4 text-white">{SITE_SETTINGS?.journalPage?.newsletter?.title || "Get insights in your inbox."}</h3>
            <p className="t-body text-white/50 max-w-lg">{SITE_SETTINGS?.journalPage?.newsletter?.subtext || "Join innovators receiving our monthly digest on brand strategy, SciArt philosophy, and design thinking."}</p>
          </div>
          <div className="md:w-1/2 w-full">
            <form className="flex flex-col sm:flex-row gap-4 w-full" onSubmit={handleSubscribe}>
              {/* Honeypot field for bot protection */}
              <input
                type="text"
                name="hp_company_website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                style={{ display: 'none', position: 'absolute', left: '-9999px' }}
              />
              <input 
                required 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={SITE_SETTINGS?.journalPage?.newsletter?.placeholder || "Email Address"} 
                className="w-full bg-white/[0.05] border border-white/10 rounded-[12px] px-5 py-4 text-white focus:outline-none font-secondary disabled:opacity-50" 
                style={{ '--tw-ring-color': palette.primary }} 
                disabled={status === 'loading' || status === 'success'}
              />
              <PremiumButton 
                type="submit" 
                className="shrink-0 sm:px-8 w-full sm:w-auto" 
                disabled={status === 'loading' || status === 'success'}
              >
                {status === 'loading' ? 'Subscribing...' : status === 'success' ? 'Subscribed!' : (SITE_SETTINGS?.journalPage?.newsletter?.buttonText || "Subscribe")}
              </PremiumButton>
            </form>
            {status === 'error' && <p className="text-red-400 t-label mt-4 font-secondary">{errorMsg}</p>}
            {status === 'success' && <p className="text-green-400 t-label mt-4 font-secondary">Thank you for subscribing!</p>}
          </div>
        </FadeUp>
      </div>
    </div>
  );
};

const getBlockText = (block) => {
  if (block.children && Array.isArray(block.children)) {
    return block.children.map(child => child.text || '').join('');
  }
  return '';
};

const normalizeArticleText = (text = '') =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const groupPortableTextBlocks = (blocks) => {
  if (!Array.isArray(blocks)) return blocks;
  const groups = [];
  let currentGroup = [];
  blocks.forEach(block => {
    const isHeading = block._type === 'block' && block.style === 'h3';
    
    // Break into a new card whenever we encounter an h3 block
    if (isHeading) {
      if (currentGroup.length > 0) groups.push(currentGroup);
      currentGroup = [block];
    } else {
      currentGroup.push(block);
    }
  });
  if (currentGroup.length > 0) groups.push(currentGroup);
  return groups;
};

const removeRepeatedOpeningQuestion = (groups, articleTitle) => {
  if (!Array.isArray(groups) || groups.length === 0) return groups;

  const [firstGroup, ...remainingGroups] = groups;
  const firstBlock = firstGroup?.[0];
  const firstGroupStartsWithHeading = firstBlock?._type === 'block' && firstBlock.style === 'h3';

  if (!firstGroupStartsWithHeading) return groups;

  const headingText = normalizeArticleText(getBlockText(firstBlock));
  const titleText = normalizeArticleText(articleTitle);

  return headingText && titleText && headingText === titleText ? remainingGroups : groups;
};

const ReadingProgress = ({ color }) => {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left"
      style={{ scaleX: scrollYProgress, backgroundColor: color, opacity: 0.8 }}
    />
  );
};

const ArticleTableOfContents = ({ chapters, activeChapter, artColor }) => {
  if (!chapters || chapters.length === 0) return null;
  return (
    <div className="sticky top-32 hidden lg:flex flex-col gap-6 w-[220px] shrink-0 opacity-90 h-fit max-h-[80vh] overflow-y-auto overflow-x-hidden pb-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="t-label text-white/30 mb-2 tracking-[0.4em] text-sm uppercase">Contents</div>
      {chapters.map((chap, i) => (
        <a 
          key={i} 
          href={`#chapter-${i}`}
          className={`t-body text-[14px] font-secondary leading-snug transition-all duration-500 relative pl-5 py-1 ${activeChapter === i ? 'text-white translate-x-1' : 'text-white/30 hover:text-white/70'}`}
        >
          {activeChapter === i && (
            <motion.span 
              layoutId="toc-indicator" 
              className="absolute left-0 top-0 w-[2px] h-full rounded-full"
              style={{ backgroundColor: artColor, boxShadow: `0 0 12px ${artColor}80` }}
            />
          )}
          <span className="line-clamp-2">{chap.title}</span>
        </a>
      ))}
    </div>
  );
};

const extractText = (nodes) => {
  let text = '';
  React.Children.forEach(nodes, (child) => {
    if (typeof child === 'string') text += child;
    else if (React.isValidElement(child)) text += extractText(child.props.children);
  });
  return text;
};

const PTLinkInterceptor = ({ children, navigate }) => {
  
  const text = extractText(children).trim();
  const lowerText = text.toLowerCase();
  
  const linkMap = {
    "brand boulevard": "service-detail/bb",
    "sciart saga": "service-detail/sas",
    "storytelling corner": "service-detail/stc",
    "case studies": "work",
    "about purpleblue house": "about",
    "contact": "contact",
    "contact purpleblue house": "contact",
    "brand strategy and consulting": "work",
    "personal branding and thought leadership": "work/leading-business-family",
    "sayre therapeutics case study": "work/sayre-therapeutics",
    "arise ventures case study": "work/arise-ventures"
  };

  if (linkMap[lowerText]) {
    return (
      <button 
        onClick={() => navigate(linkMap[lowerText])}
        className="text-white relative inline-block transition-colors hover:text-white/70 after:content-[''] after:absolute after:w-full after:h-[1px] after:bg-current after:bottom-0 after:left-0 after:opacity-30 cursor-pointer text-left"
      >
        {children}
      </button>
    );
  }

  return <>{children}</>;
};

const EditorialChapter = ({ group, idx, artColor, navigate }) => {
  const isHeading = group[0] && group[0]._type === 'block' && group[0].style === 'h3';
  const isHighlight = idx % 4 === 1 && !isHeading; 
  
  const ptComponents = {
    block: {
      normal: ({children}) => {
        const text = extractText(children).trim().toLowerCase();
        if (text === "net zero india case study" || text === "iit delhi centre of excellence in regulatory affairs case study") return null;
        return <p><PTLinkInterceptor navigate={navigate}>{children}</PTLinkInterceptor></p>;
      }
    },
    listItem: {
      bullet: ({children}) => {
        const text = extractText(children).trim().toLowerCase();
        if (text === "net zero india case study" || text === "iit delhi centre of excellence in regulatory affairs case study") return null;
        return <li><PTLinkInterceptor navigate={navigate}>{children}</PTLinkInterceptor></li>;
      }
    },
    marks: {
      link: ({children, value}) => (
        <PTLinkInterceptor navigate={navigate}>{children}</PTLinkInterceptor>
      )
    }
  };

  return (
    <motion.div 
      id={`chapter-${idx}`}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`relative w-full mb-16 ${
        isHeading 
          ? 'rounded-[24px] p-8 md:p-10 backdrop-blur-md shadow-2xl border' 
          : 'pt-8 border-t border-white/[0.06]'
      }`}
      style={isHeading ? {
        borderColor: hexToRgba(artColor, 0.2),
        backgroundColor: hexToRgba(artColor, 0.05)
      } : {}}
    >
      {isHeading && (
        <div className="flex flex-col gap-2 mb-8">
          <div className="t-label tracking-[0.4em] opacity-60 text-lg font-bold" style={{ color: artColor }}>
            {String(idx + 1).padStart(2, '0')}
          </div>
        </div>
      )}
      
      <div className={`
        text-white/75 font-secondary text-[16px] md:text-[19px] font-light
        [&>h1]:t-display [&>h1]:mb-10 [&>h1]:text-white [&>h1]:font-bold
        [&>h2]:text-3xl md:text-4xl [&>h2]:mb-8 [&>h2]:text-white [&>h2]:font-bold [&>h2]:leading-tight
        [&>h3]:text-2xl [&>h3]:mb-6 [&>h3]:text-white/90 [&>h3]:font-bold
        [&>h4]:text-xl [&>h4]:mb-4 [&>h4]:text-white/80 [&>h4]:font-bold
        [&>p]:mb-8 [&>p]:max-w-[75ch] [&>p]:leading-[1.75]
        [&>ul]:list-none [&>ul]:pl-0 [&>ul]:mb-8 [&>ul>li]:relative [&>ul>li]:pl-6 [&>ul>li]:mb-4 [&>ul>li]:max-w-[75ch] [&>ul>li]:leading-[1.75]
        [&>ul>li::before]:content-[''] [&>ul>li::before]:absolute [&>ul>li::before]:left-0 [&>ul>li::before]:top-3 [&>ul>li::before]:w-1.5 [&>ul>li::before]:h-1.5 [&>ul>li::before]:bg-white/20 [&>ul>li::before]:rounded-full
        [&_a]:text-white [&_a]:relative [&_a]:inline-block [&_a]:transition-colors [&_a:hover]:text-white/70
        [&_a::after]:content-[''] [&_a::after]:absolute [&_a::after]:w-full [&_a::after]:h-[1px] [&_a::after]:bg-current [&_a::after]:bottom-0 [&_a::after]:left-0 [&_a::after]:opacity-30
        ${isHighlight ? 'text-2xl md:text-3xl font-primary text-white/90 leading-snug !max-w-[45ch] py-8 pl-8 md:pl-10 border-l border-white/20 my-16' : ''}
        [&>*:last-child]:mb-0
      `}>
        <PortableText value={group} components={ptComponents} />
      </div>
    </motion.div>
  );
};

const ArticlePage = ({ navigate, articleId }) => {
  const { JOURNAL_ARTICLES, FAQS, SITE_SETTINGS, CASE_STUDIES } = useContext(GlobalContext);
  const article = JOURNAL_ARTICLES.find(a => a.id === articleId) || JOURNAL_ARTICLES[0];
  const artColor = palette[article.type] || palette.primary;
  
  const bodyParagraphs = typeof article.body === 'string' ? article.body
    .split(/\n{2,}/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean) : [];

  const articleBodyGroups = Array.isArray(article.body)
    ? removeRepeatedOpeningQuestion(groupPortableTextBlocks(article.body), article.title)
    : [];
  
  const chapters = useMemo(() => {
    return articleBodyGroups.map((group, idx) => {
      const isHeading = group[0] && group[0]._type === 'block' && group[0].style === 'h3';
      let title = isHeading ? getBlockText(group[0]) : `Section ${idx + 1}`;
      if (!isHeading && idx === 0) title = "Introduction";
      return { id: `chapter-${idx}`, title };
    });
  }, [articleBodyGroups]);

  const [activeChapter, setActiveChapter] = useState(0);

  const moveExcerptAboveImage = 
    article.excerpt?.includes("Discover what PurpleBlue House learns") || 
    article.excerpt?.includes("SciArt for brands brings scientific thinking") ||
    article.excerpt?.includes("A brand communication studio works closely with an organisation") ||
    article.excerpt?.includes("A brand strategy workshop helps an organisation examine what it stands for");

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id.replace('chapter-', '');
          setActiveChapter(parseInt(id, 10));
        }
      });
    }, { rootMargin: "-20% 0px -60% 0px" });
    
    const els = document.querySelectorAll('[id^="chapter-"]');
    els.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 800], [0, 120]);

  return (
    <div className="min-h-screen text-[#F4F4F5] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <ReadingProgress color={artColor} />
      
      {/* Paper feeling overlay */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />

      <div className="relative z-10 w-full pt-24 pb-32 px-6 md:px-12 xl:px-16 text-left max-w-[120rem] mx-auto">
        <button onClick={() => navigate('journal')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-16 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.journalPage?.articlePage?.backToLabel || "Back to Journal"}</button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-4xl mx-auto"
        >
          <div className="t-label tracking-[0.3em] uppercase mb-8 font-primary font-bold" style={{ color: artColor }}>{article.tag}</div>
          <h1 className="t-display font-light tracking-tight mb-12 leading-[1.1] md:text-6xl">{article.title}</h1>
          <div className={`flex items-center gap-6 text-white/50 font-secondary t-body pb-8 border-b border-white/10 uppercase tracking-wide text-sm ${moveExcerptAboveImage ? 'mb-12' : 'mb-24'}`}>
            <span>{SITE_SETTINGS?.journalPage?.articlePage?.byLabel || "By"} {article.author}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{article.date}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{article.time}</span>
          </div>
          
          {moveExcerptAboveImage && (
             <p className="t-body text-white font-medium mb-16">{article.excerpt}</p>
          )}
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.2 }}
          className="max-w-6xl mx-auto mb-32 w-full rounded-[2px]"
        >
          <div className="w-full h-full relative">
            <JournalArticleMedia 
              article={article} 
              className="w-full bg-[#05050A] flex items-center justify-center overflow-hidden rounded-[16px] md:rounded-[32px]"
              imageClassName="w-full h-auto md:h-[70vh] object-cover" 
            />
          </div>
        </motion.div>

        <div className="flex gap-8 lg:gap-12 w-full items-start">
          <ArticleTableOfContents chapters={chapters} activeChapter={activeChapter} artColor={artColor} />
          
          <div className="flex-1 w-full min-w-0">
            {!moveExcerptAboveImage && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <p className="t-body text-white font-medium mb-16">{article.excerpt}</p>
              </motion.div>
            )}

            {Array.isArray(article.body) ? (
              <div className="flex flex-col">
                {articleBodyGroups.map((group, idx) => (
                  <EditorialChapter key={idx} group={group} idx={idx} artColor={artColor} navigate={navigate} />
                ))}
              </div>
            ) : (
              <div className="space-y-8 t-body text-white/75 font-light leading-relaxed max-w-[68ch]">
                {bodyParagraphs.map((paragraph, index) => (
                  <motion.div 
                    key={`legacy-body-${index}`}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.7 }}
                  >
                    <p className="whitespace-pre-line">{paragraph}</p>
                  </motion.div>
                ))}
              </div>
            )}
            
            {/* FAQs — rendered from pageFaqs Sanity references */}
            {article.pageFaqs?.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7 }}
                className="w-full mb-32 pt-16 border-t border-white/[0.06]"
              >
                <div className="t-label tracking-[0.4em] opacity-50 mb-12" style={{ color: artColor }}>FAQ</div>
                <h2 className="t-display font-light mb-12 text-white">Frequently Asked Questions</h2>
                <div className="space-y-4 max-w-[68ch]">
                  {article.pageFaqs.map((faq, i) => (
                    <details key={faq.id || i} className="group border-b border-white/10 py-6 relative z-10 pointer-events-auto">
                      <summary className="cursor-pointer list-none outline-none relative z-10 pointer-events-auto">
                        <div className="flex justify-between items-center gap-6 t-body font-primary text-xl text-white pointer-events-auto hover:text-white/80 transition-colors">
                          {faq.question}
                          <ChevronDown className="w-5 h-5 text-white/40 group-open:rotate-180 transition-transform flex-shrink-0" />
                        </div>
                      </summary>
                      <div className="t-body text-white/60 mt-6 whitespace-pre-line pointer-events-auto leading-relaxed font-light">
                        {faq.answer ? (
                          Array.isArray(faq.answer) ? (
                            <div className="[&>p]:mb-4"><PortableText value={faq.answer} /></div>
                          ) : (
                            <p>{faq.answer}</p>
                          )
                        ) : null}
                      </div>
                    </details>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CTA Block */}
            {(article.ctaBlock?.text || article.ctaBlock?.buttonLabel) && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7 }}
                className="w-full my-32 py-24 text-center border-y border-white/[0.06]"
              >
                {article.ctaBlock.text && <p className="t-body text-white/80 mb-10 text-2xl font-primary">{article.ctaBlock.text}</p>}
                {article.ctaBlock.buttonLabel && (
                  <PremiumButton 
                    onClick={() => {
                      if (article.title.toLowerCase().includes('personal branding and thought leadership')) {
                        const targetStudy = CASE_STUDIES.find(cs => {
                          const clientName = normalizeWorkCategoryText(cs.client);
                          return clientName.includes('leading business family') || 
                                 (clientName.includes('india') && clientName.includes('business family'));
                        });
                        if (targetStudy) {
                          navigate('work/' + targetStudy.id);
                        } else {
                          navigate('build-my-brand-blueprint');
                        }
                      } else {
                        navigate('build-my-brand-blueprint');
                      }
                    }} 
                    className="mx-auto"
                  >
                    {article.title.toLowerCase().includes('personal branding and thought leadership') ? "View Case Study" : BRAND_DISCOVERY_CTA}
                  </PremiumButton>
                )}
              </motion.div>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 pt-24 mt-16 w-full max-w-6xl mx-auto">
          <h3 className="t-display font-light mb-16 text-center">{SITE_SETTINGS?.journalPage?.articlePage?.moreFromLabel || "More from the Journal"}</h3>
          <div className="grid sm:grid-cols-2 gap-8 w-full">
            {JOURNAL_ARTICLES.filter(a => a.id !== article.id).slice(0, 2).map((a, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                onClick={() => navigate('article/' + a.id)} 
                className="border border-white/10 rounded-[2px] p-10 flex flex-col hover:-translate-y-2 transition-transform cursor-pointer group w-full bg-white/[0.02]"
              >
                <div className="t-label mb-6 tracking-[0.3em]" style={{ color: palette[a.type] || palette.primary }}>{a.tag}</div>
                <h4 className="t-body font-primary font-medium text-white mb-8 text-2xl group-hover:text-white/80 leading-snug">{a.title}</h4>
                <div className="mt-auto flex justify-between items-center t-body text-white/40 font-secondary text-sm uppercase tracking-wider">
                  <span>{a.time}</span>
                  <ArrowRight className="w-4 h-4 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Custom Leaflet Map implementation — uses OpenStreetMap tiles (free, no API key)
// with a CSS dark-mode filter so the map matches the site's dark aesthetic.
const LeafletMap = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initMap = () => {
      const mapEl = document.getElementById('pbh-hq-map');
      if (mapEl && window.L && !mapEl._leaflet_id) {
        const map = window.L.map('pbh-hq-map', { zoomControl: false });

        // OpenStreetMap tiles — always free, no API key required
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 20
        }).addTo(map);

        // Apply dark-mode filter to the tile layer pane so the map matches dark UI
        // invert(93%) + hue-rotate(180deg) turns the light OSM map into a dark map
        const tilePanes = mapEl.querySelectorAll('.leaflet-tile-pane');
        tilePanes.forEach(pane => {
          pane.style.filter = 'invert(93%) hue-rotate(180deg) brightness(0.85) contrast(1.05)';
        });

        const markerHtml = `<div style="background-color:${palette.primary}; width:16px; height:16px; border-radius:50%; border:3px solid ${palette.bgDeep}; box-shadow: 0 0 15px ${palette.primary};"></div>`;
        const customIcon = window.L.divIcon({ className: 'custom-pin', html: markerHtml, iconSize: [16, 16], iconAnchor: [8, 8] });

        const localMarker = window.L.marker([28.5494, 77.2517], { icon: customIcon }).bindPopup('<b>Global Address</b><br><span>Chiranjiv Tower, Nehru Place</span>');
        const regMarker = window.L.marker([23.0366, 72.5122], { icon: customIcon }).bindPopup('<b>Registered Address</b><br><span>Pushp Van Apartment, Ahmedabad</span>');

        const group = window.L.featureGroup([localMarker, regMarker]).addTo(map);
        map.fitBounds(group.getBounds(), { padding: [50, 50], maxZoom: 6 });

        // Reapply filter after tiles fully load (pane may be recreated)
        map.on('load tileload', () => {
          const panes = mapEl.querySelectorAll('.leaflet-tile-pane');
          panes.forEach(pane => {
            pane.style.filter = 'invert(93%) hue-rotate(180deg) brightness(0.85) contrast(1.05)';
          });
        });
      }
    };

    if (!window.L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      initMap();
    }
  }, []);

  return <div id="pbh-hq-map" className="w-full h-full min-h-[300px] z-0 relative" />;
};

const ContactPage = ({ navigate }) => {
  const { SITE_SETTINGS, FAQS } = useContext(GlobalContext);
  const finalSettings = SITE_SETTINGS || {};
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // 'success' or 'error'

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ensure all required fields are filled out
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    const subject = `New Client Inquiry: ${formData.name}`;
    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a; background-color: #f9fafb; padding: 40px 20px;">
        
        <div style="background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
          
          <!-- Header -->
          <div style="background-color: #0A103D; padding: 25px 30px;">
            <h2 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 500; letter-spacing: 0.5px;">New Client Inquiry</h2>
          </div>

          <!-- Body -->
          <div style="padding: 30px;">
            
            <!-- Contact Info -->
            <div style="margin-bottom: 30px;">
              <p style="margin: 0 0 10px 0; font-size: 14px;">
                <span style="color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; display: inline-block; width: 60px;">Name:</span> 
                <strong style="color: #111827; font-size: 16px;">${formData.name}</strong>
              </p>
              <p style="margin: 0; font-size: 14px;">
                <span style="color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; display: inline-block; width: 60px;">Email:</span> 
                <a href="mailto:${formData.email}" style="color: #6865FA; text-decoration: none; font-size: 16px;">${formData.email}</a>
              </p>
            </div>

            <!-- Message Box -->
            <div>
              <p style="color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; font-size: 13px; margin: 0 0 10px 0;">Message</p>
              <div style="background-color: #f8fafc; border-left: 3px solid #6865FA; padding: 20px; border-radius: 0 6px 6px 0;">
                <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${formData.message}</p>
              </div>
            </div>

          </div>
          
          <!-- Footer -->
          <div style="background-color: #f3f4f6; padding: 15px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0; font-size: 13px; color: #6b7280;">Reply directly to this email to respond to ${formData.name}.</p>
          </div>

        </div>
      </div>
    `;

    // Auto-Responder for the Client
    const clientSubject = "The House has received your Message!";
    const clientHtmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a; background-color: #ffffff; padding: 40px 20px;">
        <p style="font-size: 16px; margin-bottom: 20px;">Hi ${formData.name},</p>
        <p style="font-size: 16px; margin-bottom: 20px;">Thank you for reaching out to PurpleBlue House.</p>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">We have received your enquiry and are reviewing the details you shared. Our team will get back to you shortly to explore how we can help move your idea forward with clarity, creativity, and purpose.</p>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">In the meantime, explore our work and discover how we have helped breakthrough ideas find their voice: <a href="https://pbh.invadecode.ai/work" style="color: #6865FA; text-decoration: none;">Explore Our Work</a></p>
        <p style="font-size: 16px; margin-bottom: 10px;">For your reference, here is a copy of your message:</p>
        <blockquote style="margin: 0 0 20px 0; padding: 15px 20px; border-left: 3px solid #e5e7eb; background-color: #f9fafb; font-size: 15px; font-style: italic; color: #4b5563; white-space: pre-wrap;">"${formData.message}"</blockquote>
        <p style="font-size: 16px; margin-bottom: 5px;">Warmly,</p>
        <p style="font-size: 16px; margin-bottom: 0;">Team PurpleBlue House</p>
      </div>
    `;

    const turnstilePass = await getTurnstilePass(turnstileToken);

    const clientEmailPromise = sendEmailViaResend(clientSubject, clientHtmlContent, [], formData.email, { turnstileToken, turnstilePass, hp_company_website: honeypot });

    // Fire email + Supabase save in parallel so no data is lost
    const saveInquiryPromise = fetch('/api/save-contact-inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        turnstileToken,
        turnstilePass,
        hp_company_website: honeypot
      })
    }).then(r => r.json()).catch(err => ({ success: false, error: err.message }));

    const [result, saveResult, clientResult] = await Promise.all([
      sendEmailViaResend(subject, htmlContent, [], null, { turnstileToken, turnstilePass, hp_company_website: honeypot }), // Internal notification
      saveInquiryPromise,
      clientEmailPromise // Auto-responder to client
    ]);

    setIsSubmitting(false);

    if (!saveResult.success) {
      console.warn("Failed to save inquiry to Supabase:", saveResult.error);
    }

    if (result.success) {
      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setStatus(null), 5000);
    } else {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {SITE_SETTINGS?.backToHomeLabel || "Back to Home"}</button>

        {/* Section 1: Hero */}
        <FadeUp>
          <h1 className="t-display font-light mb-6 tracking-tight">{finalSettings.forms?.contactFormTitle || 'Start with a conversation.'} <br /><AnimatedItalic className="text-white/50">{finalSettings.forms?.contactFormTitleItalic || 'Or start with clarity.'}</AnimatedItalic></h1>
          <p className="t-body text-white/50 mb-20 max-w-2xl">{finalSettings.forms?.contactFormText || 'Have a project in mind? Choose how you want to begin your journey with PurpleBlue House.'}</p>
        </FadeUp>

        {/* Section 2: Contact Options */}
        <FadeUp className="grid md:grid-cols-2 gap-8 mb-24 w-full">
          <div className="border border-white/10 rounded-[24px] p-10 flex flex-col justify-between w-full" style={{ backgroundColor: palette.panel }}>
            <div>
              <h3 className="t-display font-light mb-4">{finalSettings.forms?.directContactTitle || 'I know what I need.'}</h3>
              <p className="t-body text-white/50 mb-8 max-w-md">{finalSettings.forms?.directContactText || 'Skip the discovery flow and send us a direct message outlining your requirements.'}</p>
            </div>
            <form className="space-y-4 text-left w-full font-secondary" onSubmit={handleSubmit}>
              {/* Honeypot field for bot protection */}
              <input
                type="text"
                name="hp_company_website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                style={{ display: 'none', position: 'absolute', left: '-9999px' }}
              />

              <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder={finalSettings.forms?.namePlaceholder || "Your Name*"} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-5 py-4 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30" />
              <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder={finalSettings.forms?.emailPlaceholder || "Work Email*"} className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-5 py-4 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30" />
              <textarea required value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} placeholder={finalSettings.forms?.messagePlaceholder || "Tell us about your project...*"} rows="4" className="w-full bg-white/[0.02] border border-white/10 rounded-[12px] px-5 py-4 text-white t-body placeholder:text-[12px] md:placeholder:text-[13px] placeholder:tracking-[0.2em] placeholder:uppercase placeholder:font-bold focus:outline-none transition-colors focus:border-white/30 resize-none custom-scrollbar" />

              <TurnstileWidget
                onVerify={setTurnstileToken}
                onExpire={() => setTurnstileToken('')}
              />

              {status === 'success' && <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-[12px] t-body">{finalSettings.forms?.successMessage || "Message sent successfully! We'll be in touch soon."}</div>}
              {status === 'error' && <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-[12px] t-body">{finalSettings.forms?.errorMessage || "Failed to send message. Please try again."}</div>}

              <PremiumButton type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</> : (finalSettings.forms?.submitButtonText || 'Send Message')}
              </PremiumButton>
            </form>
          </div>
          <div className="border rounded-[24px] p-10 flex flex-col justify-between text-center items-center relative overflow-hidden w-full h-full" style={{ background: `linear-gradient(to bottom right, ${hexToRgba(palette.primary, 0.1)}, transparent)`, borderColor: hexToRgba(palette.primary, 0.2) }}>
            <div className="flex flex-col items-center justify-center flex-1 w-full">
              <div className="w-16 h-16 rounded-[16px] flex items-center justify-center mb-6" style={{ backgroundColor: hexToRgba(palette.primary, 0.2), color: palette.primary }}><Fingerprint className="w-8 h-8" /></div>
              <h3 className="t-display font-light mb-4 text-white font-primary">{finalSettings.forms?.scopeTitle || 'I need help defining the scope.'}</h3>
              <p className="t-body text-white/70 mb-8 max-w-sm">{finalSettings.forms?.scopeText || 'Use our strategic tool to map your exact deliverables before the first call.'}</p>
            </div>
            <PremiumButton onClick={() => navigate('build-my-brand-blueprint')} className="w-full font-secondary mt-auto">{BRAND_BLUEPRINT_CTA}</PremiumButton>
          </div>
        </FadeUp>

        {/* Section 3 & 4: Direct Info & Map */}
        <FadeUp className="grid md:grid-cols-2 gap-8 mb-24 min-h-[400px] w-full">
          <div className="border border-white/10 rounded-[24px] p-8 md:p-10 flex flex-col justify-center w-full" style={{ backgroundColor: palette.panel }}>
            <h3 className="t-display font-light mb-8">{finalSettings.forms?.directContactSectionTitle || 'Direct Contact'}</h3>
            <div className="space-y-6 font-secondary">
              <div className="flex items-start gap-4 group">
                <a href="mailto:namaste@purplebluehouse.com" className="mt-1 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 hover:bg-white/10 transition-colors cursor-pointer">
                  <Mail className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                </a>
                <div>
                  <p className="t-body text-white/40 uppercase tracking-widest mb-1">Email</p>
                  <a href="mailto:namaste@purplebluehouse.com" className="t-body text-white hover:text-white/80 transition-colors cursor-pointer break-all">
                    namaste@purplebluehouse.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <a href={`https://wa.me/${(SITE_SETTINGS?.contactPhone || '+91 75671 18899').replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="mt-1 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 hover:bg-white/10 transition-colors cursor-pointer">
                  <Phone className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                </a>
                <div>
                  <p className="t-body text-white/40 uppercase tracking-widest mb-1">Phone</p>
                  <a href={`https://wa.me/${(SITE_SETTINGS?.contactPhone || '+91 75671 18899').replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="t-body text-white hover:text-white/80 transition-colors cursor-pointer">
                    {SITE_SETTINGS?.contactPhone || '+91 75671 18899'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0"><MapPin className="w-4 h-4 text-white/70" /></div>
                <div>
                  <p className="t-body text-white/40 uppercase tracking-widest mb-1">Global Address</p>
                  <p className="t-body text-white leading-relaxed whitespace-pre-wrap">{SITE_SETTINGS?.localAddress || 'Chiranjiv Tower, 43, Nehru Place, New Delhi, Delhi 110019'}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0"><MapPin className="w-4 h-4 text-white/70" /></div>
                <div>
                  <p className="t-body text-white/40 uppercase tracking-widest mb-1">Registered Address</p>
                  <p className="t-body text-white leading-relaxed whitespace-pre-wrap">{SITE_SETTINGS?.registeredAddress || 'B-302, Pushp Van Apartment, Off Judges Bungalow Road, Ahmedabad 380054 Gujarat'}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-[24px] overflow-hidden border border-white/10 relative shadow-2xl h-[300px] md:h-full w-full bg-[#05050A]">
            <LeafletMap />
          </div>
        </FadeUp>

        {/* Section 5: What Happens Next */}
        <div className="mb-24 w-full">
          <FadeUp><h3 className="t-display font-light mb-12 text-center">What happens next?</h3></FadeUp>
          <StaggerGroup className="grid md:grid-cols-3 gap-6 w-full">
            {[
              { num: "01", title: "Review", desc: "Our strategy team reviews your message or Scope Blueprint within 24 hours.", icon: <CheckSquare /> },
              { num: "02", title: "Alignment Call", desc: "We schedule a 30-minute discovery session to ensure mutual fit and understanding.", icon: <Phone /> },
              { num: "03", title: "Custom Proposal", desc: "You receive a detailed roadmap, timeline, and resource allocation plan.", icon: <FileText /> }
            ].map((step, idx) => (
              <StaggerItem key={idx}>
                <div className="border border-white/5 bg-white/[0.02] rounded-[16px] p-8 text-center relative overflow-hidden group h-full w-full">
                  <div className="absolute top-0 right-0 p-4 t-display italic text-white/5 group-hover:text-white/10 transition-colors">{step.num}</div>
                  <div className="w-12 h-12 rounded-full mx-auto mb-6 flex items-center justify-center bg-white/5 relative z-10" style={{ color: palette.primary }}>{step.icon}</div>
                  <h4 className="t-body font-medium text-white mb-3 relative z-10">{step.title}</h4>
                  <p className="t-body text-white/50 relative z-10 max-w-sm mx-auto">{step.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        {/* Section 6: FAQ */}
        <div className="w-full border-t border-white/10 pt-16">
          <FadeUp><h3 className="t-display font-light mb-8 text-center">Frequently Asked Questions</h3></FadeUp>
          <div className="w-full max-w-4xl mx-auto px-4">
            {FAQS.map((faq, i) => (
              <details key={faq.id || i} className="group border-b border-white/10 py-6 relative z-10 pointer-events-auto">
                <summary className="font-secondary text-[20px] md:text-[24px] font-light text-white cursor-pointer list-none flex justify-between items-center pr-4">
                  {faq.question}
                  <span className="transition-transform duration-300 group-open:rotate-180 text-white/50">
                    <ChevronDown className="w-5 h-5 text-white/40 flex-shrink-0" />
                  </span>
                </summary>
                <div className="pt-6 t-body text-white/60 max-w-3xl pr-12">
                  <p>{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
};

const AdminDashboard = ({ navigate }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await fetch('/api/get-leads');
        const data = await response.json();
        if (data.success && data.leads) {
          // Map DB snake_case back to camelCase expected by UI
          const formattedLeads = data.leads.map(lead => ({
            company: lead.company || 'Unknown',
            name: lead.name,
            stage: lead.brand_stage || 'Unknown',
            clusters: lead.identified_gaps || [],
            routes: lead.recommended_routes || [],
            score: lead.score || 85, // Add fallback score if missing
          }));
          setLeads(formattedLeads);
        }
      } catch (error) {
        console.error("Failed to fetch leads", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, []);

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-32 pb-24 w-full" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full px-[3%]">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="t-display font-light mb-2">Lead Intelligence Dashboard</h1>
            <p className="t-body text-white/40">Brand discoveries captured via Brand Scope Builder.</p>
          </div>
          <PremiumButton variant="ghost" onClick={() => navigate('home')} className="px-0 font-secondary">Exit System <ArrowRight className="w-4 h-4 ml-2" /></PremiumButton>
        </div>
        <div className="border border-white/10 rounded-[16px] overflow-hidden" style={{ backgroundColor: palette.panel }}>
          <div className="overflow-x-auto font-secondary">
            <table className="w-full text-left t-body">
              <thead className="bg-white/[0.02] border-b border-white/10 text-white/40 uppercase tracking-widest t-body">
                <tr>
                  <th className="p-6 font-medium">Lead Context</th>
                  <th className="p-6 font-medium">Brand Stage</th>
                  <th className="p-6 font-medium">Core Gap</th>
                  <th className="p-6 font-medium">Routes</th>
                  <th className="p-6 font-medium text-center">Score</th>
                  <th className="p-6 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr><td colSpan="6" className="p-12 text-center text-white/30 italic">Loading leads...</td></tr>
                ) : leads.length === 0 ? (
                  <tr><td colSpan="6" className="p-12 text-center text-white/30 italic">No leads captured yet.</td></tr>
                ) : (
                  leads.map((lead, i) => (
                    <tr key={i} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="p-6"><div className="font-medium text-white mb-1">{lead.company}</div><div className="t-body text-white/50 flex items-center gap-2"><User className="w-3 h-3" /> {lead.name}</div></td>
                      <td className="p-6 text-white/70 font-light">{lead.stage}</td>
                      <td className="p-6">
                        {lead.clusters && lead.clusters.length > 0 && (
                          <span className="px-3 py-1 rounded-full t-body border" style={{ backgroundColor: hexToRgba(palette.primary, 0.1), color: palette.primary, borderColor: hexToRgba(palette.primary, 0.2) }}>
                            {lead.clusters[0]}
                          </span>
                        )}
                      </td>
                      <td className="p-6 t-body text-white/60 font-light">{lead.routes ? lead.routes.join(', ') : ''}</td>
                      <td className="p-6 text-center"><span className={`font-secondary ${lead.score > 80 ? 'text-green-400' : 'text-yellow-400'}`}>{lead.score}</span></td>
                      <td className="p-6"><span className="px-3 py-1 rounded-full bg-white/5 text-white/70 t-body uppercase tracking-widest border border-white/10">New</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};


const Footer = ({ navigate }) => {
  const { SITE_SETTINGS } = useContext(GlobalContext);
  return (
    <footer className="border-t border-white/5 pt-20 pb-12 px-[3%] relative z-10 w-full text-left overflow-hidden" style={{ backgroundColor: 'var(--dynamic-bg, #010836)' }}>
      {/* Decorative geometric shapes — Flat illustration accent */}
      <div className="absolute top-8 right-[4%] w-[90px] h-[90px] rounded-full border-[3px] opacity-[0.04] pointer-events-none" style={{ borderColor: palette.primary }} />
      <div className="absolute bottom-12 right-[12%] w-[50px] h-[50px] rounded-[12px] border-[3px] opacity-[0.04] pointer-events-none rotate-45" style={{ borderColor: palette.accent }} />
      <div className="absolute top-1/2 left-[2%] w-[40px] h-[40px] rounded-full border-[2px] opacity-[0.03] pointer-events-none" style={{ borderColor: palette.blue }} />
      {/* Subtle hatching texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.015]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, white 0px, white 1px, transparent 1px, transparent 12px)', mixBlendMode: 'overlay' }} />
      <div className="relative z-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-8 mb-16 w-full">
          <div className="md:col-span-2 flex flex-col items-start pr-8">
            <div className="font-primary flex items-center gap-3 t-body font-medium tracking-wide mb-6 cursor-pointer" onClick={() => navigate('home')}>
              <img src="https://static.wixstatic.com/media/32f09f_d2e483f6417246ba946ed54bbb518bb8~mv2.png" alt="PurpleBlue House" className="h-8 w-auto object-contain shrink-0" />
              {SITE_SETTINGS?.title || "PurpleBlue House"}
            </div>
            <p className="t-body text-white/40 mb-6 max-w-sm">{SITE_SETTINGS?.footerTagline || SITE_SETTINGS?.description || "A premium brand, storytelling, and communication studio that understands your brand problem before you even speak to them."}</p>
            <div className="flex gap-4 mb-6">
              <a href={SITE_SETTINGS?.socialLinks?.linkedin || "https://www.linkedin.com/company/purpleblue-house"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-80 transition-all">
                <LinkedInOriginal className="w-6 h-6" />
              </a>
              <a href={SITE_SETTINGS?.socialLinks?.instagram || "https://www.instagram.com/purpleblue.house/?hl=en"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-80 transition-all">
                <InstagramOriginal className="w-6 h-6" />
              </a>
              <a href="mailto:namaste@purplebluehouse.com" className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-80 transition-all">
                <EmailOriginal className="w-6 h-6" />
              </a>
              <a href={SITE_SETTINGS?.contactPhone ? `https://wa.me/${SITE_SETTINGS.contactPhone.replace(/\D/g, '')}` : "https://wa.me/917567118899"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-80 transition-all">
                <WhatsAppOriginal className="w-6 h-6" />
              </a>
              <a href="https://x.com/PurpleBlueHouse" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-80 transition-all">
                <XOriginal className="w-6 h-6" />
              </a>
            </div>
          </div>
          <div className="flex flex-col items-start font-secondary md:col-span-1">
            <h4 className="text-white/80 font-medium mb-6 t-body">{SITE_SETTINGS?.navigation?.footerStudioLabel || 'Studio'}</h4>
            <div className="flex flex-col space-y-4 text-white/40 t-body font-light">
              <button onClick={() => navigate('home')} className="hover:text-white transition-colors text-left">{SITE_SETTINGS?.navigation?.navHome || 'Home'}</button>
              <button onClick={() => navigate('about')} className="hover:text-white transition-colors text-left">{SITE_SETTINGS?.navigation?.navAbout || 'About Us'}</button>
              <button onClick={() => navigate('method')} className="hover:text-white transition-colors text-left">The PBH Method</button>
              <button onClick={() => navigate('story')} className="hover:text-white transition-colors text-left">Our Story</button>
              <button onClick={() => navigate('team')} className="hover:text-white transition-colors text-left">The Team</button>
              <button onClick={() => navigate('journal')} className="hover:text-white transition-colors text-left">{SITE_SETTINGS?.navigation?.navJournal || 'The Journal'}</button>
            </div>
          </div>
          <div className="flex flex-col items-start font-secondary md:col-span-1">
            <h4 className="text-white/80 font-medium mb-6 t-body">{SITE_SETTINGS?.navigation?.footerServicesLabel || 'Services'}</h4>
            <div className="flex flex-col space-y-4 text-white/40 t-body font-light">
              <button onClick={() => navigate('services')} className="hover:text-white transition-colors text-left">Overview</button>
              <button onClick={() => navigate('service-detail/bb')} className="hover:text-white transition-colors text-left">Brand Boulevard</button>
              <button onClick={() => navigate('service-detail/sas')} className="hover:text-white transition-colors text-left">SciArt Saga</button>
              <button onClick={() => navigate('service-detail/stc')} className="hover:text-white transition-colors text-left">Storytelling Corner</button>
            </div>
          </div>
          <div className="flex flex-col items-start font-secondary md:col-span-1">
            <h4 className="text-white/80 font-medium mb-6 t-body">{SITE_SETTINGS?.navigation?.footerConnectLabel || 'Connect'}</h4>
            <div className="flex flex-col space-y-4 text-white/40 t-body font-light">
              <button onClick={() => navigate('contact')} className="hover:text-white transition-colors text-left">{SITE_SETTINGS?.navigation?.navContact || 'Contact Us'}</button>
              <button onClick={() => navigate('build-my-brand-blueprint')} className="hover:text-white transition-colors text-left whitespace-nowrap">{BRAND_BLUEPRINT_CTA}</button>
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 t-body sm:t-body font-medium text-white/30 uppercase tracking-widest gap-4 font-secondary w-full">
          <p>{SITE_SETTINGS?.footerCopyright || `© ${new Date().getFullYear()} PurpleBlue House. All rights reserved.`}</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3"><a href="/privacy-policy" onClick={e => { e.preventDefault(); navigate('privacy-policy'); }} className="hover:text-white">Privacy Policy</a><a href="/cookie-policy" onClick={e => { e.preventDefault(); navigate('cookie-policy'); }} className="hover:text-white">Cookie Policy</a><button type="button" className="hover:text-white uppercase" onClick={openCookieSettings}>Cookie Settings</button><a href="/terms" className="hover:text-white" onClick={e => { e.preventDefault(); navigate('terms'); }}>{SITE_SETTINGS?.navigation?.footerTerms || 'Terms'}</a></div>
        </div>
      </div>
    </footer>
  )
};

const sortByRef = (array, referenceArray, key = 'id') => {
  if (!array || !referenceArray) return array;
  const orderMap = new Map(referenceArray.map((item, index) => [item[key], index]));
  return [...array].sort((a, b) => {
    const indexA = orderMap.has(a[key]) ? orderMap.get(a[key]) : Infinity;
    const indexB = orderMap.has(b[key]) ? orderMap.get(b[key]) : Infinity;
    return indexA - indexB;
  });
};

const normalizeDeliverableId = (id) => String(id || '').trim().toUpperCase();

const getDeliverableSortNumber = (id) => {
  const match = normalizeDeliverableId(id).match(/^D(\d{3})$/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
};

const mergeDeliverablesWithFallback = (masterArray, sanityArray) => {
  const mergedById = new Map();

  (masterArray || []).forEach(item => {
    const id = normalizeDeliverableId(item?.id);
    if (id) mergedById.set(id, { ...item, id });
  });

  (sanityArray || []).forEach(item => {
    const id = normalizeDeliverableId(item?.id);
    if (!id) return;
    const local = mergedById.get(id);
    // The local masterlist is authoritative for any id it already defines —
    // it's the up-to-date CHANGE-spreadsheet sync, while Sanity's `deliverable`
    // documents can lag behind (stale names/interdependence from before a
    // rename/removal). Only take Sanity's data as-is for ids it uniquely adds.
    mergedById.set(id, local ? { ...item, ...local, id } : { ...item, id });
  });

  return Array.from(mergedById.values()).sort((a, b) => {
    const numA = getDeliverableSortNumber(a.id);
    const numB = getDeliverableSortNumber(b.id);
    if (numA !== numB) return numA - numB;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
};

const mergeWithFallback = (masterArray, sanityArray, sectionName) => {
  if (!masterArray) return [];

  // Unknown-Entry Detection
  if (process.env.NODE_ENV === 'development' && sanityArray) {
    sanityArray.forEach(sItem => {
      const match = masterArray.find(mItem => mItem.id === sItem.id);
      if (!match) {
        console.warn(`[Parity Audit] Unknown or un-ID'd CMS item in ${sectionName}:`, sItem.id || sItem.name || sItem.title || sItem.question);
      }
    });
  }

  return masterArray.map(masterItem => {
    let sanityItem = (sanityArray || []).find(item => item.id && item.id === masterItem.id);

    // Fuzzy matching fallback
    if (!sanityItem && sanityArray) {
      if (masterItem.name) sanityItem = sanityArray.find(item => item.name === masterItem.name);
      else if (masterItem.title) sanityItem = sanityArray.find(item => item.title === masterItem.title);
      else if (masterItem.question) sanityItem = sanityArray.find(item => item.question === masterItem.question);
    }

    if (!sanityItem) return masterItem;

    const merged = { ...masterItem, ...sanityItem };
    Object.keys(masterItem).forEach(key => {
      const isCoreField = ['id', 'route', 'type', 'order', 'name', 'title', 'question'].includes(key);
      
      if (sanityItem[key] === undefined && !isCoreField) {
        // If Sanity omits the content field, it means the user deleted it in the CMS.
        // We must set it to null so the frontend hides the section, rather than falling back to dummy data.
        merged[key] = null;
      }
    });
    return merged;
  });
};

// Team members need a different merge strategy than mergeWithFallback: that
// function only maps over the local master array, so a brand-new person added
// in Sanity Studio (one that doesn't match an existing placeholder by id/name)
// would be silently dropped and never appear on the site. This unions by id
// instead (falling back to Sanity's own `_id` for anyone without the optional
// custom id set) so editors can freely add or remove team members from Sanity.
const mergeTeamMembersWithFallback = (masterArray, sanityArray) => {
  if (!sanityArray || sanityArray.length === 0) return masterArray;

  const finalArray = [];

  sanityArray.forEach(sItem => {
    // Reconcile against an existing local placeholder by id, or exact name match.
    const localMatch = (masterArray || []).find(m => m.id && sItem.id && m.id === sItem.id)
      || (sItem.name ? (masterArray || []).find(m => m.name === sItem.name) : null);

    const key = localMatch?.id || sItem.id || sItem._id;
    if (!key) return;

    // Strip null/undefined values
    const defined = Object.fromEntries(
      Object.entries(sItem).filter(([, v]) => v != null)
    );

    const base = localMatch || {};
    const merged = { ...base, ...defined, id: key, category: sItem.category || base.category || 'coreTeam' };
    finalArray.push(merged);
  });

  return finalArray;
};

const assertParity = (masterArray, finalArray, sectionName) => {
  if (process.env.NODE_ENV === 'development') {
    if (masterArray.length !== finalArray.length) {
      console.error(`[Parity Audit] Length mismatch in ${sectionName}. Expected ${masterArray.length}, got ${finalArray.length}`);
    }
    masterArray.forEach((item, index) => {
      if (finalArray[index]?.id !== item.id) {
        console.error(`[Parity Audit] Order/ID mismatch in ${sectionName} at index ${index}. Expected ${item.id}, got ${finalArray[index]?.id}`);
      }
    });
  }
};


const renderHeroHeading = (sanityText, defaultText, animatedRenderer, plainRenderer) => {
  if (!sanityText || sanityText.trim() === defaultText.trim()) {
    return animatedRenderer();
  }
  return plainRenderer(sanityText);
};

// Removed FloatingBackButton component

export default function App() {
  const [routeState, setRouteState] = useState(() => {
    const path = window.location.pathname.replace(/^\/|\/$/g, '');
    if (!path) return { page: 'home', data: null };
    
    if (path.startsWith('article/')) return { page: 'article-detail', data: path.split('/')[1] };
    if (path.startsWith('work/') && path !== 'work') return { page: 'work-detail', data: path.split('/')[1] };
    if (path.startsWith('service-detail/')) return { page: 'service-detail', data: path.split('/')[1] };
    
    const validPages = ['home', 'about', 'method', 'story', 'team', 'services', 'work', 'journal', 'contact', 'terms', 'privacy-policy', 'cookie-policy', 'build-my-brand-blueprint', 'assessment', 'admin'];
    if (validPages.includes(path)) return { page: path, data: null };
    
    return { page: 'home', data: null };
  });
  const [activeServiceModal, setActiveServiceModal] = useState(null);

  const { data: sanityJournal } = useSanity(GET_JOURNAL_ARTICLES);
  const finalJournal = useMemo(() => {
    return sanityJournal?.length > 0 ? sortByRef(sanityJournal, JOURNAL_ARTICLES) : JOURNAL_ARTICLES;
  }, [sanityJournal]);

  const { data: sanityProblems } = useSanity(GET_PROBLEM_DATA);
  const finalProblems = useMemo(() => (
    sanityProblems?.length > 0 ? sortByRef(sanityProblems, PROBLEM_DATA, 'title').map(p => {
      const localItem = PROBLEM_DATA.find(pd => pd.title === p.title);
      return {
        ...p,
        type: localItem?.type || p.type || 'primary',
        icon: p.iconName === 'MessageSquare' ? <MessageSquare className="w-5 h-5" /> :
          p.iconName === 'Fingerprint' ? <Fingerprint className="w-5 h-5" /> :
            p.iconName === 'Activity' ? <Activity className="w-5 h-5" /> :
              p.iconName === 'Layers' ? <Layers className="w-5 h-5" /> : <Command className="w-5 h-5" />
      };
    }) : PROBLEM_DATA
  ), [sanityProblems]);

  const { data: sanitySettings } = useSanity(GET_SITE_SETTINGS);
  const finalSettings = useMemo(() => (
    sanitySettings || {
      homeHeroTitle: "Breakthroughs happen when strategy and execution move as one.",
      homeHeroSubtitle: "PurpleBlue House partners with visionary teams to build clear, scalable brand systems that turn complex innovations into market breakthroughs.",
      servicesHeader: "Three strategic routes.\nOne connected brand system.",
      servicesSubtext: "PBH services are not isolated offerings. They are designed as connected routes that help brands move from clarity to communication to execution.",
      journalHeader: "Thoughts, theories, and unpolished truths.",
      journalSubtext: "Explore our latest essays on brand building, deep-tech storytelling, and the SciArt methodology.",
      footerCTA: "Experience the method yourself."
    }
  ), [sanitySettings]);
  useEditableUiCopy(finalSettings?.uiCopy);

  // Union lineItems by id rather than letting Sanity's array wholesale-replace
  // the local one — otherwise a lineItem added locally (e.g. a new route
  // sub-group) but not yet added in the CMS would silently disappear whenever
  // Sanity is reachable, since object-spreading `lineItems` picks one array or
  // the other, not a merge of both. Mirrors the ID-union approach already used
  // for DELIVERABLES_MASTER via mergeDeliverablesWithFallback.
  const mergeRouteLineItems = (localItems, sanityItems) => {
    const byId = new Map((localItems || []).map(li => [li.id, li]));
    (sanityItems || []).forEach(li => {
      if (!li?.id) return;
      byId.set(li.id, { ...(byId.get(li.id) || {}), ...li });
    });
    return Array.from(byId.values());
  };

  const { data: sanityRoutes } = useSanity(GET_ROUTES_INFO);
  const finalRoutes = useMemo(() => (
    sanityRoutes?.length > 0 ? (() => {
      const sortedAcc = {};
      Object.keys(ROUTES_INFO).forEach(key => {
        const r = sanityRoutes.find(sr => sr.id === key);
        if (r) {
          sortedAcc[key] = {
            ...ROUTES_INFO[key],
            ...r,
            // Force the static core identifiers so Sanity data doesn't accidentally overwrite them
            // if a document is duplicated or has bad data in the CMS.
            title: ROUTES_INFO[key].title,
            desc: ROUTES_INFO[key].desc,
            bestFor: ROUTES_INFO[key].bestFor,
            expandedDesc: ROUTES_INFO[key].expandedDesc,
            type: ROUTES_INFO[key].type,
            lineItems: mergeRouteLineItems(ROUTES_INFO[key].lineItems, r.lineItems),
            icon: r.iconName === 'Fingerprint' ? <Fingerprint className="w-6 h-6" /> :
              r.iconName === 'Lightbulb' ? <Lightbulb className="w-6 h-6" /> : <Rocket className="w-6 h-6" />
          };
        } else {
          sortedAcc[key] = ROUTES_INFO[key];
        }
      });
      sanityRoutes.forEach(r => {
        if (!sortedAcc[r.id]) {
          sortedAcc[r.id] = {
            ...ROUTES_INFO[r.id],
            ...r,
            title: ROUTES_INFO[r.id]?.title || r.title,
            desc: ROUTES_INFO[r.id]?.desc || r.desc,
            bestFor: ROUTES_INFO[r.id]?.bestFor || r.bestFor,
            expandedDesc: ROUTES_INFO[r.id]?.expandedDesc || r.expandedDesc,
            type: ROUTES_INFO[r.id]?.type || r.type,
            lineItems: mergeRouteLineItems(ROUTES_INFO[r.id]?.lineItems, r.lineItems),
            icon: r.iconName === 'Fingerprint' ? <Fingerprint className="w-6 h-6" /> :
              r.iconName === 'Lightbulb' ? <Lightbulb className="w-6 h-6" /> : <Rocket className="w-6 h-6" />
          };
        }
      });
      return sortedAcc;
    })() : ROUTES_INFO
  ), [sanityRoutes]);

  const { data: sanityDeliverables } = useSanity(GET_DELIVERABLES);
  const finalDeliverables = useMemo(() => (
    (sanityDeliverables?.length > 0
      ? mergeDeliverablesWithFallback(DELIVERABLES_MASTER, sanityDeliverables)
      : DELIVERABLES_MASTER
    ).filter(d => !RETIRED_DELIVERABLE_IDS.has(d.id))
  ), [sanityDeliverables]);

  const { data: sanityQuiz } = useSanity(GET_QUIZ_QUESTIONS);
  // Only trust Sanity's quiz content if at least one of its question ids matches
  // the current local schema (id, multiSelect, routes-based weighting). Older CMS
  // content predates that schema (different ids, flat `weight`+`cluster` fields,
  // no `routes` array) and merging it positionally produces a mismatched quiz —
  // safer to fall back to the local questions entirely until the CMS is updated.
  const finalQuiz = useMemo(() => {
    const localQuizIds = new Set(QUIZ_QUESTIONS.map(q => q.id));
    const isQuizCmsCompatible = sanityQuiz?.length > 0 && sanityQuiz.some(q => localQuizIds.has(q.id));
    return isQuizCmsCompatible ? sortByRef(sanityQuiz, QUIZ_QUESTIONS).map((q, index) => {
      const fallbackQ = QUIZ_QUESTIONS.find(fq => fq.id === q.id || fq.title === q.title) || QUIZ_QUESTIONS[index];
      if (!fallbackQ) return q;
      return {
        ...q,
        title: q.title || fallbackQ.title,
        multiSelect: q.multiSelect ?? fallbackQ.multiSelect,
        options: (q.options && q.options.length > 0)
          ? q.options.map((sOpt, i) => {
              const fallbackOpt = fallbackQ.options[i];
              if (!fallbackOpt) return sOpt;
              return {
                ...fallbackOpt,
                ...sOpt,
                id: fallbackOpt.id,
                routes: sOpt.routes || fallbackOpt.routes
              };
            })
          : fallbackQ.options
      };
    }) : QUIZ_QUESTIONS;
  }, [sanityQuiz]);

  const { data: sanityCaseStudies, loading: caseStudiesLoading } = useSanity(CASE_STUDIES_QUERY);
  const finalCaseStudies = useMemo(() => {
    const finalCaseStudiesSource = sanityCaseStudies?.length > 0 ? sanityCaseStudies : CASE_STUDIES;
    return finalCaseStudiesSource
      .filter(cs => cs && cs.client && String(cs.client).trim().length > 0)
      .map(cs => {
        const id = normalizeCaseStudyUrlId(cs, CASE_STUDIES);
        const fallbackCaseStudy = CASE_STUDIES.find((item) => (
          item.id === id ||
          String(item.client || '').trim().toLowerCase() === String(cs.client || '').trim().toLowerCase()
        ));
        const tags = normalizeCaseStudyTags(cs.tags);

        const rawSector = (cs.sector === 'Other' && cs.customSector) ? cs.customSector : (cs.sector || fallbackCaseStudy?.sector);
        let resolvedSector = typeof rawSector === 'string' ? rawSector.trim() : '';
        if (resolvedSector.toLowerCase() === 'other' && cs.customSector && typeof cs.customSector === 'string' && cs.customSector.trim()) {
          resolvedSector = cs.customSector.trim();
        }
        if (resolvedSector.toLowerCase() === 'other') {
          resolvedSector = (fallbackCaseStudy?.sector && fallbackCaseStudy.sector.toLowerCase() !== 'other')
            ? fallbackCaseStudy.sector.trim()
            : '';
        }

        return {
          ...cs,
          id,
          sector: resolvedSector || fallbackCaseStudy?.sector,
          customSector: (typeof cs.customSector === 'string' ? cs.customSector.trim() : '') || fallbackCaseStudy?.customSector,
          tags: tags.length > 0 ? tags : normalizeCaseStudyTags(fallbackCaseStudy?.tags),
        };
      });
  }, [sanityCaseStudies]);

  const { data: sanityTeamMembers } = useSanity(GET_TEAM_MEMBERS);
  // Team members support free add/remove from Sanity (unlike the other fixed-
  // roster sections), so this intentionally doesn't call assertParity — a
  // different team-member count than the local placeholder list is expected.
  const finalTeamMembers = useMemo(() => mergeTeamMembersWithFallback(TEAM_MEMBERS_MASTER, sanityTeamMembers), [sanityTeamMembers]);

  const { data: sanityCoreValues } = useSanity(GET_CORE_VALUES);
  const finalCoreValues = useMemo(() => mergeWithFallback(CORE_VALUES_MASTER, sanityCoreValues, "Core Values"), [sanityCoreValues]);
  assertParity(CORE_VALUES_MASTER, finalCoreValues, "Core Values");

  // Get Timeline directly from the new Site Settings fields
  const finalTimeline = finalSettings?.storyPage?.timeline?.length > 0
    ? finalSettings.storyPage.timeline
    : TIMELINE_MASTER;

  const { data: sanityFramework } = useSanity(GET_FRAMEWORK);
  const finalFramework = useMemo(() => mergeWithFallback(FRAMEWORK_MASTER, sanityFramework, "Framework"), [sanityFramework]);
  assertParity(FRAMEWORK_MASTER, finalFramework, "Framework");

  const { data: sanityFaqs } = useSanity(GET_FAQS);
  const finalFaqs = useMemo(() => (sanityFaqs?.length > 0 ? sanityFaqs : FAQS_MASTER), [sanityFaqs]);

  // Brand Scope Builder copy — a dedicated Sanity section covering the
  // assessment tool's interface text not already covered by
  // SITE_SETTINGS.assessmentPage. No local master list needed since every
  // reference below already carries its own hardcoded fallback text.
  const { data: sanityScopeBuilder } = useSanity(GET_SCOPE_BUILDER_CONTENT);
  const finalScopeBuilder = useMemo(() => sanityScopeBuilder || {}, [sanityScopeBuilder]);

  const globalData = useMemo(() => ({
    JOURNAL_ARTICLES: finalJournal,
    PROBLEM_DATA: finalProblems,
    SITE_SETTINGS: finalSettings,
    ROUTES_INFO: finalRoutes,
    DELIVERABLES_MASTER: finalDeliverables,
    QUIZ_QUESTIONS: finalQuiz,
    CASE_STUDIES: finalCaseStudies,
    CASE_STUDIES_LOADING: caseStudiesLoading,
    TEAM_MEMBERS: finalTeamMembers,
    CORE_VALUES: finalCoreValues,
    TIMELINE: finalTimeline,
    FRAMEWORK: finalFramework,
    FAQS: finalFaqs,
    SCOPE_BUILDER_CONTENT: finalScopeBuilder
  }), [finalJournal, finalProblems, finalSettings, finalRoutes, finalDeliverables, finalQuiz, finalCaseStudies, caseStudiesLoading, finalTeamMembers, finalCoreValues, finalTimeline, finalFramework, finalFaqs, finalScopeBuilder]);

  const navigate = (path, data = null) => {
    let urlPath = path;
    if (path.startsWith('service-modal/')) {
      setActiveServiceModal(path.split('/')[1]);
      return; // Do not push state for modals
    } else if (path.startsWith('service-detail/')) {
      setRouteState({ page: 'service-detail', data: path.split('/')[1] });
      setActiveServiceModal(null);
    } else if (path.startsWith('services/') && path !== 'services') {
      setActiveServiceModal(path.split('/')[1]);
      return; // Do not push state for modals
    } else if (path.startsWith('article/')) {
      setRouteState({ page: 'article-detail', data: path.split('/')[1] });
      setActiveServiceModal(null);
    } else if (path.startsWith('work/') && path !== 'work') {
      setRouteState({ page: 'work-detail', data: path.split('/')[1] });
      setActiveServiceModal(null);
    } else {
      setRouteState({ page: path, data });
      setActiveServiceModal(null);
      if (path === 'home') urlPath = '/';
    }
    
    // Update the browser URL without refreshing so the links are shareable
    if (urlPath !== '/') {
      window.history.pushState({}, '', `/${urlPath}`);
    } else {
      window.history.pushState({}, '', '/');
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(/^\/|\/$/g, '');
      setActiveServiceModal(null); // Ensure modals close on back navigation
      
      if (!path) {
        setRouteState({ page: 'home', data: null });
        return;
      }
      
      if (path.startsWith('article/')) {
        setRouteState({ page: 'article-detail', data: path.split('/')[1] });
        return;
      }
      if (path.startsWith('work/') && path !== 'work') {
        setRouteState({ page: 'work-detail', data: path.split('/')[1] });
        return;
      }
      if (path.startsWith('service-detail/')) {
        setRouteState({ page: 'service-detail', data: path.split('/')[1] });
        return;
      }
      
      const validPages = ['home', 'about', 'method', 'story', 'team', 'services', 'work', 'journal', 'contact', 'terms', 'privacy-policy', 'cookie-policy', 'build-my-brand-blueprint', 'assessment', 'admin'];
      if (validPages.includes(path)) {
        setRouteState({ page: path, data: null });
        return;
      }
      
      setRouteState({ page: 'home', data: null });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    let title = "PurpleBlue House | Breakthrough Brand Communication";
    let description = "We co-create breakthrough brands backed by strategic logic and SciArt execution.";

    switch (routeState.page) {
      case 'about':
        title = "About Us | PurpleBlue House";
        description = "Discover our SciArt philosophy, vision, and mission to elevate innovation globally.";
        break;
      case 'method':
        title = "The PBH Method | PurpleBlue House";
        description = "Explore our 4-step strategic framework: Discovery, Diagnosis, Route Mapping, and Scope Building.";
        break;
      case 'story':
        title = "Our Story | PurpleBlue House";
        description = "The journey of PurpleBlue House: Where science meets art to build unbreakable breakthrough brands.";
        break;
      case 'team':
        title = "The Team | PurpleBlue House";
        description = "Meet the innovators, strategists, and artists behind PurpleBlue House.";
        break;
      case 'services':
        title = "Consulting Ecosystems | PurpleBlue House";
        description = "Three strategic routes. One connected brand system. Discover Brand Boulevard, SciArt Saga, and Storytelling Corner.";
        break;
      case 'work':
        title = "Selected Work | PurpleBlue House";
        description = "Case studies and full visual archive proving our thinking across strategy, identity, and campaigns.";
        break;
      case 'work-detail': {
        const cStudy = finalCaseStudies.find(c => c.id === routeState.data);
        title = cStudy?.seoTitle || (cStudy?.client ? `${cStudy.client} | PurpleBlue House Work` : "Case Study | PurpleBlue House");
        description = cStudy?.metaDescription || description;
        break;
      }
      case 'journal':
        title = "The Journal | PurpleBlue House";
        description = "Essays, frameworks, and perspectives on building breakthrough brands that matter.";
        break;
      case 'article-detail': {
        const article = finalJournal.find(a => a.id === routeState.data);
        title = article?.seoTitle || (article?.title ? `${article.title} | PurpleBlue House Journal` : "Journal Article | PurpleBlue House");
        description = article?.metaDescription || description;
        break;
      }
      case 'contact':
        title = "Contact Us | PurpleBlue House";
        description = "Start with a conversation. Or start with clarity. Reach out to the PurpleBlue House team.";
        break;
      case 'privacy-policy':
        title = 'Privacy Policy | PurpleBlue House';
        description = 'How PurpleBlue House handles personal data and privacy enquiries.';
        break;
      case 'cookie-policy':
        title = 'Cookie Policy | PurpleBlue House';
        description = 'Cookie and tracking technologies, consent and your choices.';
        break;
      case 'build-my-brand-blueprint':
      case 'assessment':
        title = "Build Your Brand Scope | PurpleBlue House";
        description = "Map your brand gaps and build a strategic scope before the first call.";
        break;
      case 'admin':
        title = "Lead Intelligence | PBH Admin";
        break;
      default:
        break;
    }

    document.title = title;

    // Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;

    // Inject JSON-LD Schema for SEO/AIO/GEO
    let existingSchema = document.getElementById('pbh-schema-markup');
    if (existingSchema) existingSchema.remove();

    if (routeState.page === 'work-detail' || routeState.page === 'article-detail') {
      const dataObj = routeState.page === 'work-detail'
        ? finalCaseStudies.find(c => c.id === routeState.data)
        : finalJournal.find(a => a.id === routeState.data);

      if (dataObj) {
        const faqs = dataObj.pageFaqs || []; // Fallback to empty if not set, preventing generic FAQ pollution
        const schemaObj = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": routeState.page === 'work-detail' ? "ItemPage" : "Article",
              "headline": dataObj.seoTitle || dataObj.title || dataObj.client,
              "description": dataObj.metaDescription || description,
              "keywords": dataObj.focusKeyword || ""
            }
          ]
        };

        // If page-specific FAQs exist, inject FAQ schema
        if (faqs.length > 0) {
          schemaObj["@graph"].push({
            "@type": "FAQPage",
            "mainEntity": faqs.map(faq => ({
              "@type": "Question",
              "name": faq.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
              }
            }))
          });
        }

        const script = document.createElement('script');
        script.id = 'pbh-schema-markup';
        script.type = 'application/ld+json';
        script.text = JSON.stringify(schemaObj);
        document.head.appendChild(script);
      }
    }

  }, [routeState.page, routeState.data, finalCaseStudies, finalJournal]);

  return (
    <GlobalContext.Provider value={globalData}>
      <div className="min-h-screen text-[#F4F4F5] w-full selection:text-white font-secondary" style={{ backgroundColor: palette.bgDeep, scrollBehavior: 'smooth', '--tw-selection-color': palette.primary + '4D' }}>
        <CookieBanner />
        <GlobalFilmGrain />
        <BrandAura />
        <CustomCursor />
        {routeState.page !== 'admin' && <Header navigate={navigate} current={routeState.page} />}
        {/* Removed FloatingBackButton */}

        <div id="site-blur-layer" className="transition-[filter,transform,opacity] duration-300 ease-out">
          <main className="w-full min-h-screen flex flex-col">
            <AnimatePresence mode="wait">
              {routeState.page === 'home' && <HomePage key="home" navigate={navigate} />}
              {routeState.page === 'about' && <AboutPage key="about" navigate={navigate} />}
              {routeState.page === 'method' && <MethodPage key="method" navigate={navigate} />}
              {routeState.page === 'story' && <OurStoryPage key="story" navigate={navigate} />}
              {routeState.page === 'team' && <TeamPage key="team" navigate={navigate} />}
              {routeState.page === 'services' && <ServicesPage key="services" navigate={navigate} />}
              {routeState.page === 'service-detail' && <ServiceDetailPage key={`service-detail-${routeState.data}`} navigate={navigate} routeId={routeState.data} />}
              {routeState.page === 'work' && <WorkPage key="work" navigate={navigate} />}
              {routeState.page === 'work-detail' && <WorkDetailPage key={`work-detail-${routeState.data}`} navigate={navigate} projectId={routeState.data} />}
              {routeState.page === 'journal' && <JournalPage key="journal" navigate={navigate} />}
              {routeState.page === 'article-detail' && <ArticlePage key={`article-detail-${routeState.data}`} navigate={navigate} articleId={routeState.data} />}
              {routeState.page === 'contact' && <ContactPage key="contact" navigate={navigate} />}
              {routeState.page === 'terms' && <TermsPage key="terms" navigate={navigate} />}
              {routeState.page === 'privacy-policy' && <LegalPolicyPage key="privacy-policy" type="privacy" />}
              {routeState.page === 'cookie-policy' && <LegalPolicyPage key="cookie-policy" type="cookie" />}
              {(routeState.page === 'build-my-brand-blueprint' || routeState.page === 'assessment') && <StrategicEngine key="engine" navigate={navigate} />}

              {routeState.page === 'admin' && <AdminDashboard key="admin" navigate={navigate} />}
            </AnimatePresence>
          </main>

          {routeState.page !== 'admin' && routeState.page !== 'assessment' && <Footer navigate={navigate} />}
        </div>

        <AnimatePresence>
          {activeServiceModal && <ServiceModal routeId={activeServiceModal} onClose={() => setActiveServiceModal(null)} navigate={navigate} />}
        </AnimatePresence>
      </div>
    </GlobalContext.Provider>
  );
}
