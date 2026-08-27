import React, { useRef, useState, useEffect } from 'react';
import CaseStudyTeamCredits from './CaseStudyTeamCredits';
import { motion, useScroll, useTransform, useInView, AnimatePresence, useSpring, useMotionValue, animate, useMotionValueEvent } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import CaseStudyVideoHero, { hasVideoHeroSource } from './CaseStudyVideoHero';
import { getSafeEmbedUrl } from '../../lib/videoUtils';
import CaseStudyMedia, { normalizeMediaItems } from './CaseStudyMedia';
import CaseStudySectorPill from './CaseStudySectorPill';
import PreVideoMedia from './PreVideoMedia';
import CaseStudyPortfolioReturn from './CaseStudyPortfolioReturn';
import { GlobalContext } from '../../App';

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
      viewport={{ once: true, margin: '-12%' }}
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
        {isSectionInView && (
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
                <div className={`relative z-10 py-8 sm:py-12 w-full rounded-[2rem] backdrop-blur-md shadow-2xl border ${isCreatorsConnect ? 'border-transparent bg-[#2a1b41]/40' : isObserverResearch ? 'border-transparent bg-[#4A143C]/40' : isAmericanChemical ? 'border-transparent bg-[#070d17]/80' : 'border-white/5 bg-[#050a15]/40'} ${isSolutionSection ? 'pl-4 pr-3 sm:pl-8 sm:pr-5 lg:pl-10 lg:pr-6' : 'px-4 sm:px-8'}`}>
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

// --- PARALLAX REVEAL IMAGE ---
// Creates the invadecode.ai-style effect where the background stays static
// and images slide upward over it as you scroll.
const ParallaxRevealImage = ({ children }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  // Image starts 100px below and translates to -50px above as you scroll through
  const y = useTransform(scrollYProgress, [0, 1], [100, -50]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 1]);

  return (
    <div ref={ref} className="w-full overflow-hidden relative z-20">
      <motion.div style={{ y, opacity }} className="w-full">
        {children}
      </motion.div>
    </div>
  );
};

// --- ORF ABSTRACT COLLAGE GALLERY ---
// Editorial collage for ORF. No image cropping — every image shown in full.
// Interleaves typography (Problem, Solution) directly into the image flow
// for a chic, magazine-spread feel inspired by greyspacestudios.

// ═══════════════════════════════════════════════════════════
// ORF STAGGERED COLLAGE — independent, only for Observer Research Foundation
// Staggered brick layout: images alternate left/right with editorial text interleaved
// ═══════════════════════════════════════════════════════════
const ORFStaggeredCollage = ({ images, title, subtext, content }) => {
  const hasIntro = title || subtext;

  const textBlocks = [
    { label: "The Challenge", text: content?.problem },
    { label: "Strategy", text: content?.solution1 },
    { label: "Execution", text: content?.solution2 }
  ].filter(b => b.text && b.text.length > 10);

  // Layout pattern: 2, 3, 4, 4 — staggered bricks, 3-col strips, 2x2 grids
  const imgPattern = [2, 3, 4, 4];
  const slots = [];
  let imgIdx = 0;
  let patIdx = 0;
  let textIdx = 0;

  const galleryImages = images;

  while (imgIdx < galleryImages.length) {
    const count = imgPattern[patIdx % imgPattern.length];
    const available = galleryImages.slice(imgIdx, imgIdx + count);
    if (available.length === 0) break;
    
    slots.push({ type: count, images: available });
    imgIdx += available.length;
    patIdx++;

    if (textIdx < textBlocks.length) {
      slots.push({ type: 'text', block: textBlocks[textIdx] });
      textIdx++;
    }
  }

  while (textIdx < textBlocks.length) {
    slots.push({ type: 'text', block: textBlocks[textIdx] });
    textIdx++;
  }

  return (
    <div className="w-[100vw] relative left-1/2 -translate-x-1/2 mt-32 z-20 overflow-hidden">
      {hasIntro && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-14 px-4"
        >
          {title && <h2 className="t-body font-medium font-primary text-white mb-4">{title}</h2>}
          {subtext && <p className="t-body uppercase tracking-[0.3em] text-white/50">{subtext}</p>}
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#be185d]/60 to-transparent mx-auto mt-6" />
        </motion.div>
      )}

      <div className="relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[20%] left-[10%] w-[60vw] h-[60vw] bg-[#831843]/12 blur-[150px] rounded-full" />
          <div className="absolute bottom-[10%] right-[5%] w-[50vw] h-[50vw] bg-[#9d174d]/8 blur-[120px] rounded-full" />
        </div>

        <div className="relative z-10 w-full flex flex-col gap-0 pb-0">
          {slots.map((slot, sIdx) => {

            if (slot.type === 'text') {
              return (
                <div key={`text-wrap-${sIdx}`} className="max-w-[1400px] mx-auto px-4 md:px-8 w-full">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full flex flex-col items-center justify-center py-12 md:py-24 px-4 text-center"
                  >
                    <div className="max-w-7xl mx-auto flex flex-col items-center">
                      <h3 className="uppercase tracking-[0.3em] text-[#be185d] mb-6 md:mb-10 font-semibold text-xs md:text-sm font-primary">
                        {slot.block.label}
                      </h3>
                      <p className="font-secondary text-base md:text-lg lg:text-xl text-white/80 leading-relaxed md:leading-loose font-light text-justify md:columns-2 lg:columns-2 md:gap-12 lg:gap-16">
                        {slot.block.text}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            }

            // SINGLE IMAGE — full width
            if (slot.type === 1 || slot.images.length === 1) {
              return (
                <ParallaxRevealImage key={`img-${sIdx}`}>
                  <CaseStudyMedia
                    item={slot.images[0]}
                    alt={slot.images[0]?.alt || 'Gallery'}
                    className="w-full h-auto block"
                    sizes="100vw"
                  />
                </ParallaxRevealImage>
              );
            }

            // 2-COLUMN — staggered brick (one from left, one from right)
            if (slot.type === 2) {
              return (
                <div key={`col2-orf-${sIdx}`} className="w-full flex flex-col gap-4 md:gap-8 py-8 overflow-hidden">
                  {slot.images.map((img, i) => {
                    const isLeft = i === 0;
                    return (
                      <motion.div 
                        key={`${sIdx}-${i}`}
                        initial={{ opacity: 0, x: isLeft ? -50 : 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: '-10%' }}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        className={`w-[95%] md:w-[90%] lg:w-[85%] ${isLeft ? 'self-start mr-auto' : 'self-end ml-auto'}`}
                      >
                        <CaseStudyMedia
                          item={img}
                          alt={img?.alt || 'Gallery'}
                          className="w-full block shadow-2xl h-auto object-contain"
                          sizes="90vw"
                        />
                      </motion.div>
                    );
                  })}
                </div>
              );
            }

            // 3-COLUMN STRIP
            if (slot.type === 3) {
              return (
                <ParallaxRevealImage key={`col3-${sIdx}`}>
                  <div className="grid grid-cols-3 gap-0 w-full items-stretch">
                    {slot.images.map((img, i) => (
                      <div key={`${sIdx}-${i}`} className="overflow-hidden">
                        <CaseStudyMedia
                          item={img}
                          alt={img?.alt || 'Gallery'}
                          className="w-full h-full object-cover block"
                          sizes="33vw"
                        />
                      </div>
                    ))}
                  </div>
                </ParallaxRevealImage>
              );
            }

            // 4-IMAGE 2x2 GRID
            if (slot.type === 4) {
              return (
                <ParallaxRevealImage key={`col4-${sIdx}`}>
                  <div className="grid grid-cols-2 gap-0 w-full items-stretch">
                    {slot.images.map((img, i) => (
                      <div key={`${sIdx}-${i}`} className="overflow-hidden">
                        <CaseStudyMedia
                          item={img}
                          alt={img?.alt || 'Gallery'}
                          className="w-full h-full object-cover block"
                          sizes="50vw"
                        />
                      </div>
                    ))}
                  </div>
                </ParallaxRevealImage>
              );
            }

            return null;
          })}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════
// CREATORS CONNECT COLLAGE — independent, only for Creators Connect
// 1 full-width image, then 4-image flexbox collage, repeating
// ═══════════════════════════════════════════════════════════
const CreatorsConnectCollage = ({ images, title, subtext, content }) => {
  const hasIntro = title || subtext;

  const textBlocks = [
    { label: 'CHALLENGE', text: content?.problem || content?.challenge },
    { label: 'SOLUTION', text: content?.solution || content?.solution1 },
    { label: 'IMPACT', text: content?.impact || content?.solution2 }
  ].filter(b => b.text && b.text.length > 10);

  const slots = [];
  const pattern = [1, 4];
  let imgIndex = 0;
  let patIndex = 0;

  // Swap first two images so the NSE bell ringing photo is the big anchor
  let galleryImages = [...images];
  if (galleryImages.length >= 2) {
    const temp = galleryImages[0];
    galleryImages[0] = galleryImages[1];
    galleryImages[1] = temp;
  }

  while (imgIndex < galleryImages.length) {
    const take = pattern[patIndex % pattern.length];
    const chunk = galleryImages.slice(imgIndex, imgIndex + take);
    if (chunk.length > 0) {
      slots.push({ type: take, images: chunk });
    }
    imgIndex += take;
    patIndex++;
  }

  return (
    <div className="relative w-full flex flex-col gap-12 md:gap-20 py-24 z-20">
      {hasIntro && (
        <div className="w-full text-center px-4 max-w-4xl mx-auto mb-4 md:mb-8">
          {title && <h2 className="text-[28px] md:text-[40px] font-primary font-bold text-white mb-6 leading-tight drop-shadow-lg">{title}</h2>}
          {subtext && <p className="text-white/70 t-body">{subtext}</p>}
        </div>
      )}

      {slots.map((slot, sIdx) => (
        <React.Fragment key={`slot-${sIdx}`}>
          {sIdx > 0 && sIdx <= textBlocks.length && textBlocks[sIdx - 1] && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.8 }}
              className="w-full max-w-4xl mx-auto px-6 py-8 md:py-16 text-center"
            >
              <h3 className="text-xs md:text-sm tracking-[0.25em] uppercase text-white/40 mb-6 font-primary">{textBlocks[sIdx - 1].label}</h3>
              <p className="text-lg md:text-2xl font-primary text-white/90 leading-relaxed md:leading-[1.6]">{textBlocks[sIdx - 1].text}</p>
            </motion.div>
          )}

          {/* 1-IMAGE FULL-WIDTH BANNER */}
          {slot.type === 1 && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-5%" }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="w-full max-w-[1400px] mx-auto px-4 md:px-8"
            >
              <div className="rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl bg-white/5 border border-white/10 w-full">
                <CaseStudyMedia
                  item={slot.images[0]}
                  alt={slot.images[0]?.alt || 'Full width gallery image'}
                  className="w-full h-auto object-cover block"
                  sizes="100vw"
                />
              </div>
            </motion.div>
          )}

          {/* MULTI-IMAGE COLLAGE — flexbox, no cropping */}
          {slot.type === 4 && (
            <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8">
              <div className="flex gap-4 md:gap-6 mb-4 md:mb-6">
                {slot.images.slice(0, Math.min(2, slot.images.length)).map((img, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-5%" }}
                    transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.1 }}
                    className="flex-1 min-w-0 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-2xl bg-white/5 border border-white/10"
                  >
                    <CaseStudyMedia
                      item={img}
                      alt={img?.alt || 'Gallery image'}
                      className="w-full h-auto object-contain block"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </motion.div>
                ))}
              </div>
              {slot.images.length > 2 && (
                <div className="flex gap-4 md:gap-6">
                  {slot.images.slice(2).map((img, i) => (
                    <motion.div 
                      key={i + 2} 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-5%" }}
                      transition={{ duration: 0.7, ease: "easeOut", delay: (i + 2) * 0.1 }}
                      className="flex-1 min-w-0 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-2xl bg-white/5 border border-white/10"
                    >
                      <CaseStudyMedia
                        item={img}
                        alt={img?.alt || 'Gallery image'}
                        className="w-full h-auto object-contain block"
                        sizes={`(min-width: 768px) ${Math.floor(100 / (slot.images.length - 2))}vw, 100vw`}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};



// --- BENTO DASHBOARD LAYOUT ---
const SnowLeopardExperience = ({ navigate, project }) => {
  const { SITE_SETTINGS } = React.useContext(GlobalContext) || {};
  const isCreatorsConnect = (project?.client || '').toLowerCase().includes('creators connect');
  const isObserverResearch = (project?.client || '').toLowerCase().includes('observer research') || (project?.client || '').toLowerCase().includes('orf');
  const useOrfLayout = isObserverResearch; // ORF only — Creators Connect is independent
  const isAmericanChemical = (project?.client || '').toLowerCase().includes('american chemical');
  const isIndiaGlobalForum = (project?.client || '').toLowerCase().includes('india global forum');
  let images = normalizeMediaItems(project.fullStory?.media || project.fullStory?.images, project.client || 'Case study media');
  const heroImage = project.bannerVideo || project.fullStory?.heroVideo || project.bannerImage || project.fullStory?.heroImg || project.imageUrl;
  const heroImageDimensions = project.bannerImageDimensions || project.fullStory?.heroImgDimensions;
  const bannerStyle = heroImageDimensions ? { aspectRatio: heroImageDimensions.aspectRatio } : {};

  const [currentAssetIndex, setCurrentAssetIndex] = useState(0);

  useEffect(() => {
    if (images.length === 0) return;
    const interval = setInterval(() => {
      setCurrentAssetIndex((prev) => (prev + 1) % images.length);
    }, 3000); // Cycles every 3 seconds, interval resets on manual click
    return () => clearInterval(interval);
  }, [images.length, currentAssetIndex]);

  const dynamicBgColor = isCreatorsConnect ? '#2a1b41' : isObserverResearch ? '#4A143C' : isAmericanChemical ? '#4B7AB8' : '#001e2e';
  const dynamicBtnBg = isCreatorsConnect ? '#8a70d6' : isObserverResearch ? '#be185d' : isAmericanChemical ? '#60A5FA' : '#0d9488';


  const reachTitle = asOptionalText(project.reachHeading) || asOptionalText(project.carouselTitle);
  const reachSubtext = asOptionalText(project.reachSubtext) || asOptionalText(project.carouselSubtext);
  const outcomeHeading = asOptionalText(project.outcomeHeading);
  const outcomeText = asOptionalText(project.outcomeText);
  const stats = (project.fullStory?.stats || []).map(getStatContent).filter(Boolean).slice(0, 2);

  const content = {
    about: asOptionalText(project.overview) || asOptionalText(project.challenge),
    problem: asOptionalText(project.fullStory?.challenge) || asOptionalText(project.challenge),
    solution1: asOptionalText(project.fullStory?.strategy) || asOptionalText(project.solution),
    solution2: asOptionalText(project.fullStory?.execution)
  };

  return (
    <div className={`min-h-screen w-full relative ${isObserverResearch ? 'overflow-x-hidden' : 'overflow-clip'} ${isCreatorsConnect ? 'bg-[#2a1b41]' : isObserverResearch ? 'bg-[#4A143C]' : isAmericanChemical ? 'bg-[#070c14]' : 'bg-[#001e2e]'} text-[#F4F4F5] font-secondary selection:bg-teal-500/30`}>

      {/* --- AMBIENT MESH GRADIENT BACKGROUND --- */}
      {/* PERF: isolation:isolate scopes all three mix-blend-screen blobs within this container only,
          eliminating per-scroll compositing of the entire page. contain:layout style further
          restricts repaint scope. will-change:transform below promotes each blob to its own
          compositor layer so the continuous scale/rotate animation doesn't force the browser to
          re-blur a ~1500px circle from scratch every frame (measured 3x+ FPS recovery). */}
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-80 hidden md:block"
        style={{ isolation: 'isolate', contain: 'layout style' }}
      >
        <div className="absolute inset-0 mix-blend-screen">
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], x: ['-10%', '10%', '-10%'] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{ willChange: 'transform' }}
            className={`absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full ${isCreatorsConnect ? 'bg-[#8a70d6]/35' : isObserverResearch ? 'bg-[#831843]/35' : 'bg-teal-500/40'} blur-[120px]`}
          />
          <motion.div
            animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0], y: ['-10%', '20%', '-10%'] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            style={{ willChange: 'transform' }}
            className={`absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full ${isCreatorsConnect ? 'bg-[#a891eb]/30' : isObserverResearch ? 'bg-[#9d174d]/30' : 'bg-cyan-500/35'} blur-[100px]`}
          />
          <motion.div
            animate={{ scale: [1, 1.3, 1], x: ['20%', '-20%', '20%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            style={{ willChange: 'transform' }}
            className={`absolute top-[30%] left-[20%] w-[50vw] h-[50vw] rounded-full ${isCreatorsConnect ? 'bg-[#bca7f7]/25' : isObserverResearch ? 'bg-[#be185d]/25' : 'bg-violet-500/20'} blur-[100px]`}
          />
        </div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
      </div>

      {/* --- NAVIGATION --- */}
      {/* top-36 gives clearance under the header when it wraps to two lines on narrow phones (<440px); min-[440px] restores the original offset once the header is single-line */}
      <div className="fixed top-36 min-[440px]:top-28 left-8 z-50 flex items-center gap-3">
        <button onClick={() => navigate('work')} className="pointer-events-auto flex items-center gap-2 text-[17px] md:text-[22px] backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> <span className="hidden md:inline">Back</span>
        </button>
      </div>

      {/* --- TIGHT BENTO DASHBOARD --- */}
      <div className={`relative z-20 max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col gap-6 ${isCreatorsConnect ? 'pt-52 min-[440px]:pt-40 lg:pt-48 pb-24' : 'pt-52 min-[440px]:pt-24 pb-24'}`}>

        {/* Sector badge — normal flow above the banner so it can never overlap the image or the Back button */}
        <div className="pointer-events-none flex justify-center mb-2">
          <CaseStudySectorPill
            sector={project?.sector || (project?.tags?.length > 0 ? project.tags[0] : null) || (project?.roles?.length > 0 ? project.roles[0] : null)}
            className={`border border-white/15 ${isCreatorsConnect ? 'bg-[#56368b]/45' : isObserverResearch ? 'bg-[#6b215c]/45' : isAmericanChemical ? 'bg-[#3A5D8A]/45' : 'bg-[#001e2e]/45'} text-white/85 shadow-[0_14px_40px_rgba(0,0,0,0.24)] backdrop-blur-md`}
          />
        </div>

        {/* ROW 1: HERO (Main Character) — non-ORF stays inside container */}
        {!useOrfLayout && !isCreatorsConnect && (
          <div
            style={bannerStyle}
            className={`${isIndiaGlobalForum ? 'h-[75vh] md:h-[85vh] w-auto mx-auto max-w-full' : 'w-full'} ${isCreatorsConnect ? 'aspect-[4/3] md:aspect-[16/10] min-h-0' : (bannerStyle.aspectRatio && !isIndiaGlobalForum ? '' : 'min-h-[60vh] md:min-h-[70vh]')} relative overflow-hidden flex flex-col justify-between rounded-[32px] border border-white/10 shadow-[0_0_80px_rgba(129,140,248,0.2)]`}
          >
            {heroImage && (
              <div className="absolute inset-0 z-0">
                <CaseStudyMedia
                  src={heroImage}
                  alt={`${project.client || 'Case study'} hero`}
                  className={`w-full h-full ${bannerStyle.aspectRatio ? 'object-cover' : 'object-contain md:object-cover'}`}
                  priority
                  sizes="100vw"
                  motionProps={{
                    initial: { scale: 1.05 },
                    animate: { scale: 1 },
                    transition: { duration: 10, ease: "easeOut" },
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* ORF/Creators HERO — rendered OUTSIDE all containers for true full-bleed */}
      {(useOrfLayout || isCreatorsConnect) && heroImage && (
        <div
          style={bannerStyle}
          className={`w-full ${bannerStyle.aspectRatio ? '' : 'min-h-[60vh] md:min-h-[70vh]'} relative overflow-hidden flex flex-col justify-between z-20`}
        >
          <div className="absolute inset-0 z-0">
            <CaseStudyMedia
              src={heroImage}
              alt={`${project.client || 'Case study'} hero`}
              className="w-full h-full object-cover"
              priority
              sizes="100vw"
              motionProps={{
                initial: { scale: 1.05 },
                animate: { scale: 1 },
                transition: { duration: 10, ease: "easeOut" },
              }}
            />
          </div>
        </div>
      )}

      {/* Title + Overview section */}
      <div className="relative z-20 max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center px-4 py-8 text-center md:py-10">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            data-case-study-title
            className="mb-6 max-w-[1200px] font-primary t-display font-medium leading-[0.9] tracking-tight text-white drop-shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
          >
            {project?.client || project?.title || 'Case Study'}
          </motion.h1>

          {(useOrfLayout || isCreatorsConnect) && content?.about && (
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
              className="mt-2 md:mt-4 max-w-4xl font-secondary text-lg md:text-xl lg:text-2xl text-white/70 leading-relaxed font-light"
            >
              {content.about}
            </motion.p>
          )}
        </div>
      </div>

      {/* ── EXTREME SCI-ART SCROLLYTELLING SECTIONS (FULL WIDTH) ── */}
      {!useOrfLayout && !isCreatorsConnect && (
        <StickyScrollytellingGrid content={content} isCreatorsConnect={isCreatorsConnect} isObserverResearch={isObserverResearch} isAmericanChemical={isAmericanChemical} images={images} />
      )}

      {/* Re-open container for stats and planetary swarm */}
      <div className="relative z-20 max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col gap-6">

        {/* ROW 3: SATELLITES (Editorial Grid) */}
        {stats.length > 0 && (
        <div className="w-full mt-40 mb-20 relative z-20">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8 items-center">
              
              {stats.map((stat, index) => (
                <React.Fragment key={`${stat.label || stat.value}-${index}`}>
                  {index === 1 && (
                    <div className="hidden lg:block col-span-1 lg:col-span-2 flex justify-center">
                       <div className="w-[1px] h-64 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
                    </div>
                  )}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ margin: "-20%", once: true }}
                    transition={{ duration: 1.5, delay: index * 0.2 }}
                    className={`col-span-1 ${stats.length === 1 ? 'lg:col-span-12' : 'lg:col-span-5'} flex flex-col justify-center pt-12 ${index === 1 ? 'lg:mt-32' : ''}`}
                  >
                     <div className="flex items-baseline gap-6 mb-6">
                        <span className={`t-body font-medium font-primary text-transparent bg-clip-text ${index === 0 ? 'bg-gradient-to-b from-cyan-400' : 'bg-gradient-to-b from-indigo-400'} to-transparent opacity-80 drop-shadow-2xl pb-[0.15em] -mb-[0.15em]`}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {stat.label && <h4 className="text-[17px] md:text-[22px] font-bold uppercase tracking-[0.4em] text-white/80 font-primary">{stat.label}</h4>}
                     </div>
                     {stat.value && <p className="t-body text-white/60">{stat.value}</p>}
                  </motion.div>
                </React.Fragment>
              ))}
           </div>
        </div>
        )}

        {/* ROW 4: INTERACTIVE 3D GLOBE ARCHIVE — for standard case studies only (not ORF, CC, or ACS) */}
        {images.length > 0 && !isObserverResearch && !isCreatorsConnect && !isAmericanChemical && (
            <PlanetarySwarm 
              images={images} 
              currentAssetIndex={currentAssetIndex} 
              setCurrentAssetIndex={setCurrentAssetIndex} 
              title={reachTitle}
              subtext={reachSubtext}
              worldMapImage={project?.worldMapImage}
              isCreatorsConnect={isCreatorsConnect}
              isObserverResearch={isObserverResearch}
              isAmericanChemical={isAmericanChemical}
            />
        )}
      </div>

      {/* ORF Staggered Collage — independent, only for Observer Research Foundation */}
      {isObserverResearch && (
        <ORFStaggeredCollage
          images={images}
          title={reachTitle}
          subtext={reachSubtext}
          content={content}
        />
      )}

      {/* Creators Connect Collage — independent, only for CC */}
      {isCreatorsConnect && (
        <CreatorsConnectCollage
          images={images}
          title={reachTitle}
          subtext={reachSubtext}
          content={content}
        />
      )}

      {/* American Chemical uses ORF staggered collage style */}
      {isAmericanChemical && (
        <ORFStaggeredCollage
          images={images}
          title={reachTitle}
          subtext={reachSubtext}
          content={content}
        />
      )}

      {/* Re-open container for remaining content */}
      {!useOrfLayout && !isCreatorsConnect && (
        <div className="relative z-20 max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col gap-6">
          {/* ── OPTIONAL HUGE PRE-VIDEO MEDIA (Image / GIF / Video) ── */}
          <PreVideoMedia project={project} />
        </div>
      )}

      {/* For ORF/Creators, PreVideoMedia is full bleed */}
      {(useOrfLayout || isCreatorsConnect) && (
        <div className="w-full relative z-20">
          <PreVideoMedia 
            project={project} 
            containerClassName="w-full flex justify-center"
            mediaClassName="w-full h-auto block" 
          />
        </div>
      )}

      <div className="relative z-20 max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col gap-6">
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
            viewport={{ margin: "-20%", once: true }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full text-center mt-40 mb-32 relative z-20"
          >
            <div className="w-[1px] h-24 bg-gradient-to-b from-transparent to-white/30 mx-auto mb-12" />
            {outcomeHeading && (
              <h3 className="t-body font-primary text-white mb-6 leading-tight max-w-4xl mx-auto drop-shadow-2xl">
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
      {/* PERF: contain isolates this infinitely-rotating layer's layout/paint work from the rest of the page (no visual effect — nothing here overflows the box) */}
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
          className={`t-body font-primary tracking-tight ${activeData.textColor}`}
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
        
        {/* Local Background Reaction Glow */}
        <motion.div
          className={`hidden md:block absolute left-[-150px] w-[300px] h-[300px] rounded-full blur-[80px] pointer-events-none mix-blend-screen opacity-15 ${activeData.dotColor}`}
          style={{ top: useTransform(orbProgress, [0, 1], ['0%', '100%']), y: '-50%' }}
        />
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
