import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { Play, X } from 'lucide-react';
import CaseStudyMedia from './CaseStudyMedia';
import { getEmbedThumbnailUrl, getSafeEmbedUrl } from '../../lib/videoUtils';
import { useAutoPlayInView } from '../../lib/useAutoPlayInView';

// PERF: the small circular preview video keeps looping even after the user
// scrolls far past it — only play it while it's near/in the viewport.
const HeroThumbVideo = (props) => {
  const ref = useRef(null);
  useAutoPlayInView(ref);
  return <video ref={ref} {...props} />;
};

/**
 * CaseStudyVideoHero — reusable, CMS-driven cinematic video hero.
 *
 * Renders NOTHING (no DOM, no spacing) unless `videoHero.enabled` is true.
 * Driven entirely by the `videoHero` object on a caseStudy document:
 *   { enabled, backgroundColor, backgroundText, videoTitle, videoSubtitle,
 *     thumbnailUrl, embedUrl, uploadedVideoUrl }
 *
 * Clicking the circular thumbnail expands it (shared layout animation)
 * from a circle into a near-fullscreen player; ESC / click-outside closes it.
 */
const SHARED_ID = 'cs-video-hero-frame';

const withAutoplay = (url) => {
  if (!url) return url;
  try {
    const u = new URL(url);
    if (!/instagram\.com/i.test(u.hostname)) {
      u.searchParams.set('autoplay', '1');
    }
    if (/youtube|youtu\.be/.test(u.hostname)) u.searchParams.set('rel', '0');
    return u.toString();
  } catch {
    return url;
  }
};

const DIRECT_VIDEO_RE = /\.(mp4|webm|ogg|mov)(?:$|\?)/i;
const DIRECT_IMAGE_RE = /\.(gif|png|jpe?g|webp|avif|svg)(?:$|\?)/i;

export const hasPlayableVideoSource = (video) => Boolean(
  video?.uploadedVideoUrl ||
  video?.videoFileUrl ||
  video?.embedUrl ||
  video?.videoUrl
);

export const hasVideoHeroSource = (videoHero) => Boolean(
  hasPlayableVideoSource(videoHero) ||
  videoHero?.videos?.some((video) => hasPlayableVideoSource(video))
);

const normalizeVideoEntry = (video) => {
  if (!video || !hasPlayableVideoSource(video)) return null;
  return video;
};

export const toComparableVideoUrl = (url) => {
  if (!url) return '';
  try {
    return getSafeEmbedUrl(url).replace(/\/+$/, '').toLowerCase();
  } catch {
    return String(url).replace(/\/+$/, '').toLowerCase();
  }
};

/** Refokus-style scroll-driven zoom reveal for video. */
const ZoomRevealVideo = ({ video, theme, backdropText, backgroundColor }) => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);
  const [isPlayingEmbed, setIsPlayingEmbed] = useState(false);
  const [isFullyZoomed, setIsFullyZoomed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // Scale from 0.45 to 1.0 over scroll
  const scale = useTransform(scrollYProgress, [0, 0.7], [0.45, 1]);
  const videoOpacity = useTransform(scrollYProgress, [0, 0.15], [0.6, 1]);
  const overlayOpacity = useTransform(scrollYProgress, [0.4, 0.65], [1, 0]);

  // Auto-play video when zoom is nearly complete; pause when scrolled back up or past section
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v >= 0.55 && v <= 1.02) {
      if (!hasStartedPlaying && videoRef.current) {
        videoRef.current.play().catch(() => {});
        setHasStartedPlaying(true);
        setIsFullyZoomed(true);
      }
    } else {
      if (hasStartedPlaying && videoRef.current) {
        videoRef.current.pause();
        setHasStartedPlaying(false);
        setIsFullyZoomed(false);
      }
    }
  });

  // IntersectionObserver to pause video playback whenever the container is out of the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && videoRef.current) {
          videoRef.current.pause();
          setHasStartedPlaying(false);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!video) return null;

  const thumbnailUrl = video.thumbnailUrl;
  const rawSrc = video.uploadedVideoUrl || video.videoFileUrl || video.embedUrl || video.videoUrl || '';
  const isDirectFile = DIRECT_VIDEO_RE.test(rawSrc);
  const canAutoplay = !!(video.uploadedVideoUrl || video.videoFileUrl || isDirectFile);
  const directSrc = canAutoplay ? (video.uploadedVideoUrl || video.videoFileUrl || rawSrc) : null;

  const bgColor = theme?.bgDeep || backgroundColor || '#1a0a2e';

  return (
    <section
      ref={containerRef}
      className="relative w-full"
      style={{ height: '250vh' }}
    >
      <div
        className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden"
        style={{ background: bgColor }}
      >
        {/* Subtle background text */}
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <motion.div
            className="font-primary font-black uppercase whitespace-nowrap leading-none text-white/[0.04]"
            style={{ fontSize: 'clamp(6rem, 28vw, 24rem)' }}
            animate={{ x: ['1%', '-1%', '1%'] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          >
            {Array(4).fill(backdropText).join('\u00A0\u00A0\u00A0')}
          </motion.div>
        </div>

        {/* Zooming video container */}
        <motion.div
          className={`relative z-10 overflow-hidden flex items-center justify-center transition-[border-radius] duration-300 ${
            isFullyZoomed ? 'rounded-none' : 'rounded-2xl md:rounded-3xl'
          } ${!canAutoplay && !isPlayingEmbed ? 'cursor-pointer' : ''}`}
          onClick={() => {
            if (!canAutoplay && !isPlayingEmbed) setIsPlayingEmbed(true);
          }}
          style={{
            scale,
            opacity: videoOpacity,
            width: '100%',
            height: '100%',
            willChange: 'transform',
            transform: 'translate3d(0,0,0)',
          }}
        >
          {/* Direct video (autoplay-capable) */}
          {canAutoplay ? (
            <video
              ref={videoRef}
              src={directSrc}
              poster={thumbnailUrl || undefined}
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full max-h-screen object-contain"
              style={{
                willChange: 'transform',
                transform: 'translate3d(0,0,0)',
              }}
              onPlay={() => setHasStartedPlaying(true)}
              onPause={() => setHasStartedPlaying(false)}
            />
          ) : isPlayingEmbed ? (
            <iframe 
              src={withAutoplay(getSafeEmbedUrl(rawSrc))} 
              className="w-full h-full object-contain" 
              allow="autoplay; fullscreen; picture-in-picture" 
              allowFullScreen
            />
          ) : thumbnailUrl ? (
            <CaseStudyMedia
              src={thumbnailUrl}
              alt={video.videoTitle || 'Video thumbnail'}
              className="w-full h-full object-contain"
              sizes="100vw"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{ background: `radial-gradient(ellipse at 40% 40%, ${theme?.ambientGlow || '#5f5da2'}40, ${bgColor})` }}
            />
          )}

          {/* Dark overlay that fades as zoom progresses */}
          <motion.div
            className="absolute inset-0 bg-black/30 pointer-events-none"
            style={{ opacity: (hasStartedPlaying || isPlayingEmbed) ? 0 : overlayOpacity }}
          />

          {/* Play icon + title — fades out as zoom completes or immediately when video starts */}
          <motion.div
            className={`absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none transition-opacity duration-500 ${(hasStartedPlaying || isPlayingEmbed) ? 'opacity-0' : ''}`}
            style={{ opacity: (hasStartedPlaying || isPlayingEmbed) ? 0 : overlayOpacity }}
          >
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/12 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-[0_0_60px_rgba(255,255,255,0.12)] mb-6">
              <Play className="w-8 h-8 md:w-10 md:h-10 text-white translate-x-0.5" fill="currentColor" />
            </div>
            <h3 className="text-white text-lg md:text-2xl font-primary font-semibold tracking-tight">
              {video.videoTitle || 'Watch Video'}
            </h3>
            {video.videoSubtitle && (
              <p className="text-white/50 text-sm md:text-base mt-2 max-w-md text-center">
                {video.videoSubtitle}
              </p>
            )}
          </motion.div>
        </motion.div>

        {/* Ambient corner glows */}
        <div className="absolute top-0 left-0 w-[40vw] h-[40vh] rounded-full pointer-events-none" style={{ background: `radial-gradient(circle, ${theme?.ambientGlow || '#8a70d6'}18, transparent 70%)` }} />
        <div className="absolute bottom-0 right-0 w-[50vw] h-[50vh] rounded-full pointer-events-none" style={{ background: `radial-gradient(circle, ${theme?.primary || '#5f5da2'}12, transparent 70%)` }} />
      </div>
    </section>
  );
};

/** Kanti Sweets-style technical preface backdrop. */
const KantiPrefaceBackdrop = ({ backgroundColor, reduced, theme }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(112deg, ${backgroundColor} 0%, ${theme?.panel || '#171b61'} 46%, ${theme?.ambientGlow || theme?.primary || '#5f5da2'} 100%)`,
      }}
    />
    <div
      className="absolute inset-0 opacity-[0.13]"
      style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.58) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.58) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
      }}
    />
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(90deg, ${theme?.bgDeep || '#010836'}b8 0%, ${theme?.bgDeep || '#010836'}29 32%, ${theme?.secondary || '#d4cefc'}1c 100%)`,
      }}
    />
    <div
      className="absolute inset-0 opacity-70"
      style={{
        background: `linear-gradient(to bottom, ${theme?.bgDeep || '#010836'}2e, transparent 22%, transparent 72%, ${theme?.bgDeep || '#010836'}70)`,
      }}
    />
    {!reduced && (
      <motion.div
        className="absolute inset-y-0 -left-1/3 w-1/2"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }}
        animate={{ x: ['0%', '310%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', repeatDelay: 5 }}
      />
    )}
  </div>
);

const CaseStudyVideoHero = ({ videoHero, fallbackName = 'Case Study', allVideos = [], theme, isCreatorsConnect = false }) => {
  const {
    backgroundColor = '#010836',
    backgroundText,
  } = videoHero || {};

  const heroVideoItem = videoHero?.videos?.[0] || videoHero || {};
  
  const directVideoTitle = heroVideoItem.videoTitle;
  const directVideoSubtitle = heroVideoItem.videoSubtitle;
  const directThumbnailUrl = heroVideoItem.thumbnailUrl;
  const directEmbedUrl = heroVideoItem.embedUrl;
  const directUploadedVideoUrl = heroVideoItem.uploadedVideoUrl;

  // Build the list of videos to render
  const heroVideos = [];

  // Add all videos from videoHero.videos if they exist
  if (videoHero?.videos && videoHero.videos.length > 0) {
    videoHero.videos.forEach((v, idx) => {
      const normalizedVideo = normalizeVideoEntry({
        videoTitle: v.videoTitle || (idx === 0 ? directVideoTitle : undefined),
        videoSubtitle: v.videoSubtitle || (idx === 0 ? directVideoSubtitle : undefined),
        embedUrl: v.embedUrl,
        uploadedVideoUrl: v.uploadedVideoUrl,
        thumbnailUrl: v.thumbnailUrl || (idx === 0 ? directThumbnailUrl : undefined),
      });
      if (normalizedVideo) heroVideos.push(normalizedVideo);
    });
  } else if (directEmbedUrl || directUploadedVideoUrl) {
    // Fallback to flat fields (for synthetic videoHero objects)
    const normalizedVideo = normalizeVideoEntry({
      videoTitle: directVideoTitle,
      videoSubtitle: directVideoSubtitle,
      embedUrl: directEmbedUrl,
      uploadedVideoUrl: directUploadedVideoUrl,
      thumbnailUrl: directThumbnailUrl,
    });
    if (normalizedVideo) heroVideos.push(normalizedVideo);
  }

  if (allVideos && allVideos.length > 0) {
    allVideos.forEach((v, idx) => {
      const vEmbed = v.embedUrl || v.videoUrl;
      const vUpload = v.uploadedVideoUrl || v.videoFileUrl;
      if (!vEmbed && !vUpload) return;
      const vEmbedKey = toComparableVideoUrl(vEmbed);
      const vUploadKey = toComparableVideoUrl(vUpload);
      
      // Prevent duplicating any video already in heroVideos
      const duplicateIndex = heroVideos.findIndex(hv => {
        const heroEmbedKey = toComparableVideoUrl(hv.embedUrl || hv.videoUrl);
        const heroUploadKey = toComparableVideoUrl(hv.uploadedVideoUrl || hv.videoFileUrl);
        return (vEmbedKey && heroEmbedKey === vEmbedKey) || 
               (vUploadKey && heroUploadKey === vUploadKey);
      });
      
      if (duplicateIndex !== -1) {
        const existing = heroVideos[duplicateIndex];
        const hasDefaultTitle = !existing.videoTitle || existing.videoTitle === 'Watch Video';
        const hasDefaultSubtitle = !existing.videoSubtitle || existing.videoSubtitle === 'Experience the story in motion.';
        heroVideos[duplicateIndex] = {
          ...existing,
          videoTitle: hasDefaultTitle ? (v.videoTitle || existing.videoTitle) : existing.videoTitle,
          videoSubtitle: hasDefaultSubtitle ? (v.videoSubtitle || existing.videoSubtitle) : existing.videoSubtitle,
          thumbnailUrl: existing.thumbnailUrl || v.thumbnailUrl,
          orientation: existing.orientation || v.orientation,
        };
        return;
      }
      
      const normalizedVideo = normalizeVideoEntry({
        ...v,
        videoTitle: v.videoTitle || (idx === 0 ? directVideoTitle : undefined),
        videoSubtitle: v.videoSubtitle || (idx === 0 ? directVideoSubtitle : undefined),
        embedUrl: vEmbed,
        uploadedVideoUrl: vUpload,
        thumbnailUrl: v.thumbnailUrl || (idx === 0 ? directThumbnailUrl : undefined),
      });
      if (normalizedVideo) heroVideos.push(normalizedVideo);
    });
  }

  const enabled = heroVideos.length > 0;
  const bgText = (backgroundText || heroVideos[0]?.videoTitle || fallbackName || 'CASE STUDY').toString();
  const normalizedBackdropText = bgText.replace(/\s+/g, ' ').trim();
  const normalizedFallbackName = (fallbackName || '').toString().replace(/\s+/g, ' ').trim();
  const shouldUsePunchWord = normalizedFallbackName
    && normalizedBackdropText.toLowerCase() === normalizedFallbackName.toLowerCase();
  const backdropText = shouldUsePunchWord
    ? normalizedBackdropText.split(' ').filter(Boolean).slice(-1)[0]
    : normalizedBackdropText;
  
  if (!enabled) return null;

  return (
    <div id="video-section" className="w-full flex flex-col relative z-20">
      {heroVideos.map((video, idx) => (
        <ZoomRevealVideo
          key={idx}
          video={video}
          theme={theme}
          backdropText={backdropText}
          backgroundColor={backgroundColor}
        />
      ))}
    </div>
  );
};

export default CaseStudyVideoHero;
