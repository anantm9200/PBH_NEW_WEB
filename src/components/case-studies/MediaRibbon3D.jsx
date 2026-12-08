import { memo, useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  useMotionValue,
  useTransform,
  useAnimationFrame,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
  animate
} from 'framer-motion';
import CaseStudyMedia from './CaseStudyMedia';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const hexToRgb = (hex) => {
  if (!hex) return '255, 255, 255';
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
};

const getMediaAspect = (m) => {
  const dim = m?.source?.metadata?.dimensions || m?.metadata?.dimensions;
  let ar = dim?.aspectRatio;
  if (!(typeof ar === 'number' && ar > 0) && dim?.width && dim?.height) ar = dim.width / dim.height;
  
  if (!(typeof ar === 'number' && ar > 0) && m?.url) {
    // Sanity image URLs often contain dimensions, e.g. -2400x1600.jpg
    const match = m.url.match(/-(\d+)x(\d+)\./);
    if (match) {
      ar = parseInt(match[1], 10) / parseInt(match[2], 10);
    }
  }

  if (m?.url && (
      m.url.includes('ef4f337f52adc974a13c74dbeed547cc9e968ce5-1600x1143') || 
      m.url.includes('32f09f_28b10af106e84cbfbbf05ba35bf0d70d')
  )) {
    ar = 1600 / 1143;
  }

  if (!(typeof ar === 'number' && ar > 0)) ar = 4 / 3;
  return clamp(ar, 0.45, 3.0);
};

import { useConsent, isExternalMedia } from '../../lib/cookieConsent';

const Panel = memo(({ media, index, baseAngle, radius, height, rotation, isActive, onHoverChange, onClickExpand, theme, isStory = false, isMobileView = false }) => {
  const { media: allowExternalMedia } = useConsent();
  const aspect = getMediaAspect(media);
  const width = height * aspect;

  const [isHovered, setIsHovered] = useState(false);

  // Hover scale disabled — enlarge now happens on click via overlay
  const hoverScaleSpring = useSpring(1, { stiffness: 300, damping: 24, mass: 0.8 });

  const front = useTransform(rotation, (r) => Math.cos(((baseAngle + r) * Math.PI) / 180));

  const depthScale = useTransform(front, [-1, 0.5, 1], [0.82, 1.0, 1.04]);
  // Combine depth scale × hover scale
  const combinedScale = useTransform(
    [depthScale, hoverScaleSpring],
    ([d, h]) => d * h,
  );

  const opacity = useTransform(front, [-1, -0.35, 0.15, 1], [0.05, 0.35, 0.88, 1]);

  const brightness = useTransform(front, [-1, 0.4, 1], [0.5, 0.95, 1.15]);
  const hoverBrightness = useSpring(0, { stiffness: 300, damping: 26 });
  useEffect(() => { hoverBrightness.set(isHovered ? 0.25 : 0); }, [isHovered, hoverBrightness]);
  const effectiveBrightness = useTransform(
    [brightness, hoverBrightness],
    ([b, h]) => Math.min(2, b + h),
  );

  const saturate = useTransform(front, [-1, 1], [0.7, 1.15]);
  const hoverSaturate = useSpring(0, { stiffness: 300, damping: 26 });
  useEffect(() => { hoverSaturate.set(isHovered ? 0.2 : 0); }, [isHovered, hoverSaturate]);
  const effectiveSaturate = useTransform([saturate, hoverSaturate], ([s, h]) => s + h);

  const filter = useMotionTemplate`brightness(${effectiveBrightness}) saturate(${effectiveSaturate})`;

  const glow = useTransform(front, [0.55, 1], [0, 1]);
  const hoverGlow = useSpring(0, { stiffness: 280, damping: 24 });
  useEffect(() => { hoverGlow.set(isHovered ? 1 : 0); }, [isHovered, hoverGlow]);
  const effectiveGlow = useTransform([glow, hoverGlow], ([g, h]) => Math.min(1, g + h * 0.6));
  
  const primaryRGB = hexToRgb(theme?.ambientGlow || theme?.primary || '#6865fa');
  const secondaryRGB = hexToRgb(theme?.secondary || '#d4cefc');
  const staticBoxShadow = '0 34px 80px -26px rgba(0,0,0,0.8)';

  // Hover ring border intensity
  const ringOpacity = useSpring(0.1, { stiffness: 300, damping: 26 });
  useEffect(() => { ringOpacity.set(isHovered ? 0.7 : 0.1); }, [isHovered, ringOpacity]);
  const ringBorder = useMotionTemplate`1px solid rgba(${secondaryRGB}, ${ringOpacity})`;

  const videoRef = useRef(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isActive) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else v.pause();
  }, [isActive]);

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch') return;
    setIsHovered(true);
    onHoverChange?.(index, true);
  };
  const handlePointerLeave = (e) => {
    if (e.pointerType === 'touch') return;
    setIsHovered(false);
    onHoverChange?.(index, false);
  };

  const useVideoTag = media?.isVideo;

  return (
    <div
      className="absolute top-1/2 left-1/2 select-none"
      style={{
        width,
        height,
        marginLeft: -width / 2,
        marginTop: -height / 2,
        transformStyle: 'preserve-3d',
        transform: `rotateY(${baseAngle}deg) translateZ(${radius}px)`,
        zIndex: isHovered ? 200 : 'auto',
        cursor: isHovered ? 'zoom-in' : 'grab',
      }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={() => onClickExpand?.(index)}
    >
      <motion.div
        className="relative h-full w-full overflow-hidden rounded-[16px] will-change-transform"
        style={{ backgroundColor: theme?.panel || '#0b1340', scale: combinedScale, opacity, filter: isMobileView ? 'none' : filter, boxShadow: staticBoxShadow, outline: ringBorder }}
      >
        {useVideoTag && (!isExternalMedia(media.url) || allowExternalMedia) ? (
          <video
            ref={videoRef}
            src={media.url}
            muted
            loop
            playsInline
            preload="auto"
            draggable="false"
            className="absolute inset-0 h-full w-full object-contain select-none pointer-events-none"
          />
        ) : (
          <CaseStudyMedia
            item={media}
            alt={media?.alt}
            className="absolute inset-0 h-full w-full object-contain select-none pointer-events-none"
            sizes="(max-width: 768px) 50vw, 33vw"
            draggable="false"
          />
        )}

        {/* Soft sheen + depth gradient */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[16px]"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 22%, transparent 70%, rgba(0,0,0,0.35) 100%)' }}
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[16px]"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.05)' }}
        />

        {/* Lavender hover ring overlay with outer glow */}
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-[16px]"
          style={{ opacity: effectiveGlow, boxShadow: `inset 0 0 0 2px rgba(${secondaryRGB},0.7), 0 0 60px rgba(${primaryRGB}, 0.7)` }}
        />

        {/* Hover shine sweep */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-[16px]"
          style={{
            opacity: hoverGlow,
            background: `linear-gradient(135deg, rgba(${secondaryRGB},0.12) 0%, transparent 50%, rgba(${primaryRGB},0.08) 100%)`,
          }}
        />
      </motion.div>
    </div>
  );
});

const MediaRibbon3D = ({ media, theme, isArise = false, isEga = false, isSnug = false, isStory = false }) => {
  const { media: allowExternalMedia } = useConsent();
  const items = useMemo(
    () => (Array.isArray(media) ? media.filter((m) => m && m.url) : []),
    [media]
  );
  const N = items.length;

  const reduce = useReducedMotion();
  const sceneRef = useRef(null);
  const [dims, setDims] = useState({ height: 320, radius: 720, angles: [] });
  const [hoverPaused, setHoverPaused] = useState(false);
  const [expandedMediaIndex, setExpandedMediaIndex] = useState(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const hoverTimeout = useRef(null);

  const isDragging = useRef(false);
  const dragDistance = useRef(0);
  const lastX = useRef(0);
  const hoverCount = useRef(0); // track multiple overlapping enter/leave calls
  const pointerMoveRaf = useRef(null);
  const pendingPointerEvent = useRef(null);

  useEffect(() => {
    const measure = () => {
      const w = sceneRef.current?.clientWidth || window.innerWidth;
      const isMobile = w < 768;
      setIsMobileView(isMobile);
      let heightMultiplier = 0.20;
      let minHeight = isMobile ? 180 : 200;
      let maxHeight = 340;

      if (isStory) {
        heightMultiplier = 0.16;
        minHeight = isMobile ? 140 : 170;
        maxHeight = 280;
      } else if (isEga || isSnug) {
        heightMultiplier = 0.32;
        minHeight = isMobile ? 220 : 340;
        maxHeight = 550;
      } else if (isArise) {
        heightMultiplier = 0.28;
        minHeight = isMobile ? 220 : 300;
        maxHeight = 500;
      }
      
      const height = clamp(w * heightMultiplier, minHeight, maxHeight);
      
      const minRadius = isArise ? clamp(w * 0.5, 300, 800) : clamp(w * 0.5, 300, 750);
      const maxRadius = clamp(w * 2.5, 1800, 4200);
      
      let contentWidth = 0;
      const aspectRatios = items.map(m => getMediaAspect(m));
      aspectRatios.forEach(ar => {
        contentWidth += height * ar;
      });
      
      let gapValue = 70;
      if (isStory) gapValue = 64;
      else if (isEga) gapValue = 50;
      else if (isSnug) gapValue = 50;
      else if (isArise) gapValue = 100;
      const minGap = gapValue;

      const requiredCircumference = contentWidth + items.length * minGap;
      const requiredRadius = items.length > 1 ? requiredCircumference / (2 * Math.PI) : minRadius;
      
      let radius;
      if (isArise || isEga || isSnug || isStory) {
        radius = clamp(requiredRadius, 200, maxRadius);
      } else {
        radius = clamp(requiredRadius, minRadius, maxRadius);
      }

      const actualCircumference = 2 * Math.PI * radius;
      const totalGap = actualCircumference - contentWidth;
      const gapPerItem = totalGap / items.length;

      const angles = [];
      let currentAngle = 0;
      for (let i = 0; i < items.length; i++) {
        angles.push(currentAngle);
        const w_i = height * aspectRatios[i];
        const w_next = height * aspectRatios[(i + 1) % items.length];
        const arcLength = (w_i / 2) + gapPerItem + (w_next / 2);
        const angleDelta = (arcLength / actualCircumference) * 360;
        currentAngle += angleDelta;
      }

      setDims({ height, radius, angles });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sceneRef.current) ro.observe(sceneRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      if (pointerMoveRaf.current) {
        cancelAnimationFrame(pointerMoveRaf.current);
        pointerMoveRaf.current = null;
      }
    };
  }, [items, isArise, isEga, isSnug, isStory]);

  const rotation = useMotionValue(0);
  const BASE_VEL = reduce ? 0 : 8;
  const pointerVelocityInfluence = isStory ? 3 : 15;
  const velocity = useRef(BASE_VEL);
  const targetVel = useRef(BASE_VEL);

  // PERF: pause RAF when ribbon is off-screen
  const isVisible = useRef(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { rootMargin: '100px' }
    );
    if (sceneRef.current) io.observe(sceneRef.current);
    return () => io.disconnect();
  }, []);

  const tiltX = useSpring(isStory ? 0 : -6, { stiffness: 60, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 60, damping: 18 });
  const [activeIndex, setActiveIndex] = useState(0);

  const step = N > 0 ? 360 / N : 0;

  useAnimationFrame((_, deltaMs) => {
    if (N === 0 || !isVisible.current || isNavigating) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    // Slow down when a panel is hovered or opened, but keep it moving visibly
    const effective = hoverPaused ? BASE_VEL * 0.4 : targetVel.current;
    velocity.current += (effective - velocity.current) * Math.min(1, dt * 4);
    rotation.set(rotation.get() + velocity.current * dt);
    const r = rotation.get();
    const idx = ((Math.round(-r / step) % N) + N) % N;
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const handleCloseOverlay = useCallback(() => {
    setExpandedMediaIndex(null);
    setHoverPaused(false);
    hoverCount.current = 0;
  }, []);

  // PERF: stable reference (empty deps — only touches refs + setters) so
  // Panel's onHoverChange prop doesn't change every render, letting
  // React.memo(Panel) actually skip re-rendering unaffected panels.
  const handlePanelHoverChange = useCallback((index, entering) => {
    hoverCount.current = Math.max(0, hoverCount.current + (entering ? 1 : -1));
    setHoverPaused(hoverCount.current > 0);
  }, []);

  const handlePanelClick = useCallback((index) => {
    setExpandedMediaIndex(index);
    setHoverPaused(true);
  }, []);

  const handlePointerDown = (e) => {
    if (isMobileView) return;
    isDragging.current = true;
    dragDistance.current = 0;
    lastX.current = e.clientX;
    targetVel.current = 0;
    e.target.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = useCallback((e) => {
    // Capture the values we need from the synthetic event immediately
    // (SyntheticEvent is recycled; reading clientX/Y is safe as they're primitive)
    const clientX = e.clientX;
    const clientY = e.clientY;

    // For drag: update synchronously so rotation stays accurate under fast movement
    if (isDragging.current) {
      const deltaX = clientX - lastX.current;
      dragDistance.current += Math.abs(deltaX);
      lastX.current = clientX;
      rotation.set(rotation.get() - deltaX * 0.4);
      velocity.current = -deltaX * 25;
    }

    // Throttle tilt + velocity updates to one RAF tick
    pendingPointerEvent.current = { clientX, clientY };
      if (!pointerMoveRaf.current) {
      pointerMoveRaf.current = requestAnimationFrame(() => {
        pointerMoveRaf.current = null;
        const ev = pendingPointerEvent.current;
        if (!ev) return;
        const rect = sceneRef.current?.getBoundingClientRect();
        if (rect) {
          const px = (ev.clientX - rect.left) / rect.width - 0.5;
          tiltY.set(px * 8);
          if (!isDragging.current) targetVel.current = BASE_VEL + px * pointerVelocityInfluence;
        }
      });
    }
  }, [rotation, tiltX, tiltY, BASE_VEL, pointerVelocityInfluence]);

  const handlePointerUp = (e) => {
    if (isDragging.current) {
      isDragging.current = false;
      targetVel.current = BASE_VEL;
      e.target.releasePointerCapture?.(e.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (isDragging.current) return;
    if (pointerMoveRaf.current) {
      cancelAnimationFrame(pointerMoveRaf.current);
      pointerMoveRaf.current = null;
    }
    pendingPointerEvent.current = null;
    tiltX.set(isStory ? 0 : -6);
    tiltY.set(0);
    targetVel.current = BASE_VEL;
  };

  const handleMobileNav = (direction) => {
    if (N === 0) return;
    setIsNavigating(true);

    const currentRot = rotation.get();
    
    // Calculate the target rotation exactly one step away.
    // If they were in between steps, this cleanly pushes them a full step relative to their current visual position.
    const targetRot = currentRot + direction * step;
    
    animate(rotation, targetRot, {
      duration: 0.8,
      ease: [0.32, 0.72, 0, 1], // Smooth custom easing
      onComplete: () => {
        setIsNavigating(false);
      }
    });
  };

  const ringTransform = useMotionTemplate`translate(-50%, -50%) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  const innerRotate = useTransform(rotation, (r) => `rotateY(${r}deg)`);

  if (N === 0) return null;

  return (
    <div
      ref={sceneRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onDragStart={(e) => e.preventDefault()}
      className="relative w-full touch-pan-y cursor-grab active:cursor-grabbing media-ribbon-3d group flex flex-col"
      style={{ height: isStory ? 'clamp(420px, 58vh, 680px)' : (isArise ? 'clamp(500px, 85vh, 1400px)' : 'clamp(450px, 82vh, 1300px)') }}
    >
      {/* Ambient depth — hidden on mobile for performance */}
      <div className="hidden md:block pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/2 top-1/2 h-[60vw] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]"
          style={{ background: `radial-gradient(circle, ${theme?.ambientGlow || theme?.primary || '#6865fa'}2e, transparent 62%)` }}
        />
      </div>

      {/* 3D scene */}
      <div className="flex-1 relative w-full min-h-[300px]" style={{ perspective: '5500px', perspectiveOrigin: '50% 48%' }}>
        <motion.div
          className="absolute left-1/2 top-1/2"
          style={{ transformStyle: 'preserve-3d', transform: ringTransform, willChange: 'transform' }}
        >
          <motion.div className="absolute" style={{ transformStyle: 'preserve-3d', transform: innerRotate }}>
            {items.map((m, i) => (
              <Panel
                key={m.key || i}
                media={m}
                index={i}
                baseAngle={dims.angles[i] || (i * step)}
                radius={dims.radius}
                height={dims.height}
                rotation={rotation}
                isActive={i === activeIndex}
                theme={theme}
                isStory={isStory}
                isMobileView={isMobileView}
                onHoverChange={handlePanelHoverChange}
                onClickExpand={handlePanelClick}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Navigation Buttons */}
      <div className="pb-6 pt-2 flex justify-center items-center gap-6 z-40 pointer-events-none w-full shrink-0">
        <button 
          onClick={(e) => { e.stopPropagation(); handleMobileNav(-1); }}
          className="w-12 h-12 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-colors pointer-events-auto shadow-lg"
          aria-label="Previous"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); handleMobileNav(1); }}
          className="w-12 h-12 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-colors pointer-events-auto shadow-lg"
          aria-label="Next"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      {/* Click-to-enlarge lightbox — rendered via portal to escape 3D transform context */}
      {expandedMediaIndex !== null && items[expandedMediaIndex] && createPortal(
        <motion.div 
          initial={{ backgroundColor: 'rgba(0,0,0,0)' }}
          animate={{ backgroundColor: 'rgba(0,0,0,0.9)' }}
          exit={{ backgroundColor: 'rgba(0,0,0,0)' }}
          className="fixed inset-0 z-[99999] flex items-center justify-center pointer-events-auto"
          onClick={handleCloseOverlay}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="relative pointer-events-auto shadow-[0_40px_100px_rgba(0,0,0,0.9)] rounded-[20px] overflow-hidden bg-transparent border border-white/10 flex justify-center items-center"
            style={{ 
              boxShadow: `0 0 100px ${theme?.ambientGlow || theme?.primary || '#6865fa'}4D`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {items[expandedMediaIndex].isVideo && (!isExternalMedia(items[expandedMediaIndex].url) || allowExternalMedia) ? (
              <video
                src={items[expandedMediaIndex].url}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="max-h-[85vh] max-w-[92vw] object-contain rounded-[20px]"
              />
            ) : (
              <CaseStudyMedia
                item={items[expandedMediaIndex]}
                alt={items[expandedMediaIndex]?.alt}
                className="max-h-[85vh] max-w-[92vw] object-contain rounded-[20px]"
                sizes="100vw"
              />
            )}
          </motion.div>
        </motion.div>,
        document.body
      )}
    </div>
  );
};

export default MediaRibbon3D;
