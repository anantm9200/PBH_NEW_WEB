import React, { useEffect, useRef, useState } from 'react';
import CaseStudyTeamCredits from './CaseStudyTeamCredits';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useInView } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import CaseStudyPortfolioReturn from './CaseStudyPortfolioReturn';
import { GlobalContext } from '../../App';
import CaseStudyVideoHero, { hasVideoHeroSource, toComparableVideoUrl } from './CaseStudyVideoHero';
import CaseStudyMedia, { normalizeMediaItems } from './CaseStudyMedia';
import { getSafeEmbedUrl } from '../../lib/videoUtils';
import MediaRibbon3D from './MediaRibbon3D';
import { useInViewport } from '../../lib/useInViewport';
import PreVideoMedia from './PreVideoMedia';


const DynamicBgSetter = ({ bg, btnBg }) => { React.useEffect(() => { document.documentElement.style.setProperty('--dynamic-bg', bg); if(btnBg) document.documentElement.style.setProperty('--dynamic-btn-bg', btnBg); return () => { document.documentElement.style.removeProperty('--dynamic-bg'); document.documentElement.style.removeProperty('--dynamic-btn-bg'); } }, [bg, btnBg]); return null; };
const palettes = {
  default: {
    bgDeep: '#010d54',
    panel: '#0c185c',
    primary: '#6865fa',
    secondary: '#d4cefc',
    blue: '#2a97d9',
    text: '#F4F4F5',
  },
  piston: {
    bgDeep: '#0f1c14',       
    panel: '#153120',        
    primary: '#93c572',      
    secondary: '#d9f0c3',    
    blue: '#a3d9a5',         
    text: '#F4F4F5',
  },
  ega: {
    bgDeep: '#1c0f0a',
    panel: '#2c1810',
    primary: '#d47b4a',
    secondary: '#e8b89b',
    blue: '#8a9a5b',
    text: '#FDFBF7',
  },
  param: {
    bgDeep: '#130d09',
    panel: '#2a1d14',
    primary: '#c0906e',
    secondary: '#e5d1c5',
    blue: '#5c4533',
    text: '#F4F4F5',
  },
  bellavita: {
    bgDeep: '#1a110a',
    panel: '#2d1e14',
    primary: '#d4af37',
    secondary: '#f3e5ab',
    blue: '#b76e79', 
    text: '#FDFBF7',
  },
  chien: {
    bgDeep: '#0a1a1f',
    panel: '#122c34',
    primary: '#d4af37',
    secondary: '#f5f5dc', 
    blue: '#008080', 
    text: '#FDFBF7',
  },
  earthy: {
    bgDeep: '#1f0c0f',
    panel: '#2f1418',
    primary: '#fcbcb8',
    secondary: '#ffe6e4',
    blue: '#c98a85',
    text: '#FDFBF7',
  },
  hero: {
    bgDeep: '#1a1f35',
    panel: '#2a314d',
    primary: '#60a5fa', 
    secondary: '#bfdbfe',
    blue: '#3b82f6', 
    text: '#F4F4F5',
    ambientGlow: '#93c5fd',
  },
  leverage: {
    bgDeep: '#240410',
    panel: '#3d0a1e',
    primary: '#b62841', 
    secondary: '#ffffff',
    blue: '#d2003a', 
    text: '#F4F4F5',
  },
  sayre: {
    bgDeep: '#081c22',
    panel: '#10333d',
    primary: '#4bc0c0', 
    secondary: '#e6f2f2',
    blue: '#36a2eb', 
    text: '#F4F4F5',
  },
  veauli: {
    bgDeep: '#1f1313',
    panel: '#362121',
    primary: '#ffb6b9', 
    secondary: '#fae3d9',
    blue: '#bbded6',
    text: '#FDFBF7',
  },
  world: {
    bgDeep: '#011026',
    panel: '#03204c',
    primary: '#c5a059', 
    secondary: '#f0f4f8',
    blue: '#41729f',
    text: '#F4F4F5',
  },
  best: {
    bgDeep: '#c45a0b',
    panel: '#f27d23', 
    primary: '#ffffff', 
    secondary: '#ffeedb',
    blue: '#7a3604', 
    text: '#F4F4F5',
  },
  leading: {
    bgDeep: '#010d54',
    panel: '#0c185c', 
    primary: '#cbb9ef', 
    secondary: '#f3f0fb',
    blue: '#6b4c9a', 
    text: '#F4F4F5',
    isLeading: true
  }
};

export const ThemeContext = React.createContext(palettes.default);

/* --- 1. Chic Ambient Glows --- */
const ChicAmbientBackground = () => {
  const theme = React.useContext(ThemeContext);
  return (
    // PERF: isolation:isolate scopes mix-blend-screen compositing within this element only
    // contain:layout style limits repaint scope so scroll doesn't invalidate the whole page
    <div
      className="hidden md:block fixed inset-0 overflow-hidden pointer-events-none z-0"
      style={{ isolation: 'isolate', contain: 'layout style' }}
    >
      <div className="absolute inset-0 mix-blend-screen">
        <motion.div
          animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.05, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-20%] left-[-10%] w-[80vw] h-[80vw] rounded-full blur-[120px]"
          style={{ background: `radial-gradient(circle, ${theme.ambientGlow || theme.primary}40 0%, transparent 60%)`, willChange: 'transform' }}
        />
        <motion.div
          animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.1, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[120px]"
          style={{ background: `radial-gradient(circle, ${theme.secondary}30 0%, transparent 60%)`, willChange: 'transform' }}
        />
      </div>
    </div>
  );
};

/* --- 2. Pleasant Elegant Fade --- */
const ElegantFade = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "400px" }}
    transition={{ duration: 1.2, delay, ease: [0.25, 1, 0.5, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

const getUrlAspectRatio = (url) => {
  if (!url) return null;
  const match = url.match(/-(\d+)x(\d+)\.[a-z0-9]+(?:\?|$)/i);
  if (!match) return null;
  const width = Number(match[1]);
  const height = Number(match[2]);
  return width > 0 && height > 0 ? width / height : null;
};

const getDimensionsAspectRatio = (dimensions) => {
  const ratio = dimensions?.aspectRatio;
  if (Number.isFinite(ratio) && ratio > 0) return ratio;
  const width = Number(dimensions?.width);
  const height = Number(dimensions?.height);
  return width > 0 && height > 0 ? width / height : null;
};

/* --- 3. Creative Hero Entrance --- */
const CreativeHeroReveal = ({ src, alt, aspectRatio }) => {
  const resolvedAspectRatio = aspectRatio || getUrlAspectRatio(src) || 16 / 9;
  const theme = React.useContext(ThemeContext);

  return (
    <div className="w-full h-full relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: `${theme.panel}b3` }}>
      <CaseStudyMedia
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        priority
        sizes="(min-width: 1280px) 1280px, 95vw"
      />
    </div>
  );
};

/* --- 4. Hover Float Card --- */
const HoverFloatCard = ({ children, className }) => {
  return (
    <motion.div
      whileHover={{ y: -15, scale: 1.01 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const SolutionGraphic = () => {
  const theme = React.useContext(ThemeContext);
  return (
    <>
      <motion.div 
        animate={{ rotate: 360, scale: [1, 1.15, 1] }} 
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[75vw] h-[75vw] md:w-[45vw] md:h-[45vw] rounded-[40%] border-[2px] opacity-65 md:opacity-100 mix-blend-normal md:mix-blend-screen pointer-events-none"
        style={{ borderColor: `${theme.ambientGlow || theme.primary}99`, boxShadow: `0 0 120px ${theme.ambientGlow || theme.primary}66` }}
      />
      <motion.div 
        animate={{ rotate: -360, scale: [1, 1.25, 1] }} 
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[65vw] h-[65vw] md:w-[35vw] md:h-[35vw] rounded-[50%] border opacity-60 md:opacity-100 mix-blend-normal md:mix-blend-screen pointer-events-none"
        style={{ borderColor: `${theme.blue}80`, boxShadow: `inset 0 0 80px ${theme.blue}4D` }}
      />
    </>
  );
};

/* --- 6. Animated Parallax Ecosystem Image --- */
const ParallaxImage = ({ src, alt, delay = 0, yOffset = 50, className = "" }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  
  const y = useTransform(smoothProgress, [0, 1], [-yOffset, yOffset]);

  const theme = React.useContext(ThemeContext);

  return (
    <motion.div
      ref={ref}
      initial={{ clipPath: 'inset(100% 0 0 0)', scale: 0.95 }}
      whileInView={{ clipPath: 'inset(0% 0 0 0)', scale: 1 }}
      viewport={{ once: true, margin: "400px" }}
      transition={{ duration: 1.6, delay, ease: [0.25, 1, 0.5, 1] }}
      className={`w-full relative group overflow-hidden flex items-center justify-center rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10 ${className}`}
      style={{ backgroundColor: theme.panel }}
    >
      <CaseStudyMedia
        src={src}
        alt={alt}
        className="w-full h-auto object-cover transition-transform duration-[2s] opacity-90 group-hover:opacity-100 scale-[1.15] group-hover:scale-[1.2]"
        sizes="(min-width: 1024px) 50vw, 100vw"
        motionProps={{ style: { y: useTransform(smoothProgress, [0, 1], [-yOffset/1.5, yOffset/1.5]) } }}
      />
      
      {/* Creative Glassmorphism Overlay on Hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 mix-blend-overlay pointer-events-none" style={{ backgroundColor: `${theme.panel}1A` }} />
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] pointer-events-none">
        <div className="w-16 h-16 rounded-full backdrop-blur-xl bg-white/10 border border-white/20 flex items-center justify-center transform scale-50 group-hover:scale-100 transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_0_30px_rgba(255,255,255,0.1)]">
           <svg className="w-6 h-6 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v16m8-8H4" />
           </svg>
        </div>
      </div>
    </motion.div>
  );
};

/* --- 7. Dramatic Scrollytelling Sections --- */
const AboutGraphic = () => {
  const theme = React.useContext(ThemeContext);
  return (
    <>
      <motion.div 
        animate={{ rotate: 360, scale: [1, 1.1, 1] }} 
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[80vw] h-[80vw] md:w-[50vw] md:h-[50vw] rounded-[40%] border opacity-60 md:opacity-100 mix-blend-normal md:mix-blend-screen pointer-events-none"
        style={{ borderColor: `${theme.ambientGlow || theme.primary}66`, boxShadow: `inset 0 0 100px ${theme.ambientGlow || theme.primary}4D` }}
      />
      <motion.div 
        animate={{ rotate: -360, scale: [1, 1.2, 1] }} 
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[70vw] h-[70vw] md:w-[40vw] md:h-[40vw] rounded-[45%] border opacity-50 md:opacity-90 mix-blend-normal md:mix-blend-screen pointer-events-none"
        style={{ borderColor: `${theme.secondary}4D`, boxShadow: `0 0 80px ${theme.secondary}33` }}
      />
    </>
  );
};

const ProblemGraphic = () => {
  const theme = React.useContext(ThemeContext);
  
  let color1 = theme.secondary;
  let color2 = theme.ambientGlow || theme.primary;

  // Specific fixes for challenge section background contrast
  if (theme.isLeading) {
    color1 = '#4a3575';
    color2 = '#2a1a4a';
  } else if (theme.isArise) {
    color1 = '#1c1860'; 
    color2 = '#0b0930';
  }

  return (
    <>
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[60vw] h-[60vw] md:w-[40vw] md:h-[40vw] rounded-[40%] mix-blend-normal md:mix-blend-screen blur-[40px] md:blur-[120px] pointer-events-none"
        style={{ backgroundColor: color1, willChange: 'transform' }}
      />
      <motion.div
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[70vw] h-[70vw] md:w-[45vw] md:h-[45vw] rounded-[45%] mix-blend-normal md:mix-blend-screen blur-[50px] md:blur-[140px] pointer-events-none"
        style={{ backgroundColor: color2, willChange: 'transform' }}
      />
    </>
  );
};

const DramaticSection = ({ title, content, motionGraphic }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const spring = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // PERF: motionGraphic is an infinitely-animating decorative element —
  // only keep it mounted while this tall, scroll-jacked section is near view.
  const isInView = useInView(ref, { margin: '200px' });

  // Phase 1: Title appears and holds (0 → 0.25), then fades out (0.25 → 0.35)
  const titleOpacity = useTransform(spring, [0, 0.05, 0.25, 0.35], [0, 1, 1, 0]);
  const titleScale = useTransform(spring, [0, 0.05, 0.25, 0.35], [0.9, 1, 1, 1.15]);
  const titleY = useTransform(spring, [0, 0.05, 0.25, 0.35], [40, 0, 0, -40]);
  
  // Phase 2: Circle expands dramatically (0.15 → 0.6) — starts small, grows huge
  const graphicScale = useTransform(spring, [0, 0.15, 0.55, 1], [0.6, 0.8, 2.8, 3.5]);
  const graphicOpacity = useTransform(spring, [0, 0.1, 0.2, 0.85, 1], [0.3, 0.5, 1, 1, 0.4]);
  
  // Phase 3: Content fades in AFTER circle has expanded (0.4 → 0.55), holds until 0.88, fades out
  const contentOpacity = useTransform(spring, [0.4, 0.55, 0.88, 1], [0, 1, 1, 0]);
  const contentY = useTransform(spring, [0.4, 0.55, 0.88, 1], [50, 0, 0, -40]);

  const theme = React.useContext(ThemeContext);

  return (
    <section ref={ref} className="h-[250dvh] relative w-full">
      <div className="sticky top-0 h-dvh w-full flex items-center justify-center overflow-hidden">

        {/* Circular graphic — scaled dramatically from small to huge.
            The maskImage is applied to a non-scaled wrapper so its fade boundaries
            stay fixed to the viewport top/bottom, preventing sharp horizontal lines
            when the oversized blur overflows. */}
        <div 
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)'
          }}
        >
          <motion.div 
            style={{ 
              scale: graphicScale, 
              opacity: graphicOpacity
            }} 
            className="absolute inset-0 flex items-center justify-center"
          >
            {isInView && motionGraphic}
          </motion.div>
        </div>
        
        {/* Phase 1: Title Container — appears first, fades before content */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <motion.div style={{ opacity: titleOpacity, scale: titleScale, y: titleY }} className="flex flex-col items-center justify-center w-full px-6 text-center pointer-events-auto">
            <motion.h2 
              animate={{ backgroundPosition: ['200% center', '-200% center'] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="font-primary t-display font-medium tracking-tight text-transparent bg-clip-text pb-[0.15em] -mb-[0.15em]" 
              style={{ 
                backgroundImage: `linear-gradient(90deg, #FFFFFF 0%, #FFFFFF 30%, ${theme.primary} 45%, ${theme.secondary} 50%, ${theme.primary} 55%, #FFFFFF 70%, #FFFFFF 100%)`,
                backgroundSize: '300% auto',
                filter: `drop-shadow(0 0 30px ${theme.primary}80)`
              }}
            >
              {title}
            </motion.h2>
          </motion.div>
        </div>
        
        {/* Phase 3: Background Darkening Overlay for Readability */}
        <motion.div 
          className="absolute inset-0 pointer-events-none z-10 bg-black/50"
          style={{ opacity: contentOpacity }}
        />

        {/* Phase 3: Content Container — perfectly center aligned */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <motion.div style={{ opacity: contentOpacity, y: contentY }} className="w-full max-h-[85vh] overflow-y-auto px-6 md:px-12 flex flex-col items-center text-center pointer-events-auto custom-scrollbar py-12 md:py-20">
            <div className="t-body text-white/90 text-center w-full max-w-4xl mx-auto whitespace-pre-wrap">
              {content}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/* ── Ecosystem Highlights carousel ──────────────────────────────────────────
   Seamless infinite horizontal carousel. Each card keeps the media's EXACT
   aspect ratio from Sanity (square stays square, rectangle stays rectangle —
   never a circle) and its exact format (image / gif / video) via CaseStudyMedia.
   Native scroll (mobile swipe works) + jump-free wrap; pauses on hover/touch. */
const getMediaAspect = (m) => {
  const ar = m?.source?.metadata?.dimensions?.aspectRatio;
  return (typeof ar === 'number' && ar > 0) ? ar : 4 / 3;
};

const EcosystemCarousel = ({ media }) => {
  const containerRef = useRef(null);
  const firstSetRef = useRef(null);
  const [paused, setPaused] = useState(false);

  // PERF: pause the rAF scroll loop when this carousel is off-screen.
  const isVisible = useInViewport(containerRef);

  useEffect(() => {
    let raf;
    let last = performance.now();
    const speed = 0.5; // px per ~16ms frame
    const loop = (time) => {
      const dt = time - last;
      last = time;
      const el = containerRef.current;
      if (el && !paused && isVisible.current) {
        el.scrollLeft += speed * (dt / 16);
        const w = firstSetRef.current?.offsetWidth || 0;
        if (w > 0 && el.scrollLeft >= w) el.scrollLeft -= w; // seamless wrap
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [paused, isVisible]);

  if (!media || media.length === 0) return null;

  const theme = React.useContext(ThemeContext);

  const renderCard = (m, i, prefix) => (
    <figure
      key={`${prefix}-${m.key || i}`}
      className="group relative shrink-0 h-[clamp(320px,55vh,700px)] rounded-[20px] overflow-hidden ring-1 ring-white/10 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]"
      style={{ aspectRatio: getMediaAspect(m), backgroundColor: theme.panel }}
    >
      <CaseStudyMedia
        item={m}
        alt={m.alt}
        className="h-full w-full object-contain transition-transform duration-[1.4s] ease-out group-hover:scale-105"
        sizes="(min-width: 768px) 42vw, 82vw"
      />
      <div className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/5" />
    </figure>
  );

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      className="flex overflow-x-auto pb-4 eco-hide-scrollbar"
      style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
    >
      <div ref={firstSetRef} className="flex items-center gap-5 md:gap-7 pr-5 md:pr-7 shrink-0">
        {media.map((m, i) => renderCard(m, i, 'a'))}
      </div>
      <div className="flex items-center gap-5 md:gap-7 pr-5 md:pr-7 shrink-0" aria-hidden="true">
        {media.map((m, i) => renderCard(m, i, 'b'))}
      </div>
      <div className="flex items-center gap-5 md:gap-7 pr-5 md:pr-7 shrink-0" aria-hidden="true">
        {media.map((m, i) => renderCard(m, i, 'c'))}
      </div>
      <div className="flex items-center gap-5 md:gap-7 pr-5 md:pr-7 shrink-0" aria-hidden="true">
        {media.map((m, i) => renderCard(m, i, 'd'))}
      </div>
      <style dangerouslySetInnerHTML={{ __html: '.eco-hide-scrollbar::-webkit-scrollbar{display:none}' }} />
    </div>
  );
};


const AriseVenturesExperience = ({ navigate, project }) => {
  const { SITE_SETTINGS } = React.useContext(GlobalContext) || {};
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);

  const heroImg = project?.bannerVideo || project?.fullStory?.heroVideo || project?.bannerImage || project?.fullStory?.heroImg || project?.imageUrl || '';
  
  // Standardize banner size across all case studies to prevent layout fluctuations
  const heroAspectRatio = 16 / 9;
  
  const cmsMedia = normalizeMediaItems(project?.fullStory?.media || project?.fullStory?.images, project?.client || 'Case study media');

  // Render only when Sanity has a real video source; the enabled toggle is optional for legacy entries.
  const videoHeroData = hasVideoHeroSource(project?.videoHero) ? project.videoHero : null;

  const clientStr = project?.client?.toLowerCase() || '';
  let activeTheme = { ...palettes.default }; // Shallow copy to allow adding flags safely
  if (clientStr.includes('piston')) activeTheme = palettes.piston;
  else if (clientStr.includes('ega')) activeTheme = palettes.ega;
  else if (clientStr.includes('param')) activeTheme = palettes.param;
  else if (clientStr.includes('bellavita')) activeTheme = palettes.bellavita;
  else if (clientStr.includes('chien')) activeTheme = palettes.chien;
  else if (clientStr.includes('earthy')) activeTheme = palettes.earthy;
  else if (clientStr.includes('hero')) activeTheme = palettes.hero;
  else if (clientStr.includes('leverage')) activeTheme = palettes.leverage;
  else if (clientStr.includes('sayre')) activeTheme = palettes.sayre;
  else if (clientStr.includes('veauli')) activeTheme = palettes.veauli;
  else if (clientStr.includes('world')) activeTheme = palettes.world;
  else if (clientStr.includes('best')) activeTheme = palettes.best;
  else if (clientStr.includes('leading business family')) activeTheme = palettes.leading;
  else if (clientStr.includes('arise')) {
    activeTheme.isArise = true;
  }

  return (
    <ThemeContext.Provider value={activeTheme}>
      <div className="w-full min-h-screen font-secondary selection:bg-white/20 selection:text-white" style={{ backgroundColor: activeTheme.bgDeep, color: activeTheme.text }}>
        <ChicAmbientBackground />

      {/* Navigation */}
      <div className="fixed top-0 left-0 w-full z-50 px-6 pt-24 pb-6 md:px-12 md:pt-28 md:pb-8 flex items-center gap-3 pointer-events-none">
        <button onClick={() => navigate('work')} className="pointer-events-auto flex items-center gap-2 text-[17px] md:text-[22px] backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> <span className="hidden md:inline">Back</span>
        </button>
      </div>

      {/* ── 1. CINEMATIC HERO (Boxed) ── */}
      <section className="relative w-full flex flex-col items-center justify-start z-10 pb-20 md:pb-24 pt-44 md:pt-48 px-4 md:px-8">
        
        {/* Floating Box Hero Banner */}
        <div
          className="relative w-full max-w-[95vw] md:max-w-7xl mx-auto rounded-[30px] md:rounded-[50px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5"
          style={{ aspectRatio: heroAspectRatio }}
        >
           {heroImg ? (
             <CreativeHeroReveal
               src={heroImg}
               alt={`${project?.client || 'Case Study'} Banner`}
               aspectRatio={heroAspectRatio}
             />
           ) : (
             <div className="w-full h-full" style={{ backgroundColor: activeTheme.panel }} />
           )}
        </div>

        {/* Text Below the Banner Box */}
        <div className="relative z-20 flex flex-col items-center text-center px-4 mt-12 md:mt-16">
          <ElegantFade delay={0.4} className="mb-6 flex flex-wrap justify-center gap-4">
            {((project?.roles?.length > 0 ? project.roles : null) || (project?.tags?.length > 0 ? project.tags : null) || (project?.sector ? [project.sector] : ['Branding', 'Visual Identity', 'Collateral'])).map((tag, i) => (
              <span key={i} className="px-6 py-2 rounded-full border border-white/10 text-[12px] md:text-[13px] tracking-[0.4em] uppercase font-bold text-white/80 bg-white/5 backdrop-blur-md shadow-lg font-primary">
                {tag}
              </span>
            ))}
          </ElegantFade>

          <ElegantFade delay={0.2}>
            <motion.h1 
              animate={{ backgroundPosition: ['200% center', '-200% center'] }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              className="font-primary t-display font-medium leading-[0.9] text-transparent bg-clip-text tracking-tight drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] pb-[0.15em] -mb-[0.15em]" 
              style={{ 
                backgroundImage: `linear-gradient(90deg, #FFFFFF 0%, #FFFFFF 30%, ${activeTheme.secondary} 45%, ${activeTheme.primary} 50%, ${activeTheme.secondary} 55%, #FFFFFF 70%, #FFFFFF 100%)`,
                backgroundSize: '300% auto',
                paddingRight: clientStr.includes('leading business family') ? '0.12em' : undefined,
              }}
            >
              {project?.client || project?.title || 'Case Study'}
            </motion.h1>
          </ElegantFade>
        </div>
      </section>



      {/* ── 2. DRAMATIC: ABOUT THE BRAND ── */}
      {project?.overview && (
        <DramaticSection
          title={project?.overviewHeading || SITE_SETTINGS?.csAboutTheBrand || "About the Brand."}
          content={project?.overview}
          motionGraphic={<AboutGraphic />}
        />
      )}

      {/* ── 3. DRAMATIC: PROBLEM STATEMENT ── */}
      {project?.challenge && (
        <DramaticSection 
          title={clientStr === 'param innovation' ? "The Problem." : (project?.challengeHeading || SITE_SETTINGS?.csTheProblem || "The Problem.")}
          content={project?.challenge}
          motionGraphic={<ProblemGraphic />}
        />
      )}
      {/* ── 4. DRAMATIC: CREATIVE SOLUTION ── */}
      {(project?.solution || project?.fullStory?.execution) && (
        <DramaticSection 
          title={clientStr === 'param innovation' ? "Creative Solution." : (project?.solutionHeading || SITE_SETTINGS?.csCreativeSolution || "Creative Solution.")}
          content={
            <div className="flex flex-col gap-6">
              {project?.solution && <span>{project.solution}</span>}
              {project?.fullStory?.execution && <span>{project.fullStory.execution}</span>}
            </div>
          }
          motionGraphic={<SolutionGraphic />}
        />
      )}

      {/* ── 5. STATEMENT ── */}
      {(project?.results?.length > 0) && (
        <section className="py-16 px-6 md:px-12 text-center relative z-10">
          <div className="max-w-[1000px] mx-auto">
            <ElegantFade>
              <h2 className="font-primary t-body leading-[1.4] text-white tracking-tight">
                "{project.results[0]}"
              </h2>
            </ElegantFade>
          </div>
        </section>
      )}

      {/* ── 5.4 OPTIONAL HUGE PRE-VIDEO MEDIA (Image / GIF / Video) ── */}
      <PreVideoMedia
        project={project}
        mediaClassName="w-full max-h-[85vh] object-contain rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10"
        sizes="100vw"
      />

      {/* ── 5.5 OPTIONAL VIDEO SECTION ── */}
      {(() => {
        const allVideos = [];
        const heroVideoKeys = new Set([
          toComparableVideoUrl(project?.videoHero?.embedUrl),
          toComparableVideoUrl(project?.videoHero?.uploadedVideoUrl),
          ...(project?.videoHero?.videos || []).flatMap((video) => [
            toComparableVideoUrl(video?.embedUrl || video?.videoUrl),
            toComparableVideoUrl(video?.uploadedVideoUrl || video?.videoFileUrl),
          ]),
        ].filter(Boolean));

        const pushVideo = (video) => {
          const sourceKey = toComparableVideoUrl(video.videoUrl || video.videoFileUrl);
          if (sourceKey && heroVideoKeys.has(sourceKey)) return;
          allVideos.push(video);
        };

        if (project?.videoSection?.videoUrl || project?.videoSection?.videoFileUrl) {
          pushVideo({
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
            pushVideo({
              videoTitle: v.videoTitle,
              videoSubtitle: v.videoSubtitle,
              thumbnailUrl: v.thumbnailUrl,
              videoUrl: getSafeEmbedUrl(v.videoUrl),
              videoFileUrl: v.videoFileUrl,
              orientation: project.videoSection.orientation // Inherit parent orientation
            });
          });
        }

        if (allVideos.length === 0) return null;

        return (
          <CaseStudyVideoHero 
            videoHero={{ enabled: true, backgroundColor: 'transparent', backgroundText: project.client || 'Case Study' }} 
            fallbackName={project.client} 
            allVideos={allVideos} 
            theme={activeTheme}
          />
        );
      })()}

      {/* ── 5.8 MAIN VIDEO HERO ── */}
      <CaseStudyVideoHero videoHero={videoHeroData} fallbackName={project?.client || 'Arise Ventures'} theme={activeTheme} />

      {/* ── 6. GALLERY (ANIMATED PARALLAX MASKS) ── */}
      {cmsMedia.length > 0 && (
        <section className="relative w-full z-10">
          <div className="pb-20 px-6 md:px-12 max-w-[1400px] mx-auto relative">
            <ElegantFade className="mb-12 pb-6 flex items-center justify-between">
              <h2 className="font-primary t-body font-medium text-white tracking-tight">
                {project?.deliverablesHeading || SITE_SETTINGS?.csEcosystemHighlights || "Highlights"}
              </h2>
            </ElegantFade>

            <MediaRibbon3D 
              media={cmsMedia} 
              theme={activeTheme} 
              isArise={true} 
              isEga={clientStr === 'ega wellness'} 
              isSnug={['earthy souls', 'chien de luxe', 'veauli'].some(c => clientStr.includes(c))}
            />
          </div>
        </section>
      )}

      {/* ── 7. FOOTER ── */}

      
<DynamicBgSetter bg={typeof activeTheme !== 'undefined' ? activeTheme.bgDeep : (typeof palette !== 'undefined' ? palette.bgDeep : '#010836')} btnBg={typeof activeTheme !== 'undefined' ? activeTheme.primary : (typeof palette !== 'undefined' ? palette.primary : '#6865fa')} />
<CaseStudyTeamCredits project={project} bgDeep="transparent" brandColor={typeof activeTheme !== "undefined" ? activeTheme.primary : "#6865fa"} />
      <CaseStudyPortfolioReturn navigate={navigate} SITE_SETTINGS={SITE_SETTINGS} project={project} brandColor={typeof activeTheme !== "undefined" ? activeTheme.primary : "#6865fa"} />
      </div>
    </ThemeContext.Provider>
  );
};

export default AriseVenturesExperience;
