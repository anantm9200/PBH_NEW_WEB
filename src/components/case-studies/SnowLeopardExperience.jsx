import { navigationHref, followLink } from '../../lib/navigation';
import React, { useRef, useState, useEffect } from 'react';
import CaseStudyTeamCredits from './CaseStudyTeamCredits';
import { motion, useScroll, useTransform, useInView, AnimatePresence, useSpring, useMotionValue, animate, useMotionValueEvent } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import CaseStudyVideoHero, { hasVideoHeroSource } from './CaseStudyVideoHero';
import { getSafeEmbedUrl } from '../../lib/videoUtils';
import CaseStudyMedia, { normalizeMediaItems, getMediaUrl, isVideoMedia, isGifMedia } from './CaseStudyMedia';
import CaseStudySectorPill from './CaseStudySectorPill';
import PreVideoMedia from './PreVideoMedia';
import CaseStudyPortfolioReturn from './CaseStudyPortfolioReturn';
import { GlobalContext } from '../../App';

const useIsMobile = () => {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile(); // Check immediately on mount
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  return isMobile;
};

// --- PLANETARY SWARM COMPONENT (World Map Background, Full Screen, Tap to cycle) ---
const DynamicBgSetter = ({ bg, btnBg }) => { React.useEffect(() => { document.documentElement.style.setProperty('--dynamic-bg', bg); if(btnBg) document.documentElement.style.setProperty('--dynamic-btn-bg', btnBg); return () => { document.documentElement.style.removeProperty('--dynamic-bg'); document.documentElement.style.removeProperty('--dynamic-btn-bg'); } }, [bg, btnBg]); return null; };

const asOptionalText = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const getStatContent = (stat) => {
  if (!stat) return null;
  const label = asOptionalText(stat.label);
  const value = asOptionalText(stat.value || stat.val);
  if (!label && !value) return null;
  return { label, value };
};

// Split a body paragraph into two balanced halves (for the two-column editorial layout).
// Prefers a clean break at a sentence boundary; falls back to the word midpoint.
// Returns [left, right]; right is null when the text is too short to split gracefully.
const splitBodyInTwo = (text) => {
  const clean = asOptionalText(text);
  if (!clean) return [null, null];
  const sentences = clean.match(/[^.!?]+[.!?]+[)\]'"`’”]*\s*/g);
  if (sentences && sentences.length >= 2) {
    const mid = Math.ceil(sentences.length / 2);
    return [sentences.slice(0, mid).join('').trim(), sentences.slice(mid).join('').trim()];
  }
  const words = clean.split(/\s+/);
  if (words.length < 14) return [clean, null];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
};

// Brand accent presets for the narrative blocks (`soft` is an open rgba prefix).
const NARRATIVE_ACCENTS = {
  cyan:   { line: '#22D3EE', label: '#A5B4FC', soft: 'rgba(34,211,238,',  dim: 'rgba(34,211,238,0.05)' },
  indigo: { line: '#818CF8', label: '#C4B5FD', soft: 'rgba(129,140,248,', dim: 'rgba(129,140,248,0.05)' },
  violet: { line: '#A78BFA', label: '#DDD6FE', soft: 'rgba(167,139,250,', dim: 'rgba(167,139,250,0.05)' },
};

/* Cohesive premium narrative block — numbered index, accent bar, two-column
   balanced body (half-left / half-right) with a glowing center divider. */
const NarrativeBlock = ({ index, label, paragraphs, accent = 'cyan', align = 'left' }) => {
  const a = NARRATIVE_ACCENTS[accent] || NARRATIVE_ACCENTS.cyan;
  const ps = (paragraphs || []).filter((p) => asOptionalText(p));
  if (ps.length === 0) return null;

  let left, right;
  if (ps.length >= 2) {
    left = ps[0];
    right = ps.slice(1).join('\n\n');
  } else {
    [left, right] = splitBodyInTwo(ps[0]);
  }
  const rightAlign = align === 'right';

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '400px' }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-5xl mx-auto"
    >
      {/* Giant index numeral bleeding behind the panel */}
      <span
        className={`absolute -top-12 md:-top-20 ${rightAlign ? 'right-0 md:-right-6' : 'left-0 md:-left-6'} t-body font-medium font-primary font-bold leading-none pointer-events-none select-none`}
        style={{ color: a.dim, zIndex: 0 }}
      >
        {index}
      </span>

      {/* Glass panel */}
      <div
        className="relative z-10 rounded-[28px] md:rounded-[36px] overflow-hidden p-8 md:p-14 lg:p-16 backdrop-blur-xl"
        style={{
          background: 'linear-gradient(145deg, rgba(15,10,46,0.72) 0%, rgba(21,13,58,0.6) 40%, rgba(13,20,69,0.6) 100%)',
          boxShadow: `0 12px 70px ${a.soft}0.16), 0 0 0 1px rgba(129,140,248,0.12)`,
        }}
      >
        {/* Accent top bar */}
        <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${a.line}, transparent)` }} />

        {/* Ambient glow orb */}
        <motion.div
          animate={{ scale: [1, 1.25, 1], opacity: [0.18, 0.36, 0.18] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute -top-24 ${rightAlign ? '-left-24' : '-right-24'} w-[340px] h-[340px] rounded-full pointer-events-none`}
          style={{ background: `radial-gradient(circle, ${a.soft}0.26) 0%, ${a.soft}0.08) 40%, transparent 70%)` }}
        />

        {/* Header: index + label */}
        <motion.div
          initial={{ opacity: 0, x: rightAlign ? 10 : -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className={`relative flex items-center gap-4 mb-10 md:mb-12 ${rightAlign ? 'flex-row-reverse text-right' : ''}`}
        >
          <span className="text-[17px] md:text-[22px] font-primary font-bold tabular-nums" style={{ color: a.label, opacity: 0.55 }}>{index}</span>
          <span className="h-[2px] w-10 rounded-full" style={{ background: `linear-gradient(90deg, ${a.line}, transparent)` }} />
          <span className="text-[17px] md:text-[22px] uppercase tracking-[0.5em] font-primary" style={{ color: a.label }}>{label}</span>
        </motion.div>

        {/* Two-column balanced body */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-y-7 md:gap-x-16">
          {right && (
            <div
              className="hidden md:block absolute left-1/2 top-1 bottom-1 -translate-x-1/2 w-[1px] pointer-events-none"
              style={{ background: `linear-gradient(180deg, transparent, ${a.soft}0.45) 20%, ${a.soft}0.4) 50%, ${a.soft}0.45) 80%, transparent)` }}
            />
          )}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`whitespace-pre-line text-[17px] md:text-[22px] font-secondary leading-[1.85] text-white/95 tracking-wide md:pr-2 ${right ? '' : 'md:col-span-2 md:max-w-3xl'}`}
          >
            {left}
          </motion.p>
          {right && (
            <motion.p initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="t-body whitespace-pre-line text-white/80 tracking-wide md:pl-2"
            >
              {right}
            </motion.p>
          )}
        </div>
      </div>
    </motion.section>
  );
};

// ── CHIC STICKY SCROLLYTELLING COMPONENT ──

// ── PINNED SCROLL JACKED LAYOUT ──
const StickyScrollytellingGrid = ({ content, isCreatorsConnect, isObserverResearch, isAmericanChemical }) => {
  const containerRef = useRef(null);

  // Track scroll progress purely within this specific section container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // PERF: the ambient particle/light layers below run infinite CSS/JS
  // animations; only render them while this (very tall) section is actually
  // near the viewport so they don't keep animating once scrolled past.
  const isSectionInView = useInView(containerRef, { margin: '200px' });

  const [activeIndex, setActiveIndex] = useState(0);
  
  // Parse content into sections
  const executionBlocks = content.solution2 ? content.solution2.split(/\n+/) : [];
  const strategicIntro = content.solution1 || (executionBlocks.length > 0 ? executionBlocks[0] : null);
  const remainingExecution = content.solution1 ? executionBlocks : executionBlocks.slice(1);

  const sections = [];
  if (content.about) {
    sections.push({
      id: 'about',
      word: 'ABOUT',
      color: 'cyan',
      subtitle: 'ABOUT THE BRAND',
      paragraphs: [content.about],
      borderColor: isCreatorsConnect ? 'border-[#c4b5fd]/20' : isObserverResearch ? 'border-[#f472b6]/20' : 'border-cyan-500/20',
      shadow: isCreatorsConnect ? 'shadow-[0_0_50px_rgba(196,181,253,0.15)]' : isObserverResearch ? 'shadow-[0_0_50px_rgba(244,114,182,0.15)]' : 'shadow-[0_0_50px_rgba(34,211,238,0.15)]',
      dotColor: isCreatorsConnect ? 'bg-[#c4b5fd]' : isObserverResearch ? 'bg-[#f472b6]' : 'bg-cyan-300',
      dotShadow: isCreatorsConnect ? 'shadow-[0_0_15px_rgba(196,181,253,0.8)]' : isObserverResearch ? 'shadow-[0_0_15px_rgba(244,114,182,0.8)]' : 'shadow-[0_0_15px_rgba(103,232,249,0.8)]',
      scanColor: isCreatorsConnect ? 'via-[#c4b5fd]/20' : isObserverResearch ? 'via-[#f472b6]/20' : 'via-cyan-400/20',
      hoverGrad: isCreatorsConnect ? 'from-[#a891eb]/40 via-[#8a70d6]/10 to-transparent' : isObserverResearch ? 'from-[#9d174d]/40 via-[#831843]/10 to-transparent' : 'from-cyan-900/40 via-purple-900/10 to-transparent',
      textColor: isCreatorsConnect ? 'text-[#e5e0ff]' : isObserverResearch ? 'text-[#fbcfe8]' : 'text-cyan-400',
      lineColor: isCreatorsConnect ? 'bg-[#c4b5fd]' : isObserverResearch ? 'bg-[#f472b6]' : 'bg-cyan-400'
    });
  }
  if (content.problem) {
    sections.push({
      id: 'problem',
      word: 'PROBLEM',
      color: 'purple',
      subtitle: 'THE PROBLEM',
      paragraphs: [content.problem],
      borderColor: isCreatorsConnect ? 'border-[#c4b5fd]/20' : isObserverResearch ? 'border-[#f472b6]/20' : 'border-purple-500/20',
      shadow: isCreatorsConnect ? 'shadow-[0_0_50px_rgba(196,181,253,0.15)]' : isObserverResearch ? 'shadow-[0_0_50px_rgba(244,114,182,0.15)]' : 'shadow-[0_0_50px_rgba(168,85,247,0.15)]',
      dotColor: isCreatorsConnect ? 'bg-[#c4b5fd]' : isObserverResearch ? 'bg-[#f472b6]' : 'bg-purple-400',
      dotShadow: isCreatorsConnect ? 'shadow-[0_0_15px_rgba(196,181,253,0.8)]' : isObserverResearch ? 'shadow-[0_0_15px_rgba(244,114,182,0.8)]' : 'shadow-[0_0_15px_rgba(192,132,252,0.8)]',
      scanColor: isCreatorsConnect ? 'via-[#c4b5fd]/20' : isObserverResearch ? 'via-[#f472b6]/20' : 'via-purple-400/20',
      hoverGrad: isCreatorsConnect ? 'from-[#a891eb]/40 via-[#8a70d6]/10 to-transparent' : isObserverResearch ? 'from-[#9d174d]/40 via-[#831843]/10 to-transparent' : 'from-purple-900/40 via-blue-900/10 to-transparent',
      textColor: isCreatorsConnect ? 'text-[#e5e0ff]' : isObserverResearch ? 'text-[#fbcfe8]' : 'text-purple-400',
      lineColor: isCreatorsConnect ? 'bg-[#c4b5fd]' : isObserverResearch ? 'bg-[#f472b6]' : 'bg-purple-400'
    });
  }
  if (strategicIntro || remainingExecution.length > 0) {
    const p = [];
    if (strategicIntro) p.push(strategicIntro);
    p.push(...remainingExecution);
    sections.push({
      id: 'solution',
      word: 'SOLUTION',
      color: 'blue',
      subtitle: 'SOLUTION',
      paragraphs: p,
      borderColor: isCreatorsConnect ? 'border-[#c4b5fd]/20' : isObserverResearch ? 'border-[#f472b6]/20' : 'border-blue-500/20',
      shadow: isCreatorsConnect ? 'shadow-[0_0_50px_rgba(196,181,253,0.15)]' : isObserverResearch ? 'shadow-[0_0_50px_rgba(244,114,182,0.15)]' : 'shadow-[0_0_50px_rgba(59,130,246,0.15)]',
      dotColor: isCreatorsConnect ? 'bg-[#c4b5fd]' : isObserverResearch ? 'bg-[#f472b6]' : 'bg-blue-400',
      dotShadow: isCreatorsConnect ? 'shadow-[0_0_15px_rgba(196,181,253,0.8)]' : isObserverResearch ? 'shadow-[0_0_15px_rgba(244,114,182,0.8)]' : 'shadow-[0_0_15px_rgba(96,165,250,0.8)]',
      scanColor: isCreatorsConnect ? 'via-[#c4b5fd]/20' : isObserverResearch ? 'via-[#f472b6]/20' : 'via-blue-400/20',
      hoverGrad: isCreatorsConnect ? 'from-[#a891eb]/40 via-[#8a70d6]/10 to-transparent' : isObserverResearch ? 'from-[#9d174d]/40 via-[#831843]/10 to-transparent' : 'from-blue-900/40 via-cyan-900/10 to-transparent',
      textColor: isCreatorsConnect ? 'text-[#e5e0ff]' : isObserverResearch ? 'text-[#fbcfe8]' : 'text-blue-400',
      lineColor: isCreatorsConnect ? 'bg-[#c4b5fd]' : isObserverResearch ? 'bg-[#f472b6]' : 'bg-blue-400'
    });
  }

  // Update active slide based on scroll percentage within the container
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const index = Math.min(sections.length - 1, Math.floor(v * sections.length));
    setActiveIndex(index);
  });

  const activeData = sections[activeIndex];
  const isSolutionSection = activeData?.id === 'solution';
  const [isOrbHovered, setIsOrbHovered] = useState(false);

  return (
    // The physical tall container that lets the user scroll. (e.g. 3 sections = 300vh)
    <section
      ref={containerRef}
      className="w-full relative"
      style={{ height: `${sections.length * 75}dvh`, clipPath: 'inset(0)' }}
    >

      {/* ── THE PINNED/STICKY VIEWPORT ── */}
      <div className="sticky top-0 h-dvh w-full flex items-center justify-center overflow-hidden">

        {/* SMOOTH DARKENING OVERLAY */}
        {isCreatorsConnect ? (
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-[#2a1b41]/50 to-[#2a1b41] transition-colors duration-1000" />
        ) : isObserverResearch ? (
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-[#4A143C]/50 to-[#4A143C] transition-colors duration-1000" />
        ) : isAmericanChemical ? (
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-[#0b1423]/95 to-[#070c14] transition-colors duration-1000" />
        ) : (
          <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#001e2e] to-[#00111e] transition-colors duration-1000" />
        )}

        {/* SUBTLE GRID OVERLAY */}
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '80px 80px' }} />

        {/* VOLUMETRIC LIGHT & PARTICLES — PERF: only animate while in/near view */}
        {!isMobile && isSectionInView && (
          <div className="hidden md:block absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Star particles */}
            <motion.div
              animate={{ y: [0, -100] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIwLjUiIGZpbGw9IiNmZmYiIG9wYWNpdHk9IjAuNiIvPjxjaXJjbGUgY3g9IjE1MCIgY3k9IjI1MCIgcj0iMC41IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIwLjMiLz48Y2lyY2xlIGN4PSIyODAiIGN5PSIxMjAiIHI9IjAuOCIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iMC44Ii8+PGNpcmNsZSBjeD0iMzIwIiBjeT0iMzIwIiByPSIwLjUiIGZpbGw9IiNmZmYiIG9wYWNpdHk9IjAuNSIvPjwvc3ZnPg==')] opacity-40 mix-blend-screen h-[200%]"
            />

            <motion.div
              animate={{ opacity: [0.05, 0.1, 0.05], scale: [1, 1.05, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 left-1/4 w-[50vw] h-[100vh] bg-gradient-to-b from-blue-400/5 to-transparent blur-[120px] transform -rotate-12"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.02)_0%,transparent_80%)]" />
          </div>
        )}

        {/* GIANT BACKGROUND TYPOGRAPHY — completely visible behind content */}
        <div className="absolute inset-0 z-0 flex items-center justify-start pointer-events-none pl-6 md:pl-8 lg:pl-10 xl:pl-12 overflow-visible">
          <motion.div
            style={{ y: useTransform(scrollYProgress, [0, 1], ['-2%', '2%']) }}
            className="w-full flex items-center"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeData.word}
                initial={{ opacity: 0, x: -50, filter: 'blur(8px)' }}
                animate={{ opacity: 0.45, x: 0, filter: 'blur(2px)' }}
                exit={{ opacity: 0, filter: 'blur(16px)' }}
                transition={{ 
                  opacity: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                  filter: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
                }}
                className={`absolute text-[16vw] md:text-[11vw] lg:text-[9.5vw] xl:text-[9vw] font-primary font-bold leading-none tracking-tight ${isCreatorsConnect ? 'text-[#c4b5fd]' : isObserverResearch ? 'text-[#fbcfe8]' : 'text-[#1e2e54]'} whitespace-nowrap origin-left mix-blend-screen`}
              >
                {activeData.word}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        <div className="relative flex flex-col w-full max-w-[1400px] mx-auto px-6 md:px-12 z-10 h-full">
          


          {/* ASYMMETRICAL EDITORIAL CONTENT BLOCK (Spatial Orbital) */}
          <div className={`h-full flex items-center relative z-20 pointer-events-none ${isSolutionSection ? 'w-screen left-1/2 -translate-x-1/2 justify-end px-4 md:px-8 lg:px-12' : 'w-full lg:justify-end lg:-mr-4 xl:-mr-8'}`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeData.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`w-full pointer-events-auto relative ${isSolutionSection ? 'max-w-[calc(100vw-2rem)] md:max-w-[calc(100vw-4rem)] lg:max-w-[1080px] xl:max-w-[1180px] 2xl:max-w-[1260px]' : 'max-w-[780px] lg:translate-x-0'}`}
                onMouseEnter={() => setIsOrbHovered(true)}
                onMouseLeave={() => setIsOrbHovered(false)}
              >
                <div className={`relative z-10 py-8 sm:py-12 w-full rounded-[2rem] backdrop-blur-md shadow-2xl border border-white/5 ${isSolutionSection ? 'pl-4 pr-3 sm:pl-8 sm:pr-5 lg:pl-10 lg:pr-6' : 'px-4 sm:px-8'}`} style={{ backgroundColor: `${dynamicBgColor}CC` }}>
                  {/* PERF: same in-view gating as the ambient particle layers above — this component drives several infinite Framer Motion loops (rotating ring, orbit progress) that shouldn't keep running once the sticky section is scrolled out of view */}
                  {isSectionInView && <SpatialOrbitalText activeData={activeData} isHovered={isOrbHovered} />}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
};

const PlanetarySwarm = ({ images, currentAssetIndex, setCurrentAssetIndex, title, subtext, worldMapImage, isCreatorsConnect, isObserverResearch, isAmericanChemical }) => {
  const hasIntro = title || subtext;
  const backgroundSlots = [
    { left: '16%', top: '30%', scale: 0.34, opacity: 0.48 },
    { left: '29%', top: '24%', scale: 0.3, opacity: 0.4 },
    { left: '42%', top: '20%', scale: 0.26, opacity: 0.35 },
    { left: '58%', top: '20%', scale: 0.26, opacity: 0.35 },
    { left: '71%', top: '24%', scale: 0.3, opacity: 0.4 },
    { left: '84%', top: '30%', scale: 0.34, opacity: 0.48 },
    { left: '14%', top: '52%', scale: 0.31, opacity: 0.43 },
    { left: '30%', top: '48%', scale: 0.25, opacity: 0.34 },
    { left: '70%', top: '48%', scale: 0.25, opacity: 0.34 },
    { left: '86%', top: '52%', scale: 0.31, opacity: 0.43 },
    { left: '18%', top: '73%', scale: 0.32, opacity: 0.45 },
    { left: '34%', top: '78%', scale: 0.27, opacity: 0.36 },
    { left: '50%', top: '82%', scale: 0.24, opacity: 0.32 },
    { left: '66%', top: '78%', scale: 0.27, opacity: 0.36 },
    { left: '82%', top: '73%', scale: 0.32, opacity: 0.45 }
  ];

  return (
    <div className="w-[100vw] relative left-1/2 -translate-x-1/2 mt-32 z-20">
      
      {hasIntro && (
        <div className="text-center mb-12 px-4">
          {title && <h2 className="t-body font-medium font-primary text-white mb-4">{title}</h2>}
          {subtext && <p className="t-body uppercase tracking-[0.3em] text-white/50">{subtext}</p>}
          <div className="w-12 h-[1px] bg-white/30 mx-auto mt-5" />
        </div>
      )}

      <div 
        className="w-full h-[100vh] relative bg-transparent overflow-hidden flex items-center justify-center group"
      >
        {/* SciArt HUD Architectural Grid & Radar Scanlines */}
        {!isCreatorsConnect && !isObserverResearch && !isAmericanChemical && (
          <div className="hidden md:block">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#22d3ee05_1px,transparent_1px),linear-gradient(to_bottom,#22d3ee05_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(34,211,238,0.02)_50%,transparent_100%)] bg-[length:100%_4px] pointer-events-none" />
          </div>
        )}

        {/* World Map Background (SciArt Glowing Edition) */}
        <div 
          className="absolute inset-0 pointer-events-none mix-blend-screen bg-no-repeat bg-center bg-cover md:bg-[length:90%_auto]"
          style={{
            backgroundImage: `url('${worldMapImage || 'https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg'}')`,
            // Turn black map white, then tint it cyan/blue with a massive glow drop-shadow (or lilac for Creators Connect)
            filter: isObserverResearch
              ? 'invert(1) opacity(0.8)'
              : isAmericanChemical
              ? 'invert(1) opacity(0.8)'
              : isCreatorsConnect 
              ? 'invert(1) sepia(1) hue-rotate(230deg) saturate(3) opacity(0.7) drop-shadow(0 0 15px rgba(168,145,235,0.4))'
              : 'invert(1) sepia(1) hue-rotate(180deg) saturate(5) opacity(0.65) drop-shadow(0 0 15px rgba(34,211,238,0.4))'
          }}
        />

        {/* Ambient Core Energy Glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] bg-teal-500/8 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] bg-cyan-400/10 blur-[100px] rounded-full pointer-events-none" />

        {/* The Centered Image Nodes */}
        {images.map((img, i) => {
          const isActive = i === currentAssetIndex;
          const relativeIndex = (i - currentAssetIndex + images.length) % images.length;
          const slot = backgroundSlots[(relativeIndex - 1) % backgroundSlots.length] || backgroundSlots[0];

          return (
            <motion.div
              key={img.key}
              initial={false}
              animate={{
                left: isActive ? '50%' : slot.left,
                top: isActive ? '50%' : slot.top,
                x: '-50%',
                y: '-50%',
                scale: isActive ? 1 : slot.scale,
                opacity: isActive ? 1 : slot.opacity,
                rotate: 0,
                zIndex: isActive ? 50 : 10,
              }}
              transition={{
                duration: isActive ? 0.9 : 1.35,
                ease: [0.16, 1, 0.3, 1]
              }}
              className={`absolute items-center justify-center ${isActive ? 'flex drop-shadow-2xl' : 'flex pointer-events-none'}`}
              style={{
                 width: 'auto',
                 height: 'auto',
              }}
            >
              <CaseStudyMedia
                 item={img}
                 alt={img.alt || `Memory Node ${i + 1}`}
                 className={`${isActive ? 'w-auto h-auto max-w-[90vw] max-h-[85vh] rounded-2xl border border-white/15 shadow-2xl' : 'block w-auto h-auto max-w-[18vw] max-h-[28vh]'} object-contain`}
                 draggable={false}
                 sizes="80vw"
              />
            </motion.div>
          );
        })}


        {/* Navigation Buttons */}
        <button 
          onClick={(e) => { e.stopPropagation(); setCurrentAssetIndex(prev => (prev - 1 + images.length) % images.length); }}
          className="absolute left-4 md:left-12 top-1/2 -translate-y-1/2 z-[60] p-3 md:p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-white/70 hover:text-white transition-all shadow-lg"
          aria-label="Previous image"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
        </button>
        
        <button 
          onClick={(e) => { e.stopPropagation(); setCurrentAssetIndex(prev => (prev + 1) % images.length); }}
          className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 z-[60] p-3 md:p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-white/70 hover:text-white transition-all shadow-lg"
          aria-label="Next image"
        >
          <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
        </button>

      </div>

    </div>
  );
};
// --- SVG CONNECTION PATH ---
// Draws a glowing bezier curve between points when scrolled into view
const FlowConnection = ({ d }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-10%", once: true });

  return (
    <g ref={ref}>
      {/* Base faint line */}
      <path d={d} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
      {/* Animated glowing line */}
      <motion.path
        d={d}
        fill="none"
        stroke="url(#glowGradient)"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={isInView ? { pathLength: 1 } : {}}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        style={{ filter: 'drop-shadow(0 0 8px rgba(200,100,255,0.8))' }}
      />
      {/* Flowing particle */}
      {isInView && (
        <motion.circle r="3" fill="#fff" style={{ filter: 'drop-shadow(0 0 10px #fff)' }}>
          <animateMotion dur="3s" repeatCount="indefinite" path={d} />
        </motion.circle>
      )}
    </g>
  );
};

// Removed ParallaxRevealImage in favor of per-item dynamic entry animations.

// --- ORF ABSTRACT COLLAGE GALLERY ---
// Editorial collage for ORF. No image cropping — every image shown in full.
// Interleaves typography (Problem, Solution) directly into the image flow
// for a chic, magazine-spread feel inspired by greyspacestudios.

// ═══════════════════════════════════════════════════════════
// UNIVERSAL CASE STUDY LAYOUT
// Staggered brick layout: images alternate left/right with editorial text interleaved.
// No images are cropped; uses flexible aspect-ratio aware containers.
// ═══════════════════════════════════════════════════════════
const parseCaseStudyContent = (rawText) => {
  if (!rawText) return [];

  // Step 1: Normalize inline bullet markers (e.g. " • " or "•" embedded within running text)
  // so each bullet starts on its own line
  let normalized = rawText.replace(/\s*([•\u2022\u25cf\u25aa])\s*/g, '\n• ');

  // Split into trimmed lines
  const lines = normalized.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const hasPointers = lines.some(l => /^[•\-\*\u2022\u25cf\u25aa]\s*/.test(l));

  if (!hasPointers) {
    return [{ type: 'paragraph', text: rawText }];
  }

  const sections = [];
  let currentPointers = [];

  lines.forEach((line) => {
    if (/^[•\-\*\u2022\u25cf\u25aa]\s*/.test(line)) {
      let itemText = line.replace(/^[•\-\*\u2022\u25cf\u25aa]\s*/, '').trim();

      // Check if a trailing full sentence was attached to the last bullet without a line break
      // e.g. "Aspirational without losing authenticity The communication also needed to evolve..."
      const trailingSentenceMatch = itemText.match(
        /^(.*?[a-z0-9])([.!?]?)\s+((?:The|This|Our|These|Such|In|With|Across|Over|We|It|As|To|By)\s+[a-z]+(?:\s+[a-z]+){2,}.*)$/i
      );

      if (trailingSentenceMatch && trailingSentenceMatch[1].length > 3) {
        currentPointers.push(trailingSentenceMatch[1].trim() + (trailingSentenceMatch[2] || ''));
        if (currentPointers.length > 0) {
          sections.push({ type: 'pointers', items: [...currentPointers] });
          currentPointers = [];
        }
        sections.push({ type: 'paragraph', text: trailingSentenceMatch[3].trim() });
      } else {
        currentPointers.push(itemText);
      }
    } else {
      if (currentPointers.length > 0) {
        sections.push({ type: 'pointers', items: [...currentPointers] });
        currentPointers = [];
      }
      sections.push({ type: 'paragraph', text: line });
    }
  });

  if (currentPointers.length > 0) {
    sections.push({ type: 'pointers', items: [...currentPointers] });
  }

  return sections;
};

const renderCaseStudyTextBlock = (rawText, textItem, accentColor = '#be185d') => {
  if (!rawText) return null;

  const sections = parseCaseStudyContent(rawText);
  const hasPointers = sections.some(s => s.type === 'pointers');

  if (!hasPointers) {
    const isShort = rawText.length < 180;
    return (
      <motion.p
        variants={textItem}
        className={`font-secondary text-base md:text-lg lg:text-xl text-white/80 leading-relaxed md:leading-loose font-light whitespace-pre-line ${
          isShort ? 'text-center max-w-4xl mx-auto' : 'text-justify md:columns-2 lg:columns-2 md:gap-12 lg:gap-16'
        }`}
      >
        {rawText}
      </motion.p>
    );
  }

  return (
    <motion.div
      variants={textItem}
      className="w-full max-w-4xl mx-auto flex flex-col items-center font-secondary text-base md:text-lg lg:text-xl text-white/85 leading-relaxed md:leading-loose font-light"
    >
      {sections.map((sec, idx) => {
        if (sec.type === 'pointers') {
          return (
            <ul
              key={`pointers-${idx}`}
              className="my-6 space-y-3.5 text-left w-full max-w-2xl mx-auto px-4 py-2"
            >
              {sec.items.map((item, pIdx) => (
                <li key={pIdx} className="flex items-start gap-3.5 text-white/90 group">
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-2.5 shrink-0 transition-transform duration-300 group-hover:scale-125"
                    style={{ backgroundColor: accentColor || '#be185d' }}
                  />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={`para-${idx}`} className="my-2 max-w-3xl leading-relaxed md:leading-loose text-white/80 text-center md:text-left w-full">
            {sec.text}
          </p>
        );
      })}
    </motion.div>
  );
};

const UniversalCaseStudyLayout = ({ images = [], title, subtext, content, containImages = false, accentColor = '#be185d', isCreatorsConnect = false }) => {
  const isMobile = useIsMobile();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  const y1 = useTransform(scrollYProgress, [0, 1], [-200, 200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [200, -200]);

  const hasIntro = title || subtext;

  console.log("TEXT_BLOCKS_DEBUG", content);
  const rawTextBlocks = [
    { label: content?.aboutLabel || "Overview", text: content?.about || content?.overview },
    { label: content?.problemLabel || "The Challenge", text: content?.problem || content?.challenge },
    { label: content?.solution1Label || "Strategy", text: content?.solution1 || content?.solution },
    { label: content?.solution2Label || "Execution", text: content?.solution2 || content?.impact }
  ];

  // If content has custom sections or chapters uploaded by client in Sanity
  if (Array.isArray(content?.sections)) {
    content.sections.forEach((s, idx) => {
      if (s && (s.text || s.body)) {
        rawTextBlocks.push({ label: s.label || s.title || `Chapter ${idx + 1}`, text: s.text || s.body });
      }
    });
  } else if (Array.isArray(content?.chapters)) {
    content.chapters.forEach((ch, idx) => {
      if (ch && (ch.text || ch.l || ch.t)) {
        rawTextBlocks.push({ label: ch.label || ch.title || `Chapter ${idx + 1}`, text: ch.text || ch.l || ch.t });
      }
    });
  }

  const textBlocks = rawTextBlocks.filter(b => b.text && b.text.length > 10);

  const enhancedImages = images
    .filter(img => {
      // Exclude low-res square icons (e.g. 324x324) that cause blurriness in high-res photo galleries
      const url = getMediaUrl(img) || '';
      if (typeof url === 'string' && (url.includes('324x324') || url.includes('c1f9abd9'))) {
        return false;
      }
      return Boolean(url || img);
    })
    .map(img => {
      let url = getMediaUrl(img) || '';
      let isBookmark = false;
      if (url && typeof url === 'string') {
        if (url.toLowerCase().includes('bookmark') || url.includes('4c13d59bce588790d4ad1d2685ed06881685e109')) {
          url = '/creators-connect-bookmark-1450x4330.png';
          isBookmark = true;
        } else if (url.includes('084defa32f33ae616dd0e7512ca14482a8d12abc')) {
          url = '/creators-connect-stage-enhanced-4240x2384.jpg';
        }
      }

      const isVideo = isVideoMedia(img) || Boolean(img.videoUrl || img.video?.url || img.video?.asset?.url);
      const isGif = isGifMedia(img);

      // Adaptive Aspect Ratio extraction: respects Sanity metadata, native dimensions, URL markers, or video conventions
      let aspect = 0;
      if (isBookmark) {
        aspect = 1450 / 4330;
      } else if (url && url.includes('creators-connect-stage-enhanced')) {
        aspect = 4240 / 2384;
      } else {
        const meta = img.metadata || img.image?.asset?.metadata || img.asset?.metadata;
        if (meta?.dimensions?.aspectRatio) {
          aspect = meta.dimensions.aspectRatio;
        } else if (meta?.dimensions?.width && meta?.dimensions?.height) {
          aspect = meta.dimensions.width / meta.dimensions.height;
        } else if (img.dimensions?.aspectRatio) {
          aspect = img.dimensions.aspectRatio;
        } else if (img.dimensions?.width && img.dimensions?.height) {
          aspect = img.dimensions.width / img.dimensions.height;
        } else if (typeof url === 'string') {
          const match = url.match(/-(\d+)x(\d+)\./);
          if (match) {
            aspect = parseInt(match[1], 10) / parseInt(match[2], 10);
          }
        }
      }

      // Universal fallbacks based on media format & orientation
      if (!aspect || aspect <= 0) {
        if (isVideo) {
          aspect = (img.isPortrait || (typeof url === 'string' && (url.includes('reel') || url.includes('portrait') || url.includes('shorts')))) ? (9 / 16) : (16 / 9);
        } else {
          aspect = img.isPortrait ? 0.75 : 1.4;
        }
      }

      aspect = parseFloat(aspect.toFixed(2));
      const isPortrait = aspect < 0.95;
      const isNarrowBookmark = aspect < 0.55 || isBookmark;

      return {
        ...img,
        url,
        aspect,
        isPortrait,
        isBookmark: isNarrowBookmark,
        isVideo,
        isGif
      };
    });

  const slots = [];
  let textIdx = 0;
  
  let currentRow = [];
  let currentRowAspectSum = 0;
  const TARGET_ASPECT_SUM = 2.2; 
  
  for (let i = 0; i < enhancedImages.length; i++) {
    const img = enhancedImages[i];
    
    // Very wide single landscape gets its own full-bleed row
    if (img.aspect >= 2.0) {
      if (currentRow.length > 0) {
        slots.push({ type: 'justified-row', images: [...currentRow], aspectSum: currentRowAspectSum });
        currentRow = [];
        currentRowAspectSum = 0;
      }
      slots.push({ type: 'full-bleed-landscape', images: [img] });
      if (textIdx < textBlocks.length) {
        slots.push({ type: 'text', block: textBlocks[textIdx] });
        textIdx++;
      }
      continue;
    }
    
    currentRow.push(img);
    currentRowAspectSum += img.aspect;
    
    // Once the row's total aspect ratio reaches the target threshold OR reaches 3 images, lock the row
    if (currentRowAspectSum >= TARGET_ASPECT_SUM || currentRow.length >= 3) {
      slots.push({ type: 'justified-row', images: [...currentRow], aspectSum: currentRowAspectSum });
      if (textIdx < textBlocks.length) {
        slots.push({ type: 'text', block: textBlocks[textIdx] });
        textIdx++;
      }
      currentRow = [];
      currentRowAspectSum = 0;
    }
  }
  
  // Handle leftover images in the final row
  if (currentRow.length > 0) {
    if (currentRow.length === 1 && currentRow[0].aspect < 1.2) {
      slots.push({ type: 'single-padded', images: currentRow });
    } else {
      slots.push({ type: 'justified-row', images: currentRow, aspectSum: currentRowAspectSum, isLast: true });
    }
  }

  // Flush remaining text blocks
  while (textIdx < textBlocks.length) {
    slots.push({ type: 'text', block: textBlocks[textIdx] });
    textIdx++;
  }

  // Fix consecutive text blocks: interleave images between them
  // Find sequences of 2+ consecutive 'text' slots and pull the nearest image row between them
  for (let s = 0; s < slots.length - 1; s++) {
    if (slots[s].type === 'text' && slots[s + 1]?.type === 'text') {
      // Find the nearest image slot BEFORE this text pair to split
      let imgIdx = -1;
      for (let j = s - 1; j >= 0; j--) {
        if (slots[j].type === 'justified-row' && slots[j].images.length >= 2) {
          imgIdx = j;
          break;
        }
      }
      if (imgIdx !== -1) {
        // Split the image row: move half the images between the text blocks
        const imgSlot = slots[imgIdx];
        const half = Math.ceil(imgSlot.images.length / 2);
        const firstHalf = imgSlot.images.slice(0, half);
        const secondHalf = imgSlot.images.slice(half);
        if (secondHalf.length > 0) {
          // Replace original with first half, insert second half between the texts
          slots[imgIdx] = { ...imgSlot, images: firstHalf, aspectSum: firstHalf.reduce((sum, im) => sum + im.aspect, 0) };
          slots.splice(s + 1, 0, { type: 'justified-row', images: secondHalf, aspectSum: secondHalf.reduce((sum, im) => sum + im.aspect, 0) });
        }
      } else {
        // No image row before — check AFTER the text pair
        for (let j = s + 2; j < slots.length; j++) {
          if (slots[j].type === 'justified-row' && slots[j].images.length >= 2) {
            const imgSlot2 = slots[j];
            const half2 = Math.ceil(imgSlot2.images.length / 2);
            const firstHalf2 = imgSlot2.images.slice(0, half2);
            const secondHalf2 = imgSlot2.images.slice(half2);
            if (secondHalf2.length > 0) {
              slots[j] = { ...imgSlot2, images: secondHalf2, aspectSum: secondHalf2.reduce((sum, im) => sum + im.aspect, 0) };
              slots.splice(s + 1, 0, { type: 'justified-row', images: firstHalf2, aspectSum: firstHalf2.reduce((sum, im) => sum + im.aspect, 0) });
            }
            break;
          }
        }
      }
    }
  }

  return (
    <div ref={containerRef} className="w-[100vw] relative left-1/2 -translate-x-1/2 mt-32 z-20 overflow-hidden">
      {hasIntro && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-14 px-4"
        >
          {title && <h2 className="t-body font-medium font-primary text-white mb-4">{title}</h2>}
          {subtext && <p className="t-body text-white/80 leading-relaxed font-secondary">{subtext}</p>}
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#be185d]/60 to-transparent mx-auto mt-6" />
        </motion.div>
      )}

      <div className="relative">
        <div className="absolute inset-0 pointer-events-none">
          <motion.div style={{ y: y1 }} className="absolute top-[20%] left-[10%] w-[60vw] h-[60vw] bg-[#831843]/12 blur-[150px] rounded-full" />
          <motion.div style={{ y: y2 }} className="absolute bottom-[10%] right-[5%] w-[50vw] h-[50vw] bg-[#9d174d]/8 blur-[120px] rounded-full" />
        </div>

        <div className="relative z-10 w-full flex flex-col gap-8 md:gap-16 pb-0">
          {slots.map((slot, sIdx) => {

            if (slot.type === 'text') {
              const textContainer = {
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.15 }
                }
              };
              const textItem = {
                hidden: { opacity: 0, y: 30, rotateX: 10 },
                show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } }
              };

              return (
                <div key={`text-wrap-${sIdx}`} className="max-w-[1400px] mx-auto px-4 md:px-8 w-full">
                  <motion.div
                    variants={textContainer}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: '0px' }}
                    style={{ perspective: 1000 }}
                    className="w-full flex flex-col items-center justify-center py-12 md:py-24 px-4 text-center"
                  >
                    <div className="max-w-7xl mx-auto flex flex-col items-center">
                      <motion.h3
                        variants={textItem}
                        style={{ color: accentColor || '#be185d' }}
                        className="uppercase tracking-[0.3em] mb-6 md:mb-10 font-semibold text-xs md:text-sm font-primary"
                      >
                        {slot.block.label}
                      </motion.h3>
                      {renderCaseStudyTextBlock(slot.block?.text, textItem, accentColor)}
                    </div>
                  </motion.div>
                </div>
              );
            }

            // SINGLE LANDSCAPE — Full bleed, edge to edge, no margin
            if (slot.type === 'full-bleed-landscape') {
              return (
                <div key={`img-${sIdx}`} className="w-full relative origin-center relative z-20">
                  <motion.div 
                    initial={{ opacity: 0, y: 60, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ scale: 1.02, transition: { type: 'spring', stiffness: 400, damping: 30 } }} 
                    viewport={{ once: true, margin: '400px' }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full relative origin-center"
                  >
                    <CaseStudyMedia
                      item={slot.images[0]}
                      alt={slot.images[0]?.alt || 'Gallery'}
                      className="w-full h-auto object-cover"
                      sizes="100vw"
                    />
                  </motion.div>
                </div>
              );
            }

            // SINGLE IMAGE FALLBACK — perfectly hug the original image dimensions but scale it up fully
            if (slot.type === 'single-padded') {
              return (
                <div key={`img-${sIdx}`} className="w-full flex justify-center relative z-20">
                  <motion.div 
                    initial={{ opacity: 0, y: 60, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ scale: 1.02, y: -5, transition: { type: 'spring', stiffness: 400, damping: 30 } }}
                    viewport={{ once: true, margin: '400px' }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.55)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.7)] flex cursor-pointer origin-center"
                  >
                    <CaseStudyMedia
                      item={slot.images[0]}
                      alt={slot.images[0]?.alt || 'Gallery'}
                      className="w-auto h-[75vh] md:h-[85vh] max-w-full object-contain block"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </motion.div>
                </div>
              );
            }

            // NATIVE JUSTIFIED ROW — dimension-driven layout using flexbox math
            if (slot.type === 'justified-row') {
              // 3-IMAGE ROW: Check for the special "1 Tall Portrait + 2 Stacked Landscapes" pattern (PLL or LLP)
              if (slot.images.length === 3) {
                const portraits = slot.images.filter(img => img.isPortrait);
                const landscapes = slot.images.filter(img => !img.isPortrait);

                if (portraits.length === 1 && landscapes.length === 2) {
                  const portrait = portraits[0];
                  const [l1, l2] = landscapes;
                  const isPLL = slot.images[0].isPortrait;

                  return (
                    <div key={`pll-${sIdx}`} className="flex flex-col md:flex-row gap-5 md:gap-8 w-full items-stretch justify-center relative z-20">
                      {/* TALL PORTRAIT — Takes its natural share */}
                      <motion.div
                        initial={{ opacity: 0, x: !isMobile ? (isPLL ? -60 : 60) : 0, y: 40, scale: 0.95 }}
                        whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                        whileHover={{ scale: 1.02, x: isPLL ? -5 : 5, transition: { type: 'spring', stiffness: 400, damping: 30 } }}
                        viewport={{ once: true, margin: '400px' }}
                        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                        style={{ flex: `${portrait.aspect} ${portrait.aspect} 0`, aspectRatio: portrait.aspect }}
                        className={`relative w-full max-h-[80vh] md:max-h-none overflow-hidden shadow-[0_16px_48px_rgba(0,0,0,0.55)] hover:shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex items-center justify-center cursor-pointer origin-center ${isPLL ? 'order-1' : 'order-2'} ${portrait.isBookmark ? 'bg-black/30 backdrop-blur-sm' : ''} ${containImages ? 'bg-black/40 backdrop-blur-md' : ''}`}
                      >
                        <CaseStudyMedia item={portrait} alt={portrait?.alt} className={`absolute inset-0 w-full h-full ${(portrait.isBookmark || containImages || portrait.isPortrait) ? 'object-contain' : 'object-cover'}`} sizes="(min-width: 768px) 50vw, 100vw" />
                      </motion.div>

                      {/* TWO STACKED LANDSCAPES */}
                      <div
                        style={{ flex: `${(l1.aspect * l2.aspect) / (l1.aspect + l2.aspect)} 1 0` }}
                        className={`flex flex-col gap-5 md:gap-8 w-full ${isPLL ? 'order-2' : 'order-1'}`}
                      >
                        <motion.div
                          initial={{ opacity: 0, x: !isMobile ? (isPLL ? 60 : -60) : 0, y: 20, scale: 0.95 }}
                          whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                          whileHover={{ scale: 1.02, x: isPLL ? 5 : -5, transition: { type: 'spring', stiffness: 400, damping: 30 } }}
                          viewport={{ once: true, margin: '400px' }}
                          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                          style={{ flex: `${l1.aspect} ${l1.aspect} 0`, aspectRatio: l1.aspect }}
                          className={`relative w-full overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.7)] flex cursor-pointer origin-center ${(containImages || l1.isPortrait) ? 'bg-black/40 backdrop-blur-md' : ''}`}
                        >
                          <CaseStudyMedia item={l1} alt={l1?.alt} className={`absolute inset-0 w-full h-full ${(containImages || l1.isPortrait) ? 'object-contain' : 'object-cover'}`} sizes="(min-width: 768px) 50vw, 100vw" />
                        </motion.div>
                        <motion.div 
                          initial={{ opacity: 0, x: !isMobile ? (isPLL ? 60 : -60) : 0, y: 40, scale: 0.95 }}
                          whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                          whileHover={{ scale: 1.02, x: isPLL ? 5 : -5, transition: { type: 'spring', stiffness: 400, damping: 30 } }}
                          viewport={{ once: true, margin: '400px' }}
                          transition={{ duration: 1.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          style={{ flex: `${l2.aspect} ${l2.aspect} 0`, aspectRatio: l2.aspect }}
                          className={`relative w-full overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.7)] flex cursor-pointer origin-center ${(containImages || l2.isPortrait) ? 'bg-black/40 backdrop-blur-md' : ''}`}
                        >
                          <CaseStudyMedia item={l2} alt={l2?.alt} className={`absolute inset-0 w-full h-full ${(containImages || l2.isPortrait) ? 'object-contain' : 'object-cover'}`} sizes="(min-width: 768px) 50vw, 100vw" />
                        </motion.div>
                      </div>
                    </div>
                  );
                }
              }

              return (
                <div key={`row-${sIdx}`} className="flex flex-col md:flex-row gap-5 md:gap-8 w-full items-stretch justify-center relative z-20">
                  {slot.images.map((img, i) => {
                    const isNarrowBookmark = img.aspect < 0.5 || img.isBookmark;
                    return (
                      <motion.div 
                        key={img?._key || i}
                        initial={{ opacity: 0, y: 40, scale: 0.95 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        whileHover={{ scale: 1.02, y: -5, transition: { type: 'spring', stiffness: 400, damping: 30 } }}
                        viewport={{ once: true, margin: '400px' }}
                        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
                        style={{ flex: isMobile ? 'none' : `${img.aspect} ${img.aspect} 0`, aspectRatio: img.aspect }}
                        className={`relative min-w-0 w-full max-h-[80vh] md:max-h-none overflow-hidden shadow-[0_16px_48px_rgba(0,0,0,0.55)] hover:shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex items-center justify-center cursor-pointer origin-center ${isNarrowBookmark ? 'max-w-[320px] md:max-w-none mx-auto rounded-[20px] md:rounded-none' : ''} ${(containImages || img.isPortrait) ? 'bg-black/40 backdrop-blur-md' : ''}`}
                      >
                        <CaseStudyMedia
                          item={img}
                          alt={img?.alt || 'Gallery'}
                          className={`absolute inset-0 w-full h-full ${(containImages || img.isPortrait || isNarrowBookmark) ? 'object-contain' : 'object-cover'}`}
                          sizes="(min-width: 1024px) 100vw, 100vw"
                        />
                      </motion.div>
                    );
                  })}
                </div>
              );
            }

            return null;
          })}
        </div>
      </div>
    </div>
  );
};




// --- BENTO DASHBOARD LAYOUT ---
const SnowLeopardExperience = ({ navigate, project, hexColor }) => {
  const { SITE_SETTINGS } = React.useContext(GlobalContext) || {};
  const isCreatorsConnect = (project?.client || '').toLowerCase().includes('creators connect');
  const isObserverResearch = (project?.client || '').toLowerCase().includes('observer research') || (project?.client || '').toLowerCase().includes('orf');
  const useOrfLayout = isObserverResearch;
  const isAmericanChemical = (project?.client || '').toLowerCase().includes('american chemical');
  const isIndiaGlobalForum = (project?.client || '').toLowerCase().includes('india global forum');
  const isSLT = (project?.client || '').toLowerCase().includes('snow leopard');
  const isAriseVentures = (project?.client || '').toLowerCase().includes('arise');
  const heroImageDimensions = project.bannerImageDimensions || project.fullStory?.heroImgDimensions;
  const bannerStyle = heroImageDimensions ? { aspectRatio: heroImageDimensions.aspectRatio } : {};
  const isPortraitHero = heroImageDimensions && heroImageDimensions.aspectRatio < 1.2;
  const shouldUsePosterLayout = isPortraitHero;

  let images = normalizeMediaItems(project.fullStory?.media || project.fullStory?.images, project.client || 'Case study media');
  const heroImage = project.bannerVideo || project.fullStory?.heroVideo || project.bannerImage || project.fullStory?.heroImg || project.imageUrl;

  const [currentAssetIndex, setCurrentAssetIndex] = useState(0);
  const isMobile = useIsMobile();

  const getTheme = () => {
    const name = (project?.client || '').toLowerCase();
    
    // Arise Ventures Legacy Themes
    if (name.includes('param')) return { bg: '#130d09', btn: '#c0906e' };
    if (name.includes('bellavita')) return { bg: '#1a110a', btn: '#d4af37' };
    if (name.includes('chien')) return { bg: '#0a1a1f', btn: '#d4af37' };
    if (name.includes('earthy')) return { bg: '#1f0c0f', btn: '#fcbcb8' };
    if (name.includes('hero')) return { bg: '#1a1f35', btn: '#60a5fa' };
    if (name.includes('leverage')) return { bg: '#240410', btn: '#b62841' };
    if (name.includes('sayre')) return { bg: '#081c22', btn: '#4bc0c0' };
    if (name.includes('veauli')) return { bg: '#1f1313', btn: '#ffb6b9' };
    if (name.includes('world')) return { bg: '#011026', btn: '#c5a059' };
    if (name.includes('best')) return { bg: '#c45a0b', btn: '#ffffff' };
    if (name.includes('leading')) return { bg: '#010d54', btn: '#cbb9ef' };
    if (name.includes('ega')) return { bg: '#1c0f0a', btn: '#d47b4a' };
    if (name.includes('piston')) return { bg: '#0f1c14', btn: '#93c572' };
    if (name.includes('arise')) return { bg: '#010d54', btn: '#6865fa' };
    if (name.includes('firefox')) return { bg: '#0d0600', btn: '#e8800a' };

    // Back To Roots Legacy Themes
    if (name.includes('fermentech')) return { bg: '#464c42', btn: '#B35D30' };
    if (name.includes('kanti')) return { bg: '#3b2c4d', btn: '#B35D30' };
    if (name.includes('kafe')) return { bg: '#124354', btn: '#B35D30' };
    if (name.includes('navankur')) return { bg: '#5c4b37', btn: '#B35D30' };
    if (name.includes('back to roots') || name.includes('sunburst')) return { bg: '#1E120D', btn: '#B35D30' };

    // Snow Leopard Legacy Themes
    if (name.includes('creators connect')) return { bg: '#2a1b41', btn: '#8a70d6' };
    if (name.includes('observer research') || name.includes('orf')) return { bg: '#4A143C', btn: '#be185d' };
    if (name.includes('american chemical')) return { bg: '#4B7AB8', btn: '#60A5FA' };
    if (name.includes('snow leopard')) return { bg: '#001e2e', btn: '#0d9488' };
    if (name.includes('india global forum') || name.includes('igf')) return { bg: '#082624', btn: '#14b8a6' };
    if (name.includes('albatross')) return { bg: '#0a1628', btn: '#60a5fa' };

    // Default Fallback to App.jsx palette logic
    return { bg: hexColor || '#010d54', btn: '#6865fa' };
  };

  const { bg: dynamicBgColor, btn: dynamicBtnBg } = getTheme();

  const reachTitle = asOptionalText(project.reachHeading) || asOptionalText(project.carouselTitle);
  const reachSubtext = asOptionalText(project.reachSubtext) || asOptionalText(project.carouselSubtext);
  const outcomeHeading = asOptionalText(project.outcomeHeading);
  const outcomeText = asOptionalText(project.outcomeText);
  const stats = (project.fullStory?.stats || []).map(getStatContent).filter(Boolean).slice(0, 2);

  const content = {
    aboutLabel: asOptionalText(project.overviewHeading) || "Overview",
    about: asOptionalText(project.overview),
    problemLabel: asOptionalText(project.challengeHeading) || "The Challenge",
    problem: asOptionalText(project.fullStory?.challenge) || asOptionalText(project.challenge),
    solution1Label: asOptionalText(project.strategyHeading) || "Strategy",
    solution1: asOptionalText(project.fullStory?.strategy) || asOptionalText(project.solution),
    solution2Label: asOptionalText(project.executionHeading) || "Execution",
    solution2: asOptionalText(project.fullStory?.execution)
  };

  return (
    <div className={`min-h-screen w-full relative ${isObserverResearch ? 'overflow-x-hidden' : 'overflow-clip'} text-[#F4F4F5] font-secondary selection:bg-teal-500/30`} style={{ backgroundColor: dynamicBgColor }}>

      {/* --- AMBIENT MESH GRADIENT BACKGROUND --- */}
      {/* Mobile Optimization: Completely unmount heavy mix-blend filters on mobile */}
      {!isMobile && (
        <div
          className="fixed inset-0 z-0 pointer-events-none opacity-80 hidden md:block"
          style={{ isolation: 'isolate', contain: 'layout style' }}
        >
          <div className="absolute inset-0 mix-blend-screen">
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], x: ['-10%', '10%', '-10%'] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              style={{ willChange: 'transform', backgroundColor: `${dynamicBtnBg}66` }}
              className={`absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full blur-[120px]`}
            />
            <motion.div
              animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0], y: ['-10%', '20%', '-10%'] }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              style={{ willChange: 'transform', backgroundColor: `${dynamicBtnBg}4D` }}
              className={`absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[100px]`}
            />
            <motion.div
              animate={{ scale: [1, 1.3, 1], x: ['20%', '-20%', '20%'] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              style={{ willChange: 'transform', backgroundColor: `${dynamicBtnBg}33` }}
              className={`absolute top-[30%] left-[20%] w-[50vw] h-[50vw] rounded-full blur-[100px]`}
            />
          </div>
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
        </div>
      )}

      {/* --- NAVIGATION --- */}
      {/* top-36 gives clearance under the header when it wraps to two lines on narrow phones (<440px); min-[440px] restores the original offset once the header is single-line */}
      <div className="fixed top-36 min-[440px]:top-28 left-8 z-50 flex items-center gap-3">
        <a href={navigationHref('work')} onClick={followLink(() => navigate('work'))} className="pointer-events-auto flex items-center gap-2 text-[17px] md:text-[22px] backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> <span className="hidden md:inline">Back</span>
        </a>
      </div>

      {/* --- TIGHT BENTO DASHBOARD --- */}
      <div className={`relative z-20 max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col gap-6 ${isCreatorsConnect ? 'pt-52 min-[440px]:pt-40 lg:pt-48 pb-24' : 'pt-52 min-[440px]:pt-24 pb-24'}`}>

        <div className="pointer-events-none flex justify-center mb-2">
          <CaseStudySectorPill
            sector={(project?.sector && project.sector.trim().toLowerCase() !== 'other' ? project.sector.trim() : null) || (project?.customSector && project.customSector.trim().toLowerCase() !== 'other' ? project.customSector.trim() : null) || (project?.tags?.length > 0 ? project.tags[0] : null) || (project?.roles?.length > 0 ? project.roles[0] : null)}
            className={`border border-white/15 text-white/85 shadow-[0_14px_40px_rgba(0,0,0,0.24)] backdrop-blur-md`}
            style={{ backgroundColor: `${dynamicBtnBg}73` }}
          />
        </div>

        </div>

      {/* HERO BANNER — rendered OUTSIDE all containers for true full-bleed on all case studies */}
      {heroImage && (
        <div
          style={bannerStyle}
          className={`w-full ${shouldUsePosterLayout ? 'h-[75vh] md:h-[85vh]' : (bannerStyle.aspectRatio ? '' : 'min-h-[60vh] md:min-h-[70vh]')} relative overflow-hidden flex flex-col justify-between z-20`}
        >
          <div className="absolute inset-0 z-0">
            <CaseStudyMedia
              src={heroImage}
              alt={`${project.client || 'Case study'} hero`}
              className={`w-full h-full ${(shouldUsePosterLayout || !bannerStyle.aspectRatio) ? 'object-contain' : 'object-cover'}`}
              priority
              sizes="100vw"
              motionProps={{
                initial: { scale: 1.05 },
                animate: { scale: 1.01 },
                transition: { duration: 10, ease: "easeOut" },
              }}
            />
          </div>
        </div>
      )}

      {/* Title + Overview section */}
      <div className="relative z-20 max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center px-4 py-8 text-center md:py-10">
          {project?.roles?.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              className="flex flex-wrap justify-center gap-2 md:gap-3 mb-6 max-w-[900px] pointer-events-none"
            >
              {project.roles.map((role, i) => (
                <span 
                  key={i} 
                  className="px-4 py-2 rounded-full border border-white/15 text-white/85 text-[10px] md:text-[11px] font-medium tracking-[0.2em] uppercase font-primary backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.15)]" 
                  style={{ backgroundColor: `${dynamicBtnBg}40` }}
                >
                  {role}
                </span>
              ))}
            </motion.div>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            data-case-study-title
            className="mb-6 max-w-[1200px] font-primary t-display font-medium leading-[0.9] tracking-tight text-white drop-shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
          >
            {typeof project?.client === 'string' ? project.client.trim() : (project?.title || 'Case Study')}
          </motion.h1>
          {/* About text is now handled perfectly inside UniversalCaseStudyLayout! */}
        </div>
      </div>

      {/* Universal Staggered Collage applies to EVERY case study */}
      <UniversalCaseStudyLayout
        images={images}
        title={reachTitle}
        subtext={reachSubtext}
        content={content}
        containImages={isSLT || isAriseVentures}
        accentColor={dynamicBtnBg}
        isCreatorsConnect={isCreatorsConnect}
      />

      {/* Pre-Video Media (Full Bleed) */}
      <div className="w-full relative z-20 mt-12 md:mt-24">
        <PreVideoMedia 
          project={project} 
          containerClassName="w-full flex justify-center"
          mediaClassName="w-full h-auto block object-contain" 
        />
      </div>

      <div className="relative z-20 w-full flex flex-col gap-6">
        {/* ── CINEMATIC VIDEO HERO & ADDITIONAL VIDEOS ── */}
        {(() => {
          const hasVideoHero = project?.videoHero?.enabled || hasVideoHeroSource(project?.videoHero);
          
          const allVideos = [];
          if (project?.videoSection?.videoUrl || project?.videoSection?.videoFileUrl) {
            allVideos.push({
              videoTitle: project.videoSection.videoTitle,
              videoSubtitle: project.videoSection.videoSubtitle,
              thumbnailUrl: project.videoSection.thumbnailUrl,
              videoUrl: getSafeEmbedUrl(project.videoSection.videoUrl),
              rawVideoUrl: project.videoSection.videoUrl,
              videoFileUrl: project.videoSection.videoFileUrl,
              orientation: project.videoSection.orientation
            });
          }
          if (project?.videoSection?.videos?.length > 0) {
            project.videoSection.videos.forEach(v => {
              allVideos.push({
                videoTitle: v.videoTitle,
                videoSubtitle: v.videoSubtitle,
                thumbnailUrl: v.thumbnailUrl,
                videoUrl: getSafeEmbedUrl(v.videoUrl),
                rawVideoUrl: v.videoUrl,
                videoFileUrl: v.videoFileUrl,
                orientation: project.videoSection.orientation
              });
            });
          }

          if (!hasVideoHero && allVideos.length === 0) return null;
          
          const mainVideoData = hasVideoHero ? project.videoHero : {
            enabled: true,
            backgroundColor: 'transparent',
            backgroundText: project.client || 'Case Study',
            videoTitle: allVideos[0]?.videoTitle || 'Watch Video',
            videoSubtitle: allVideos[0]?.videoSubtitle || 'Experience the story in motion.',
            embedUrl: allVideos[0]?.videoUrl,
            uploadedVideoUrl: allVideos[0]?.videoFileUrl,
            thumbnailUrl: allVideos[0]?.thumbnailUrl
          };

          const currentTheme = {
            primary: dynamicBtnBg,
            panel: dynamicBgColor,
            bgDeep: dynamicBgColor,
            secondary: dynamicBtnBg,
            ambientGlow: dynamicBtnBg
          };

          return (
            <div className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
              <CaseStudyVideoHero videoHero={mainVideoData} fallbackName={project.client} allVideos={allVideos} theme={currentTheme} isCreatorsConnect={isCreatorsConnect} />
            </div>
          );
        })()}

        {/* ROW 5: OUTCOME */}
        {(outcomeHeading || outcomeText) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ margin: "400px", once: true }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full text-center mt-40 mb-32 relative z-20"
          >
            <div className="w-[1px] h-24 bg-gradient-to-b from-transparent to-white/30 mx-auto mb-12" />
            {outcomeHeading && (
              <h3 className="t-body font-secondary text-white mb-6 leading-tight max-w-4xl mx-auto drop-shadow-2xl">
                {outcomeHeading}
              </h3>
            )}
            {outcomeText && (
              <p className="t-body text-white/70 max-w-3xl mx-auto">
                {outcomeText}
              </p>
            )}
            <div className="w-[1px] h-24 bg-gradient-to-t from-transparent to-white/30 mx-auto mt-12" />
          </motion.div>
        )}

      </div>
<DynamicBgSetter bg={dynamicBgColor} btnBg={dynamicBtnBg} />
<CaseStudyTeamCredits project={project} bgDeep="transparent" brandColor={dynamicBtnBg} />
      <CaseStudyPortfolioReturn navigate={navigate} SITE_SETTINGS={SITE_SETTINGS} project={project} brandColor={dynamicBtnBg} />
    </div>
  );
};

// ── SPATIAL ORBITAL TEXT COMPONENT ──

const SpatialOrbitalText = ({ activeData, isHovered }) => {
  const orbProgress = useMotionValue(0);
  const isMobile = useIsMobile();
  
  useEffect(() => {
    // Orb descends, exits, pauses, and repeats seamlessly
    const controls = animate(orbProgress, [0, 1], {
      duration: isHovered ? 4.5 : 7,
      repeat: Infinity,
      repeatType: "loop",
      repeatDelay: 1.2,
      ease: "linear"
    });
    return () => controls.stop();
  }, [isHovered, orbProgress]);

  // Split on double newlines to form paragraphs. Single newlines remain for soft breaks.
  const paragraphs = activeData.paragraphs.flatMap(p =>
    p.split(/\n\n+/).map(s => s.trim()).filter(s => s.length > 0)
  );

  const numItems = paragraphs.length;

  return (
    <div className="relative w-full pl-8 md:pl-12">

      {/* Ring centered directly on this text block */}
      {/* Mobile Optimization: completely unmount heavy rotational layout boundaries on mobile */}
      {!isMobile && (
        <div
          className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none mix-blend-screen opacity-50"
          style={{ width: '850px', height: '850px', contain: 'layout style' }}
        >
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 200, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-cyan-400/30"
          >
            <div className="absolute top-[15%] left-[10%] w-[4px] h-[4px] bg-cyan-300 rounded-full shadow-[0_0_15px_#22d3ee]" />
            <div className="absolute bottom-[20%] right-[5%] w-[3px] h-[3px] bg-indigo-300 rounded-full shadow-[0_0_10px_#818cf8]" />
          </motion.div>
        </div>
      )}

      {/* EYEBROW TITLE */}
      <div className="mb-10 flex items-center gap-4 overflow-hidden relative z-10">
        <motion.span 
          key={`${activeData.id}-line`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className={`h-[1px] ${activeData.lineColor} opacity-70 origin-left`}
          style={{ width: '40px' }}
        />
        <motion.h3 
          key={`${activeData.id}-subtitle`}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          className={`t-body font-secondary tracking-tight ${activeData.textColor}`}
        >
          {activeData.subtitle}
        </motion.h3>
      </div>

      {/* The Straight Orbit Path & Orb */}
      {/* PERF: layout containment only (not paint) — the reaction glow below intentionally overflows this 1px track, so painting must stay unclipped; this just stops the animated top/height from forcing layout on the rest of the page */}
      <div className="absolute left-0 top-3 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-white/15 to-transparent" style={{ contain: 'layout style' }}>
        {/* The gradually illuminating line trail behind the orb */}
        <motion.div 
          className={`absolute left-0 top-0 w-full ${activeData.lineColor} opacity-60`}
          style={{ height: useTransform(orbProgress, [0, 1], ['0%', '100%']) }}
        />
        
        {/* The glowing orb */}
        <motion.div 
          className={`absolute left-[-2.5px] w-[6px] h-[6px] rounded-full shadow-[0_0_15px_rgba(255,255,255,1)] ${activeData.dotColor}`}
          style={{ top: useTransform(orbProgress, [0, 1], ['0%', '100%']) }}
        >
          <div className={`absolute inset-0 w-full h-full rounded-full blur-[2px] ${activeData.dotColor} ${activeData.dotShadow}`} />
        </motion.div>
        
        {/* Local Background Reaction Glow - completely unmounted on mobile for performance */}
        {!isMobile && (
          <motion.div
            className={`hidden md:block absolute left-[-150px] w-[300px] h-[300px] rounded-full blur-[80px] pointer-events-none mix-blend-screen opacity-15 ${activeData.dotColor}`}
            style={{ top: useTransform(orbProgress, [0, 1], ['0%', '100%']), y: '-50%' }}
          />
        )}
      </div>

      {/* The Paragraphs */}
      <div 
        className={`t-body flex flex-col gap-8 text-[#cbd5e1] ${activeData.id === 'solution' ? 'max-h-[50vh] overflow-y-auto pr-4 pointer-events-auto' : ''}`}
        style={activeData.id === 'solution' ? { scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.2) transparent' } : {}}
      >
        {activeData.id === 'solution' && (
          <style>{`
            .t-body.overflow-y-auto::-webkit-scrollbar {
              width: 4px;
            }
            .t-body.overflow-y-auto::-webkit-scrollbar-track {
              background: transparent;
            }
            .t-body.overflow-y-auto::-webkit-scrollbar-thumb {
              background-color: rgba(255, 255, 255, 0.2);
              border-radius: 4px;
            }
          `}</style>
        )}
        {paragraphs.map((paragraph, i) => {
          const center = numItems > 1 ? (i + 0.5) / numItems : 0.5;
          return (
            <ParagraphItem 
              key={i} 
              paragraph={paragraph} 
              center={center} 
              orbProgress={orbProgress} 
              textColor={activeData.textColor}
            />
          );
        })}
      </div>
    </div>
  );
};

const ParagraphItem = React.memo(({ paragraph, center, orbProgress }) => {
  // Orb is nearby when within +/- 0.25 of the paragraph's center to ensure smooth overlapping fades
  const range = [Math.max(0, center - 0.25), center, Math.min(1, center + 0.25)];

  const opacity = useTransform(orbProgress, range, [0.5, 1, 0.5]);
  const color = useTransform(orbProgress, range, ['#cbd5e1', '#ffffff', '#cbd5e1']);
  const y = useTransform(orbProgress, range, [10, 0, 10]);

  return (
    <motion.p
      style={{ opacity, color, y }}
      className="inline-block transition-colors duration-700 m-0 whitespace-pre-line"
    >
      {paragraph}
    </motion.p>
  );
});

export default SnowLeopardExperience;
