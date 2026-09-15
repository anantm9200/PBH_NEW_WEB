import React, { useRef, useState, useEffect, useContext } from 'react';
import CaseStudyTeamCredits from './CaseStudyTeamCredits';
import { motion, useScroll, useTransform, useAnimationFrame, useMotionValue, animate, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GlobalContext } from '../../App';
import CaseStudyMedia, { normalizeMediaItems } from './CaseStudyMedia';
import CaseStudyVideoHero from './CaseStudyVideoHero';
import CaseStudySectorPill from './CaseStudySectorPill';
import { getSafeEmbedUrl } from '../../lib/videoUtils';
import { DEFAULT_STORY_CHAPTERS } from '../../lib/defaultStoryChapters';
import PreVideoMedia from './PreVideoMedia';
import CaseStudyPortfolioReturn from './CaseStudyPortfolioReturn';

// ── Palette ───────────────────────────────────────────────────────────────
const DynamicBgSetter = ({ bg, btnBg }) => { React.useEffect(() => { document.documentElement.style.setProperty('--dynamic-bg', bg); if(btnBg) document.documentElement.style.setProperty('--dynamic-btn-bg', btnBg); return () => { document.documentElement.style.removeProperty('--dynamic-bg'); document.documentElement.style.removeProperty('--dynamic-btn-bg'); } }, [bg, btnBg]); return null; };

const C = {
  soil: '#1E120D',
  soilDeep: '#150B07',
  terra: '#B35D30',
  cream: '#F5E6C8',
  ease: [0.16, 1, 0.3, 1],
};

const cleanText = (value) => (typeof value === 'string' ? value.trim() : '');
const isNavankurProject = (project) => cleanText(project?.client).toLowerCase().includes('navankur');

const NAVANKUR_BRAND_FALLBACK =
  'Navankur is a social enterprise supporting local farmers through a diverse range of agricultural products.';

const normalizeChapterCopy = (chapter) => ({
  label: cleanText(chapter?.chapterLabel),
  t: cleanText(chapter?.title || chapter?.caption),
  l: cleanText(chapter?.description),
});

const getEditableChapters = (chapters, { preserveSlots = false } = {}) => {
  if (!Array.isArray(chapters)) return [];

  const normalizedChapters = chapters.map(normalizeChapterCopy);
  return preserveSlots
    ? normalizedChapters
    : normalizedChapters.filter((chapter) => chapter.label || chapter.t || chapter.l);
};

const BUILT_IN_STORY_CHAPTERS = getEditableChapters(DEFAULT_STORY_CHAPTERS);

const resolveChapterCopy = ({ projectChapters, defaultChapters, image, index }) => {
  const projectChapter = projectChapters.length ? projectChapters[index % projectChapters.length] : {};
  const defaultChapter = defaultChapters.length ? defaultChapters[index % defaultChapters.length] : {};
  const imageChapter = normalizeChapterCopy(image);

  return {
    label: projectChapter.label || defaultChapter.label || imageChapter.label,
    t: projectChapter.t || defaultChapter.t || imageChapter.t,
    l: projectChapter.l || defaultChapter.l || imageChapter.l,
  };
};

// Gradient backdrops cycled across the image chapters
const GRADS = [
  `radial-gradient(120% 90% at 22% 18%, ${C.terra}26 0%, transparent 55%), linear-gradient(180deg, ${C.soil}, ${C.soilDeep})`,
  `radial-gradient(120% 90% at 80% 26%, ${C.terra}20 0%, transparent 55%), linear-gradient(180deg, ${C.soilDeep}, ${C.soil})`,
  `radial-gradient(120% 100% at 50% 88%, ${C.terra}26 0%, transparent 55%), linear-gradient(180deg, ${C.soil}, ${C.soilDeep})`,
];

// Film grain (procedural SVG noise)
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const Sprockets = ({ pos }) => (
  <div className={`absolute inset-x-2 ${pos === 'top' ? 'top-1' : 'bottom-1'} flex justify-between pointer-events-none`}>
    {Array.from({ length: 16 }).map((_, i) => (
      <span key={i} className="rounded-[1px]" style={{ width: 6, height: 4, backgroundColor: `${C.cream}1f` }} />
    ))}
  </div>
);

const RegMarks = () => (
  <>
    {[['top-1 left-1', 'border-t border-l'], ['top-1 right-1', 'border-t border-r'], ['bottom-1 left-1', 'border-b border-l'], ['bottom-1 right-1', 'border-b border-r']].map(([pos, b]) => (
      <span key={pos} className={`absolute ${pos} ${b} w-4 h-4 pointer-events-none`} style={{ borderColor: `${C.terra}cc` }} />
    ))}
  </>
);

// ── Top scroll-progress bar ─────────────────────────────────────────────────
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  return <motion.div className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50" style={{ scaleX: scrollYProgress, background: `linear-gradient(90deg, ${C.terra}, ${C.cream})` }} />;
};

// ── SCENE 1 · COVER (Curtain Reveal) ───────────────────────────────
const Cover = ({ project, navigate, SITE_SETTINGS }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const heroImage = project.bannerVideo || project.fullStory?.heroVideo || project.bannerImage || project.fullStory?.heroImg || project.imageUrl;
  const title = (project.client || 'Back To Roots').toUpperCase();

  const isFermentech = (project?.client || '').toLowerCase().includes('fermentech');
  const isKanti = (project?.client || '').toLowerCase().includes('kanti');
  const isKafe = (project?.client || '').toLowerCase().includes('kafe');
  const useNavankurFormat = isNavankurProject(project);

  let coverBg = C.soil;
  if (isFermentech) coverBg = '#464c42';
  if (isKanti) coverBg = '#3b2c4d';
  if (isKafe) coverBg = '#124354';
  if (useNavankurFormat) coverBg = '#5c4b37';

  return (
    <section ref={ref} className="relative h-screen overflow-hidden" style={{ backgroundColor: coverBg }}>
      
      {/* The Banner Image (revealed underneath) */}
      <motion.div className="absolute inset-0" style={{ y: imgY, scale: imgScale }}>
        {heroImage && (
          <CaseStudyMedia
            src={heroImage}
            alt={`${project.client || 'Case study'} hero`}
            className="w-full h-full object-contain md:object-cover"
            priority
            sizes="100vw"
          />
        )}
        {/* We keep a subtle gradient so it blends into the rest of the site */}
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${coverBg}cc 0%, ${coverBg}22 40%, ${C.soilDeep} 100%)` }} />
      </motion.div>
      <div className="pointer-events-none absolute left-1/2 bottom-12 md:bottom-16 z-30 -translate-x-1/2 px-4 flex flex-col items-center gap-3">
        <CaseStudySectorPill
          sector={(project?.sector && project.sector.trim().toLowerCase() !== 'other' ? project.sector.trim() : null) || (project?.customSector && project.customSector.trim().toLowerCase() !== 'other' ? project.customSector.trim() : null) || (project?.tags?.length > 0 ? project.tags[0] : null) || (project?.roles?.length > 0 ? project.roles[0] : null)}
          className="border bg-[#6f6a62]/55 text-[#fff6e5] shadow-[0_16px_42px_rgba(0,0,0,0.24)] backdrop-blur-md"
          style={{ borderColor: `${C.cream}24` }}
        />
        {project?.roles?.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {project.roles.map((role, i) => (
              <span key={i} className="px-3 py-1 rounded-full border text-[10px] md:text-[11px] tracking-widest uppercase font-primary backdrop-blur-md" style={{ borderColor: `${C.cream}24`, backgroundColor: '#6f6a6255', color: '#fff6e5' }}>
                {role}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* The Opening Brown Interface Curtain */}
      <motion.div 
        className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none"
        style={{ backgroundColor: coverBg }}
        initial={{ y: '0%' }}
        animate={{ y: '-100%' }}
        transition={{ duration: 1.4, delay: 2.2, ease: [0.76, 0, 0.24, 1] }}
      >

        <h1 className="leading-[0.95] text-center font-primary w-full px-4">
          {title.split(' ').map((word, wi, arr) => (
            <React.Fragment key={wi}>
              <span className="inline-block overflow-hidden align-bottom">
                <motion.span className="inline-block align-bottom" style={{
                  fontSize: 'clamp(1.5rem, 5.5vw, 7rem)', letterSpacing: '0.02em',
                  background: `linear-gradient(120deg, ${C.cream}, ${C.terra})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}
                  initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1.2, delay: 0.1 + wi * 0.12, ease: C.ease }}>
                  {word}
                </motion.span>
              </span>
              {wi < arr.length - 1 && <span className="inline-block w-[3vw]">&nbsp;</span>}
            </React.Fragment>
          ))}
        </h1>
      </motion.div>

    </section>
  );
};

// ── SCENE 2 · NARRATIVE (words chunked together) ────────────────────────────
const Narrative = ({ project }) => {
  const isFermentech = (project?.client || '').toLowerCase().includes('fermentech');
  const isKanti = (project?.client || '').toLowerCase().includes('kanti');
  const isKafe = (project?.client || '').toLowerCase().includes('kafe');
  const useNavankurFormat = isNavankurProject(project);
  const hasCmsOverview = Boolean(cleanText(project.overview));
  const overview = cleanText(project.overview) || (useNavankurFormat ? NAVANKUR_BRAND_FALLBACK : '');
  const challenge = cleanText(project.challenge);
  const rawSolutionCopy = cleanText(project.solution);
  const navankurAnswerStart = rawSolutionCopy.match(/\bOur approach\b[\s\S]*/i);
  const solutionCopy =
    useNavankurFormat && !hasCmsOverview && navankurAnswerStart
      ? navankurAnswerStart[0].trim()
      : rawSolutionCopy;

  const about = overview && {
    k: useNavankurFormat ? 'The Brand' : project.overviewHeading || 'The Brand',
    v: overview,
  };
  const problem = challenge && {
    k: useNavankurFormat ? 'The Question' : project.challengeHeading || 'The Question',
    v: challenge,
  };
  const solution = solutionCopy && {
    k: useNavankurFormat ? 'The Answer' : project.solutionHeading || 'The Answer',
    v: solutionCopy,
  };

  const topBeats = [about, problem].filter(Boolean);

  // For Fermentech, use a cohesive dark olive shade that doesn't exactly merge with the top banner.
  // Otherwise, use the standard gradient.
  // For Fermentech, Kanti, Kafe 57, and Navankur, use cohesive shades that blend seamlessly with the dark UI.
  let targetColor = C.soil;
  if (isFermentech) targetColor = '#464c42';
  if (isKanti) targetColor = '#3b2c4d';
  if (isKafe) targetColor = '#124354';
  if (useNavankurFormat) targetColor = '#5c4b37';

  const bgStyle = { background: `linear-gradient(180deg, ${C.soilDeep}, ${targetColor})` };

  return (
    <section className="relative py-28 md:py-40 px-[7%] -mt-1" style={bgStyle}>
      <div className="max-w-6xl mx-auto relative z-10 flex flex-col items-center">
        
        {/* Parallel About & Problem */}
        {topBeats.length > 0 && (
          <div className={`grid ${topBeats.length === 2 ? 'md:grid-cols-2' : 'grid-cols-1'} gap-x-16 gap-y-14 md:gap-y-20 w-full mb-16 md:mb-24`}>
            {topBeats.map((b, i) => (
              <motion.div key={b.k}
                initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '400px' }}
                transition={{ duration: 1, delay: i * 0.08, ease: C.ease }}>
                <div className="flex items-center gap-3 mb-5">
                  <span className="font-primary text-[17px] md:text-[22px]" style={{ color: C.terra }}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="h-px w-10" style={{ backgroundColor: `${C.terra}88` }} />
                  <h3 className="t-body font-primary tracking-tight" style={{ color: C.terra }}>{b.k}</h3>
                </div>
                <p className="t-body whitespace-pre-line" style={{ color: `${C.cream}d9` }}>
                  {b.v}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Centered Solution in Box */}
        {solution && (
          <motion.div 
            initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '400px' }}
            transition={{ duration: 1, delay: 0.2, ease: C.ease }}
            className="w-full max-w-4xl border p-10 md:p-14 relative overflow-hidden shadow-2xl" 
            style={{ borderColor: `${C.terra}30`, backgroundColor: `${C.soilDeep}99` }}
          >
            {/* Box Accent Glow */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(100% 100% at 50% 0%, ${C.terra}10 0%, transparent 100%)` }} />
            
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-3 mb-8">
                <span className="font-primary text-[17px] md:text-[22px]" style={{ color: C.terra }}>{String(topBeats.length + 1).padStart(2, '0')}</span>
                <span className="h-px w-10" style={{ backgroundColor: `${C.terra}88` }} />
                <h3 className="t-body font-primary tracking-tight" style={{ color: C.terra }}>{solution.k}</h3>
              </div>
              <p className="t-body whitespace-pre-line text-center" style={{ color: `${C.cream}d9` }}>
                {solution.v}
              </p>
            </div>
          </motion.div>
        )}

        {project.fullStory?.execution && (
          <motion.blockquote className="mt-24 md:mt-32 text-center"
            initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '400px' }} transition={{ duration: 1.1, ease: C.ease }}>
            <span className="block font-primary mb-4 t-body" style={{ color: C.terra, lineHeight: 1 }}>“</span>
            <p className="font-light leading-snug mx-auto max-w-3xl t-body" style={{ color: C.cream }}>
              {project.fullStory.execution}
            </p>
            <div className="w-16 h-px mx-auto mt-10" style={{ backgroundColor: C.terra }} />
          </motion.blockquote>
        )}
      </div>
    </section>
  );
};

// ── SCENE 3 · STORYTELLING CAROUSEL ──────────────────────────────────────────
const StoryChapterCarousel = ({ images, project, SITE_SETTINGS }) => {
  const isFermentech = (project?.client || '').toLowerCase().includes('fermentech');
  const isKanti = (project?.client || '').toLowerCase().includes('kanti');
  const isKafe = (project?.client || '').toLowerCase().includes('kafe');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const isManuallyAnimating = useRef(false);
  const firstSetRef = useRef(null);
  const x = useMotionValue(0);
  const projectChapters = getEditableChapters(project?.fullStory?.storyChapters, { preserveSlots: true });
  const editableDefaultChapters = getEditableChapters(SITE_SETTINGS?.defaultStoryChapters);
  const defaultChapters = editableDefaultChapters.length ? editableDefaultChapters : BUILT_IN_STORY_CHAPTERS;

  const hasImages = images && images.length > 0;

  // PERF: pause RAF when carousel is off-screen
  const isVisible = useRef(false);
  const sectionRef = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { rootMargin: '100px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  // To prevent the "lag" or "jumping" bug when wrapping, we must ensure a single set
  // is physically wider than the user's screen. If they only upload 1-3 images, we duplicate
  // them in the base array until it has enough items to span a large desktop.
  let baseImages = [];
  if (hasImages) {
    baseImages = [...images];
    while (baseImages.length < 6) {
      baseImages = [...baseImages, ...images];
    }
  }

  useAnimationFrame((time, delta) => {
    if (!hasImages) return;
    if (isPaused || isManuallyAnimating.current) return;
    // PERF: skip when off-screen
    if (!isVisible.current) return;

    // Adjust speed here (higher = faster)
    const speedMultiplier = window.innerWidth < 768 ? 1.05 : 0.7;
    let moveBy = speedMultiplier * (delta / 16);
    let currentX = x.get() - moveBy;

    const wrapWidth = firstSetRef.current?.offsetWidth || 0;

    // When we've scrolled exactly one set width to the left, seamlessly reset
    if (wrapWidth > 0 && Math.abs(currentX) >= wrapWidth) {
      currentX += wrapWidth;
    }

    x.set(currentX);
  });

  const handleManualShift = (direction) => {
    const wrapWidth = firstSetRef.current?.offsetWidth || 0;
    if (wrapWidth === 0) return;
    
    isManuallyAnimating.current = true;
    
    const shiftAmount = window.innerWidth < 768 ? window.innerWidth * 0.85 : 420;
    let currentX = x.get();
    
    if (direction === 'left') {
      currentX += shiftAmount;
    } else {
      currentX -= shiftAmount;
    }
    
    animate(x, currentX, { 
      type: 'spring', stiffness: 200, damping: 25,
      onComplete: () => {
        isManuallyAnimating.current = false;
      }
    });
  };

  if (!hasImages) return null;

  const renderCard = (img, index, prefix) => {
    const originalIndex = index % images.length;
    const ch = resolveChapterCopy({
      projectChapters,
      defaultChapters,
      image: img,
      index: originalIndex,
    });
    const hasChapterText = Boolean(ch.label || ch.t || ch.l);

    return (
      <motion.div 
        key={`${prefix}-${img.key}-${index}`} 
        className="relative shrink-0 flex flex-col items-center"
        style={{ width: 'min(85vw, 420px)' }}
        initial={{ opacity: 0, rotateY: 45, x: 100 }}
        whileInView={{ opacity: 1, rotateY: 0, x: 0 }}
        viewport={{ once: true, margin: "400px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Adaptive Image Container */}
        <div 
          className="w-full relative p-3 bg-[#0E0805] shadow-2xl overflow-hidden z-10 hover:scale-[1.02] transition-transform duration-500 cursor-pointer" 
          style={{ boxShadow: '0 40px 80px rgba(0,0,0,0.8)', transformStyle: 'preserve-3d' }}
          onClick={() => setSelectedImage(img)}
        >
          <Sprockets pos="top" />
          <Sprockets pos="bottom" />
          <div className="w-full overflow-hidden bg-white/5 flex items-center justify-center relative border border-white/5 p-2 pointer-events-none">
            {img ? (
              <CaseStudyMedia
                item={img}
                alt={ch?.t || 'Case study image'}
                className="w-full h-auto object-contain shadow-inner"
                sizes="(min-width: 768px) 420px, 85vw"
              />
            ) : (
              <div className="w-full aspect-[3/4] flex items-center justify-center">
                <span className="t-body text-white/30 uppercase tracking-widest">Media Unavailable</span>
              </div>
            )}
          </div>
          <RegMarks />
        </div>

        {/* Chapter Text */}
        {hasChapterText && (
          <div className="mt-8 text-center max-w-[80%] pointer-events-none">
            {ch.label && (
              <p className="t-body uppercase tracking-[0.2em] mb-2" style={{ color: `${C.cream}80` }}>
                {ch.label}
              </p>
            )}
            {ch.t && (
              <h4 className="t-body font-primary mb-3" style={{ color: C.cream }}>
                {ch.t}
              </h4>
            )}
            {ch.l && (
              <p className="t-body" style={{ color: `${C.cream}AA` }}>
                {ch.l}
              </p>
            )}
          </div>
        )}
      </motion.div>
    );
  };

  const isNavankur = isNavankurProject(project);

  let targetColor = null;
  if (isFermentech) targetColor = '#464c42';
  if (isKanti) targetColor = '#3b2c4d';
  if (isKafe) targetColor = '#124354';
  if (isNavankur) targetColor = '#5c4b37';

  // Keep it fully solid targetColor so there is no breakage of the shade
  const carouselBg = targetColor || C.soilDeep;

  return (
    <section ref={sectionRef} className="relative py-24 md:py-32 overflow-hidden" style={{ background: carouselBg }}>
      <div className="hidden md:block absolute inset-0 pointer-events-none mix-blend-overlay" style={{ backgroundImage: GRAIN, backgroundSize: '120px', opacity: 0.1 }} />
      
      <div className="text-center mb-16 px-[6%] relative z-10">
        <h3 className="font-primary t-display" style={{ color: C.terra }}>{project?.carouselTitle || 'The Unfolding Story'}</h3>
        <p className="t-body uppercase tracking-[0.3em] mt-4" style={{ color: `${C.cream}66` }}>{project?.carouselSubtext || 'Scroll or drag to explore'}</p>
      </div>

      <div 
        className="w-full overflow-hidden pb-4 pt-8 cursor-grab active:cursor-grabbing relative group"
      >


        <motion.div 
          className="flex w-max"
          style={{ x }}
          drag="x"
          dragConstraints={{ left: -100000, right: 100000 }} // Very large constraints to prevent drag snap-back
          onDrag={(e, info) => {
            // Support dragging manually and wrapping on the fly!
            let currentX = x.get();
            const wrapWidth = firstSetRef.current?.offsetWidth || 0;
            if (wrapWidth > 0) {
              if (currentX <= -wrapWidth) currentX += wrapWidth;
              else if (currentX > 0) currentX -= wrapWidth;
              x.set(currentX);
            }
          }}
        >
          <div ref={firstSetRef} className="flex gap-16 md:gap-24 items-center pl-[5vw] pr-16 md:pr-24 shrink-0">
            {baseImages.map((img, i) => renderCard(img, i, 'a'))}
          </div>
          <div className="flex gap-16 md:gap-24 items-center pr-16 md:pr-24 shrink-0" aria-hidden="true">
            {baseImages.map((img, i) => renderCard(img, i, 'b'))}
          </div>
        </motion.div>
      </div>

      {/* Navigation Buttons */}
      <div className="pb-8 flex justify-center items-center gap-6 z-[60] w-full mt-4">
        <button 
          onClick={(e) => { e.stopPropagation(); handleManualShift('left'); }}
          className="p-3 rounded-full bg-[#1E120D]/60 hover:bg-[#1E120D]/80 backdrop-blur-md border border-[#F5E6C8]/20 text-[#F5E6C8]/70 hover:text-[#F5E6C8] transition-all shadow-lg pointer-events-auto"
          aria-label="Previous image"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); handleManualShift('right'); }}
          className="p-3 rounded-full bg-[#1E120D]/60 hover:bg-[#1E120D]/80 backdrop-blur-md border border-[#F5E6C8]/20 text-[#F5E6C8]/70 hover:text-[#F5E6C8] transition-all shadow-lg pointer-events-auto"
          aria-label="Next image"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Lightbox Overlay */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/90 p-4 md:p-12 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedImage(null); }}
              className="absolute top-6 right-6 md:top-10 md:right-10 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-[100000]"
            >
              <X className="w-6 h-6" />
            </button>
            
            <motion.div 
              initial={{ scale: 1, opacity: 1 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="relative max-w-7xl max-h-[90vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <CaseStudyMedia
                item={selectedImage}
                alt="Enlarged case study media"
                className="max-w-full max-h-[90vh] object-contain shadow-2xl rounded-[12px]"
                sizes="100vw"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

// ── ROOT ────────────────────────────────────────────────────────────────────
const BackToRootsExperience = ({ navigate, project }) => {
  const { SITE_SETTINGS } = useContext(GlobalContext) || {};
  const images = normalizeMediaItems(project.fullStory?.media || project.fullStory?.images, project.client || 'Case study media');

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);

  const isFermentech = (project?.client || '').toLowerCase().includes('fermentech');
  const isKanti = (project?.client || '').toLowerCase().includes('kanti');
  const isKafe = (project?.client || '').toLowerCase().includes('kafe');
  const useNavankurFormat = isNavankurProject(project);

  let targetColor = null;
  if (isFermentech) targetColor = '#464c42';
  if (isKanti) targetColor = '#3b2c4d';
  if (isKafe) targetColor = '#124354';
  if (useNavankurFormat) targetColor = '#5c4b37';

  return (
    <div className="w-full font-secondary relative" style={{ backgroundColor: targetColor || C.soilDeep, color: C.cream }}>
      <ScrollProgress />
      
      {/* Global Top Navigation */}
      <motion.div className="fixed top-0 left-0 w-full z-[100] flex flex-wrap items-center gap-3 px-6 pt-24 pb-6 md:px-12 md:pt-28 md:pb-8 pointer-events-none"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 3.2 }}>
        <button onClick={() => navigate('work')} className="pointer-events-auto flex items-center gap-2 text-[17px] md:text-[22px] backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> <span className="hidden md:inline">Back</span>
        </button>
      </motion.div>
      <Cover project={project} navigate={navigate} SITE_SETTINGS={SITE_SETTINGS} />
      <Narrative project={project} />
      <StoryChapterCarousel images={images} project={project} SITE_SETTINGS={SITE_SETTINGS} />

      {/* ── OPTIONAL HUGE PRE-VIDEO MEDIA (Image / GIF / Video) ── */}
      <PreVideoMedia project={project} />

      {/* ── OPTIONAL VIDEO SECTION ── */}
      {(() => {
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
              orientation: project.videoSection.orientation // Inherit parent orientation if not set
            });
          });
        }

        if (allVideos.length === 0) return null;

        const currentTheme = {
          primary: C.terra,
          panel: targetColor || C.soilDeep,
          bgDeep: targetColor || C.soilDeep,
          secondary: C.cream,
          ambientGlow: C.terra
        };

        return (
          <CaseStudyVideoHero 
            videoHero={{ enabled: true, backgroundColor: targetColor || C.soilDeep || '#010836', backgroundText: project.client || 'Case Study' }}
            fallbackName={project.client} 
            allVideos={allVideos} 
            theme={currentTheme}
          />
        );
      })()}

      {/* ── FOOTER ── */}

<DynamicBgSetter bg={targetColor || C.soilDeep} btnBg={C.terra} />
<CaseStudyTeamCredits project={project} bgDeep="transparent" brandColor={C.terra} />
      <CaseStudyPortfolioReturn navigate={navigate} SITE_SETTINGS={SITE_SETTINGS} project={project} brandColor={C.terra} />
    </div>
  );
};

export default BackToRootsExperience;
