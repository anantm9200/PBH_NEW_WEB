import { useRef, useEffect, useMemo, memo } from 'react';
import { motion, useMotionValue, useAnimationFrame, useReducedMotion } from 'framer-motion';

/**
 * PremiumLogoMarquee — cinematic, seamless client-logo showcase.
 *
 * Assets: ONLY the files in /public/pbh-logos (copied verbatim from "PBH LOGOS").
 *
 * • Sits on the existing dark page background (no white strip).
 * • Logos are OPTICALLY normalized: each `h` (px) is tuned per asset so the
 *   *visible* mark lands ~52–64px regardless of the transparent padding baked
 *   into the source file (height also reserves correct horizontal space, so
 *   nothing overlaps). Equal CSS sizes ≠ equal perceived size — hence per-logo h.
 * • Default = uniform white monochrome @ 0.7 (elegant on dark). Hover restores
 *   full brand colour + lift + scale + soft radial glow.
 * • Motion = Framer Motion frame loop (no CSS marquee hacks): infinite, seamless,
 *   extremely slow, eases to ~70% on hover (never pauses).
 */

const EASE = [0.16, 1, 0.3, 1];

// Uniform sizing — every logo rendered at the same height (object-contain).
const LOGOS = [
  { src: '/clients/logos/hero_lectro/hero_lectro_transparent.png', name: 'Hero Lectro' },
  { src: '/pbh-logos/arise-ventures.png',     name: 'Arise Ventures' },
  { src: '/pbh-logos/firefox.png',            name: 'Firefox' },
  { src: '/pbh-logos/leverage-edu.png',       name: 'Leverage Edu' },
  { src: '/pbh-logos/ebt.png',                name: 'EcoBiotraps' },
  { src: '/pbh-logos/nse.png',                name: 'NSE' },
  { src: '/pbh-logos/earthy-souls.png',       name: 'Earthy Souls' },
  { src: '/pbh-logos/navankur.png',           name: 'Navankur' },
  { src: '/pbh-logos/snow-leopard-trust.png', name: 'Snow Leopard Trust' },
  { src: '/pbh-logos/back-to-roots.png',      name: 'Back To Roots' },
  { src: '/pbh-logos/orf.png',                name: 'ORF' },
  { src: '/pbh-logos/param.png',              name: 'Param Science Centre' },
  { src: '/pbh-logos/veauli.png',             name: 'Veauli Techniks' },
  { src: '/pbh-logos/igf.png',                name: 'India Global Forum' },
  { src: '/pbh-logos/sayre.png',              name: 'Sayre Therapeutics' },
  { src: '/pbh-logos/kanti-sweets.png',       name: 'Kanti Sweets' },
  { src: '/pbh-logos/artboard6.png',          name: 'Bella Vita' },
  { src: '/pbh-logos/novus.png',              name: 'IIT Delhi' },
];

const LOGO_CASE_STUDY_ALIASES = {
  'Hero Lectro': ['hero lectro'],
  'Arise Ventures': ['arise ventures'],
  Firefox: ['firefox', 'firefox bikes', 'firefox bicycles'],
  'Leverage Edu': ['leverage edu'],
  EcoBiotraps: ['ecobiotraps', 'eco biotraps', 'ebt'],
  NSE: ['nse', 'national stock exchange'],
  'Earthy Souls': ['earthy souls'],
  Navankur: ['navankur'],
  'Snow Leopard Trust': ['snow leopard trust', 'snow leopard'],
  'Back To Roots': ['back to roots'],
  ORF: ['orf', 'observer research found', 'observer research foundation', 'observer research'],
  'Param Science Centre': ['param science centre', 'param innovation', 'param'],
  'Veauli Techniks': ['veauli techniks', 'veauli'],
  'India Global Forum': ['india global forum', 'igf'],
  'Sayre Therapeutics': ['sayre therapeutics', 'sayre'],
  'Kanti Sweets': ['kanti sweets'],
  'Bella Vita': ['bella vita'],
  'IIT Delhi': ['iit delhi'],
};

const BASE_SPEED = 140;   // px / second — faster cinematic pace
const SLOW_FACTOR = 0.4; // Slower on hover for readability

const normalizeMatchText = (value) => (
  (value || '')
    .toString()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
);

const compactMatchText = (value) => normalizeMatchText(value).replace(/\s+/g, '');

const matchAlias = (caseStudy, alias) => {
  const needle = normalizeMatchText(alias);
  const compactNeedle = compactMatchText(alias);
  if (!needle) return false;

  const haystacks = [
    normalizeMatchText(caseStudy?.client),
    normalizeMatchText(caseStudy?.title),
    normalizeMatchText(caseStudy?.id),
  ].filter(Boolean);

  return haystacks.some((haystack) => {
    const compactHaystack = haystack.replace(/\s+/g, '');
    return (
      haystack === needle ||
      haystack.includes(needle) ||
      compactHaystack === compactNeedle ||
      compactHaystack.includes(compactNeedle)
    );
  });
};

const findCaseStudyForLogo = (logo, caseStudies = []) => {
  const aliases = LOGO_CASE_STUDY_ALIASES[logo.name] || [logo.name];
  return aliases.reduce((match, alias) => match || caseStudies.find((caseStudy) => matchAlias(caseStudy, alias)), null);
};

const COE_ARTWORK = 'https://static.wixstatic.com/media/548938_abecd472737e44be99bd03580e318e05~mv2.png';
const isCentreOfExcellence = logo => /cent(?:re|er)\s+(?:of\s+)?excellence|regulatory\s+affairs|\b(?:coe|ceraps|coeraps|cerap|coerap)\b/i.test(normalizeMatchText(logo.name) + ' ' + normalizeMatchText(logo.caseStudy?.title) + ' ' + normalizeMatchText(logo.caseStudy?.id)) || logo.src === COE_ARTWORK;

const Logo = memo(({ logo, i, reduce, navigate, isClone = false }) => {
  const canNavigate = Boolean(navigate && logo.caseStudy?.id);

  const openCaseStudy = () => {
    if (canNavigate) navigate(`work/${logo.caseStudy.id}`);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openCaseStudy();
    }
  };

  const getSizeClass = (name) => {
    if (logo.src === COE_ARTWORK) return 'h-[48px] md:h-[64px] max-w-[240px] md:max-w-[320px]';
    if (/centre of excellence|center of excellence|regulatory affairs|\bcoeraps\b|\bceraps\b|\bcoe\b/i.test(String(name ?? '') + ' ' + String(logo.src ?? ''))) return logo.fromCMS ? 'h-[33.6px] md:h-[48px]' : 'h-[15.6px] md:h-[20.4px]';
    if (/everest|^partner logo 20$/i.test(String(name ?? ''))) return 'h-[40.32px] md:h-[57.6px]';
    if (logo.fromCMS && /sayre|kanti sweets|bella\s*vita|iit delhi|indian institute of technology delhi/i.test(String(name ?? ''))) return 'h-[161.28px] md:h-[230.4px]';
    if (/vatiview|everest|^partner logo (19|20)$/i.test(String(name ?? ''))) return 'h-[33.6px] md:h-[48px]';
    if (/^(arise ventures|nse|national stock exchange)$/i.test(String(name ?? '').trim())) return logo.fromCMS ? 'h-[56px] md:h-[80px]' : (/^arise/i.test(name) ? 'h-[26px] md:h-[34px]' : 'h-[20px] md:h-[28px]');
    if (/^orf$|observer research|nzii|net zero india|centre of excellence|center of excellence|regulatory affairs/i.test(String(name ?? ''))) return logo.fromCMS ? 'h-[67.2px] md:h-[96px]' : 'h-[31.2px] md:h-[40.8px]';
    if (logo.fromCMS && /param|veauli|india global forum|sayre|kanti sweets|bella\s*vita|iit delhi|indian institute of technology delhi|hero lectro/i.test(String(name ?? ''))) return 'h-[134.4px] md:h-[192px]';
    if (logo.fromCMS) return 'h-[112px] md:h-[160px]'; // Standardized size for CMS images
    
    const customSizes = {
      // BUMPED UP further per request
      'Sayre Therapeutics': 'h-[230.4px] md:h-[322.56px]',
      'IIT Delhi': 'h-[276.48px] md:h-[368.64px]',
      'Navankur': 'h-[128px] md:h-[176px]',
      
      'Kanti Sweets': 'h-[207.36px] md:h-[299.52px]',
      'Hero Lectro': 'h-[172.8px] md:h-[249.6px]',
      
      'Param Science Centre': 'h-[163.2px] md:h-[230.4px]',
      'Back To Roots': 'h-[136px] md:h-[192px]',
      'Bella Vita': 'h-[195.84px] md:h-[276.48px]',

      'Firefox': 'h-[116px] md:h-[160px]',
      'Leverage Edu': 'h-[116px] md:h-[160px]',
      'Veauli Techniks': 'h-[139.2px] md:h-[192px]',

      'Snow Leopard Trust': 'h-[104px] md:h-[144px]',
      'Earthy Souls': 'h-[104px] md:h-[144px]',
      'India Global Forum': 'h-[124.8px] md:h-[172.8px]',

      // REDUCED per request
      'EcoBiotraps': 'h-[80px] md:h-[104px]',

      'Arise Ventures': 'h-[52px] md:h-[68px]',
      'ORF': 'h-[52px] md:h-[68px]',
      'NSE': 'h-[40px] md:h-[56px]',
    };

    return (customSizes[name] || 'h-[60px] md:h-[80px]');
  };

  const getFilterClass = (name) => {
    if (logo.fromCMS) {
      if (logo.invert) return 'pbh-logo-vector-black-cutout';
      return 'pbh-logo';
    }

    if (name === 'Firefox') {
      return 'pbh-logo-vector-black-cutout';
    }
    if (['NSE', 'Arise Ventures'].includes(name)) {
      return 'pbh-logo-grayscale';
    }
    if (['Param Science Centre'].includes(name)) {
      return 'pbh-logo-vector-white-cutout';
    }
    return 'pbh-logo';
  };

  return (
    <motion.div
      className={`pbh-slot group relative shrink-0 flex items-center justify-center h-full ${canNavigate ? 'cursor-pointer' : ''}`}
      animate={reduce ? undefined : { y: [0, i % 2 ? -3.5 : 3.5, 0] }}
      transition={{ duration: 5.5 + (i % 5) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: (i % 6) * 0.4 }}
      role={canNavigate ? 'link' : undefined}
      tabIndex={canNavigate && !isClone ? 0 : undefined}
      aria-label={canNavigate ? `View ${logo.caseStudy?.client || logo.name} case study` : undefined}
      onClick={canNavigate ? openCaseStudy : undefined}
      onKeyDown={canNavigate && !isClone ? handleKeyDown : undefined}
    >
      <div className="pbh-hover relative flex items-center justify-center h-full w-full">
        <span className="pbh-glow" aria-hidden="true" />
        <img
          src={logo.src}
          alt={logo.name}
          loading="lazy"
          decoding="async"
          draggable="false"
          className={`relative z-10 w-auto max-w-none select-none ${logo.centerCrop ? (/centre of excellence|center of excellence|regulatory affairs|\bcoeraps\b|\bceraps\b|\bcoe\b/i.test(String(logo.name ?? '') + ' ' + String(logo.src ?? '')) ? 'object-contain w-[72px] h-[72px]' : /everest|^partner logo 20$/i.test(String(logo.name ?? '')) ? 'object-contain w-[103.68px] h-[103.68px]' : /sayre|kanti sweets|bella\s*vita|iit delhi|indian institute of technology delhi/i.test(String(logo.name ?? '')) ? 'object-cover w-[172.8px] h-[172.8px] rounded-full' : /vatiview|everest|^partner logo (19|20)$/i.test(String(logo.name ?? '')) ? 'object-contain w-[86.4px] h-[86.4px]' : 'object-cover w-[144px] h-[144px] rounded-full') : 'object-contain'} ${logo.centerCrop ? '' : getSizeClass(logo.name)} pbh-logo`}
        />
      </div>
    </motion.div>
  );
});

const PremiumLogoMarquee = ({ navigate, caseStudies = [], clientLogos = [] }) => {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const setWidth = useRef(0);
  const firstSet = useRef(null);
  // PERF: track whether the marquee is in the viewport so we can pause the
  // useAnimationFrame loop when it is scrolled out of view.
  const isVisible = useRef(false);
  const sectionRef = useRef(null);

  const logos = useMemo(() => {
    const activeLogos = clientLogos && clientLogos.length > 0
      ? clientLogos.map(cl => ({ ...cl, fromCMS: true }))
      : LOGOS;
    const replaced = activeLogos.map(logo => { const caseStudy = findCaseStudyForLogo(logo, caseStudies); return isCentreOfExcellence({...logo, caseStudy}) ? {...logo, name:'Centre of Excellence', src:COE_ARTWORK, centerCrop:false} : logo; });
    if (!replaced.some(logo => logo.src === COE_ARTWORK)) replaced.push({name:'Centre of Excellence',src:COE_ARTWORK,fromCMS:true,centerCrop:false});
    return [...replaced, {src:'https://static.wixstatic.com/media/548938_eed0cce7be9344d78e8ce19f977a11de~mv2.png',name:'Partner logo 19',fromCMS:true}, {src:'https://static.wixstatic.com/media/548938_a6d5c591bc2a458b8d34efc4b3c246ac~mv2.png',name:'Partner logo 20',fromCMS:true}].filter((logo, index, all) => {
      const key = item => {
        const name = normalizeMatchText(item.name);
        if (/vatiview|partner logo 19/.test(name)) return 'innovatiview';
        if (/everest|partner logo 20/.test(name)) return 'everest';
        for (const [canonical, aliases] of Object.entries(LOGO_CASE_STUDY_ALIASES)) {
          if (aliases.includes(name)) return normalizeMatchText(canonical);
        }
        return name || String(item.src || '').split('?')[0];
      };
      return all.findIndex(item => key(item) === key(logo) || (logo.src && String(item.src || '').split('?')[0] === String(logo.src).split('?')[0])) === index;
    }).map((logo) => ({
      ...logo,
      caseStudy: findCaseStudyForLogo(logo, caseStudies),
    }));
  }, [clientLogos, caseStudies]);

  const speedTarget = useRef(1);
  const speedCurrent = useRef(1);

  useEffect(() => {
    const measure = () => { if (firstSet.current) setWidth.current = firstSet.current.offsetWidth; };
    measure();
    const ro = new ResizeObserver(measure);
    if (firstSet.current) ro.observe(firstSet.current);
    window.addEventListener('resize', measure);

    // PERF: IntersectionObserver — pause RAF when not visible
    const io = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { rootMargin: '200px' } // Start slightly before it enters viewport
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    // PERF: skip RAF work when off-screen
    if (!isVisible.current) return;
    const w = setWidth.current;
    if (!w) return;
    speedCurrent.current += (speedTarget.current - speedCurrent.current) * Math.min(1, delta / 260);
    let next = x.get() - (BASE_SPEED * speedCurrent.current * delta) / 1000;
    if (next <= -w) next += w;      // seamless wrap
    else if (next > 0) next -= w;
    x.set(next);
  });

  return (
    <motion.section
      ref={sectionRef}
      className="relative w-full overflow-hidden py-20 md:py-28"
      initial={{ opacity: 0, y: 40, filter: 'blur(16px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <svg className="hidden absolute w-0 h-0" aria-hidden="true">
        <filter id="pbh-smart-white-cutout">
          <feColorMatrix type="matrix" values="
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0 0 0 1 0
          " />
          <feComponentTransfer>
            <feFuncR type="linear" slope="20" intercept="-19" />
            <feFuncG type="linear" slope="20" intercept="-19" />
            <feFuncB type="linear" slope="20" intercept="-19" />
          </feComponentTransfer>
        </filter>
        <filter id="pbh-smart-black-cutout">
          <feColorMatrix type="matrix" values="
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0 0 0 1 0
          " />
          <feComponentTransfer>
            <feFuncR type="linear" slope="-10" intercept="1.5" />
            <feFuncG type="linear" slope="-10" intercept="1.5" />
            <feFuncB type="linear" slope="-10" intercept="1.5" />
          </feComponentTransfer>
        </filter>
      </svg>

      {/* Heading */}
      <motion.div
        className="text-center mb-12 md:mb-16 px-6"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
      >
        <h2 className="t-display text-white/90 mb-4">
          Our Partners
        </h2>
      </motion.div>

      {/* Marquee — contained light panel so the logos read clearly */}
      <div className="w-full border-y border-black/10">
        <div
          className="relative w-full h-[160px] md:h-[190px] overflow-hidden"
          style={{ backgroundColor: '#d4cefc' }}
          onMouseEnter={() => { speedTarget.current = SLOW_FACTOR; }}
          onMouseLeave={() => { speedTarget.current = 1; }}
        >
          {/* Edge fades into the panel */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 md:w-40" style={{ background: 'linear-gradient(to right, #d4cefc, rgba(212,206,252,0))' }} />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 md:w-40" style={{ background: 'linear-gradient(to left, #d4cefc, rgba(212,206,252,0))' }} />

          {/* Track — two identical sets translated by a single motion value */}
          <motion.div className="absolute top-0 left-0 h-full flex w-max items-center will-change-transform gap-16 md:gap-28" style={{ x }}>
            <div ref={firstSet} className="flex items-center gap-16 md:gap-28 shrink-0 pl-16 md:pl-28">
              {logos.map((logo, i) => <Logo key={`a-${i}`} logo={logo} i={i} reduce={reduce} navigate={navigate} />)}
            </div>
            <div className="flex items-center gap-16 md:gap-28 shrink-0 pl-16 md:pl-28" aria-hidden="true">
              {logos.map((logo, i) => <Logo key={`b-${i}`} logo={logo} i={i} reduce={reduce} navigate={navigate} isClone />)}
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .pbh-logo {
          filter: none;
          opacity: 1;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo { 
          filter: grayscale(100%);
          opacity: 1; 
        }

        .pbh-logo-vector-white-cutout {
          filter: url(#pbh-smart-white-cutout);
          opacity: 0.7;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo-vector-white-cutout { 
          filter: none;
          opacity: 1;
        }

        .pbh-logo-grayscale {
          filter: grayscale(100%) contrast(1.5) brightness(0.6);
          opacity: 0.8;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo-grayscale { 
          filter: grayscale(0%) contrast(1) brightness(1);
          opacity: 1;
        }

        .pbh-logo-vector-black-cutout {
          filter: url(#pbh-smart-black-cutout);
          opacity: 0.7;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo-vector-black-cutout { 
          filter: none;
          opacity: 1;
        }

        .pbh-hover {
          transition: transform 0.3s ease;
        }
        .pbh-slot:hover .pbh-hover { transform: translateY(-5px) scale(1.06); }

        .pbh-glow {
          position: absolute;
          left: 50%; top: 50%;
          width: 200px; height: 130px;
          transform: translate(-50%,-50%) scale(0.7);
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%);
          filter: blur(26px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 520ms cubic-bezier(0.16,1,0.3,1),
                      transform 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-glow { opacity: 1; transform: translate(-50%,-50%) scale(1); }

        @media (prefers-reduced-motion: reduce) {
          .pbh-logo, .pbh-hover, .pbh-glow { transition: none; }
        }
      `}</style>
    </motion.section>
  );
};

export default PremiumLogoMarquee;
