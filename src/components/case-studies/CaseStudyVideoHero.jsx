import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, X, ExternalLink } from 'lucide-react';
import CaseStudyMedia from './CaseStudyMedia';
import { useConsent, isExternalMedia } from '../../lib/cookieConsent';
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

export const getExternalVideoInfo = (video) => {
  const raw = video?.rawVideoUrl || video?.videoUrl || video?.embedUrl || '';
  if (!raw) return null;
  const isInstagram = /instagram\.com/i.test(raw);
  const isYouTube = /youtu\.?be/i.test(raw);
  const isVimeo = /vimeo\.com/i.test(raw);

  let cleanUrl = raw;
  if (isInstagram) {
    const match = raw.match(/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (match && match[1]) {
      cleanUrl = `https://www.instagram.com/reel/${match[1]}/`;
    }
  } else if (isYouTube) {
    const match = raw.match(/(?:watch\?v=|embed\/|shorts\/|youtu\.be\/)([A-Za-z0-9_-]+)/i);
    if (match && match[1]) {
      cleanUrl = `https://www.youtube.com/watch?v=${match[1]}`;
    }
  } else if (isVimeo) {
    const match = raw.match(/(?:video\/|vimeo\.com\/)(\d+)/i);
    if (match && match[1]) {
      cleanUrl = `https://vimeo.com/${match[1]}`;
    }
  }

  let label = 'Watch Video';
  let platform = 'External Link';
  if (isInstagram) {
    label = 'Watch Reel on Instagram';
    platform = 'Instagram';
  } else if (isYouTube) {
    label = 'Watch on YouTube';
    platform = 'YouTube';
  } else if (isVimeo) {
    label = 'Watch on Vimeo';
    platform = 'Vimeo';
  }

  return {
    url: cleanUrl,
    label,
    platform,
    isInstagram,
    isYouTube,
    isVimeo
  };
};

const GLOBAL_SOUND_EVENT = 'pbh-video-sound-toggle';
const getInitialMuted = () => {
  try {
    // Default to unmuted (sound on) unless the user explicitly muted it
    return window.__pbh_video_sound_enabled === false;
  } catch {
    return false;
  }
};
const setGlobalMuted = (muted) => {
  try {
    window.__pbh_video_sound_enabled = !muted;
    window.dispatchEvent(new CustomEvent(GLOBAL_SOUND_EVENT, { detail: { muted } }));
  } catch {}
};

/** Refokus-style scroll-driven zoom reveal for video with sound support. */
const ZoomRevealVideo = ({ video, theme, backdropText, backgroundColor }) => {
  const { media: allowExternalMedia } = useConsent();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);
  const [isPlayingEmbed, setIsPlayingEmbed] = useState(false);
  const [isFullyZoomed, setIsFullyZoomed] = useState(false);
  const [isMuted, setIsMuted] = useState(getInitialMuted);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsTimeoutRef = useRef(null);

  // Sync sound setting across multiple videos in the session
  useEffect(() => {
    const handleSoundChange = (e) => {
      const newMuted = e.detail?.muted;
      if (typeof newMuted === 'boolean') {
        setIsMuted(newMuted);
        if (videoRef.current) {
          videoRef.current.muted = newMuted;
          if (!newMuted) videoRef.current.volume = 1;
        }
      }
    };
    window.addEventListener(GLOBAL_SOUND_EVENT, handleSoundChange);
    return () => window.removeEventListener(GLOBAL_SOUND_EVENT, handleSoundChange);
  }, []);

  // Prime audio on any user scroll or gesture so when the full video preview
  // is reached, sound starts automatically without requiring any clicking
  useEffect(() => {
    const handleUserGesture = () => {
      if (window.__pbh_video_sound_enabled !== false && videoRef.current) {
        videoRef.current.muted = false;
        videoRef.current.volume = 1;
        setIsMuted(false);
      }
    };
    window.addEventListener('pointerdown', handleUserGesture, { passive: true });
    window.addEventListener('touchstart', handleUserGesture, { passive: true });
    window.addEventListener('scroll', handleUserGesture, { passive: true });
    window.addEventListener('wheel', handleUserGesture, { passive: true });
    window.addEventListener('keydown', handleUserGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUserGesture);
      window.removeEventListener('touchstart', handleUserGesture);
      window.removeEventListener('scroll', handleUserGesture);
      window.removeEventListener('wheel', handleUserGesture);
      window.removeEventListener('keydown', handleUserGesture);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // Scale from 0.45 to 1.0 over scroll
  const scale = useTransform(scrollYProgress, [0, 0.7], [0.45, 1]);
  const videoOpacity = useTransform(scrollYProgress, [0, 0.15], [0.6, 1]);
  const overlayOpacity = useTransform(scrollYProgress, [0.4, 0.65], [1, 0]);

  const triggerControlsActivity = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 2800);
  };

  const toggleSound = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    if (!nextMuted) {
      videoRef.current.volume = 1;
      if (videoRef.current.paused) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
    setIsMuted(nextMuted);
    setGlobalMuted(nextMuted);
    triggerControlsActivity();
  };

  const togglePlay = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
    triggerControlsActivity();
  };

  const handleSeek = (e) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    if (videoRef.current && !isNaN(val)) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
    triggerControlsActivity();
  };

  const toggleFullscreen = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
    triggerControlsActivity();
  };

  const formatTime = (secs) => {
    if (isNaN(secs) || secs === Infinity) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Auto-play video with SOUND as soon as zoom reaches the full video preview
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v >= 0.55 && v <= 1.02) {
      if (!hasStartedPlaying && videoRef.current) {
        const wantsSound = window.__pbh_video_sound_enabled !== false;
        videoRef.current.muted = !wantsSound;
        if (wantsSound) videoRef.current.volume = 1;
        setIsMuted(!wantsSound);

        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            setIsPlaying(true);
            if (wantsSound && videoRef.current) {
              videoRef.current.muted = false;
              videoRef.current.volume = 1;
              setIsMuted(false);
            }
          }).catch(() => {
            // If browser autoplay policy temporarily blocks unmuted on cold reload,
            // play muted first so playback isn't halted, and immediately unmute on the next scroll/gesture
            if (wantsSound && videoRef.current) {
              videoRef.current.muted = true;
              setIsMuted(true);
              videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
            }
            const unlockAudio = () => {
              if (videoRef.current && window.__pbh_video_sound_enabled !== false) {
                videoRef.current.muted = false;
                videoRef.current.volume = 1;
                setIsMuted(false);
              }
            };
            window.addEventListener('scroll', unlockAudio, { once: true, passive: true });
            window.addEventListener('wheel', unlockAudio, { once: true, passive: true });
            window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
            window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
          });
        }
        setHasStartedPlaying(true);
        setIsFullyZoomed(true);
      }
    } else {
      if (hasStartedPlaying && videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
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
          setIsPlaying(false);
          setHasStartedPlaying(false);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!video) return null;

  const thumbnailUrl = isExternalMedia(video.thumbnailUrl) && !allowExternalMedia ? undefined : video.thumbnailUrl;
  const rawSrc = video.uploadedVideoUrl || video.videoFileUrl || video.embedUrl || video.videoUrl || '';
  const isDirectFile = DIRECT_VIDEO_RE.test(rawSrc);
  const canAutoplay = !!(video.uploadedVideoUrl || video.videoFileUrl || isDirectFile) && (!isExternalMedia(rawSrc) || allowExternalMedia);
  const directSrc = canAutoplay ? (video.uploadedVideoUrl || video.videoFileUrl || rawSrc) : null;
  const externalInfo = !canAutoplay ? getExternalVideoInfo(video) : null;

  const bgColor = theme?.bgDeep || backgroundColor || '#1a0a2e';

  const handleContainerClick = () => {
    if (!canAutoplay) {
      const targetUrl = externalInfo?.url || rawSrc;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    if (!hasStartedPlaying && videoRef.current) {
      const wantsSound = window.__pbh_video_sound_enabled !== false;
      videoRef.current.muted = !wantsSound;
      if (wantsSound) videoRef.current.volume = 1;
      setIsMuted(!wantsSound);
      videoRef.current.play().then(() => {
        setIsPlaying(true);
        setHasStartedPlaying(true);
      }).catch(() => {
        if (videoRef.current) {
          videoRef.current.muted = true;
          setIsMuted(true);
          videoRef.current.play().catch(() => {});
        }
        setHasStartedPlaying(true);
      });
      triggerControlsActivity();
      return;
    }
    // If playing and muted: single-click immediately unmutes with sound!
    if (isMuted) {
      toggleSound();
    } else {
      togglePlay();
    }
    triggerControlsActivity();
  };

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
          className={`relative z-10 overflow-hidden flex items-center justify-center transition-[border-radius] duration-300 group cursor-pointer ${
            isFullyZoomed ? 'rounded-none' : 'rounded-2xl md:rounded-3xl'
          }`}
          onClick={handleContainerClick}
          onMouseMove={triggerControlsActivity}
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
              muted={isMuted}
              loop
              playsInline
              preload="auto"
              className="w-full h-full max-h-screen object-contain"
              style={{
                willChange: 'transform',
                transform: 'translate3d(0,0,0)',
              }}
              onPlay={() => {
                setHasStartedPlaying(true);
                setIsPlaying(true);
              }}
              onPause={() => {
                setIsPlaying(false);
              }}
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setCurrentTime(videoRef.current.currentTime);
                }
              }}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setDuration(videoRef.current.duration);
                }
              }}
            />
          ) : allowExternalMedia && isPlayingEmbed && !externalInfo?.isInstagram ? (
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

          {/* Floating Sound Toggle Pill (Top-Right: high visibility, never blocks subtitles) */}
          {canAutoplay && hasStartedPlaying && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={toggleSound}
              className="absolute top-6 right-6 md:top-8 md:right-8 z-30 pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-xl border border-white/25 text-white font-secondary text-xs md:text-sm font-medium shadow-[0_8px_32px_rgba(0,0,0,0.6)] transition-all hover:scale-105 active:scale-95 group cursor-pointer"
              title={isMuted ? 'Click to turn sound on' : 'Click to mute sound'}
            >
              {isMuted ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400"></span>
                  </span>
                  <VolumeX className="w-4 h-4 text-amber-400 group-hover:text-amber-300 transition-colors" />
                  <span className="text-white/95 group-hover:text-white font-medium">Click for Sound</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-teal-400 group-hover:text-teal-300 transition-colors animate-pulse" />
                  <span className="text-white/95 group-hover:text-white font-medium">Sound On</span>
                </>
              )}
            </motion.button>
          )}

          {/* Floating External Platform Pill (Top-Right: for external videos like Instagram) */}
          {!canAutoplay && externalInfo && (
            <a
              href={externalInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="absolute top-6 right-6 md:top-8 md:right-8 z-30 pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-xl border border-white/25 text-white font-secondary text-xs md:text-sm font-medium shadow-[0_8px_32px_rgba(0,0,0,0.6)] transition-all hover:scale-105 active:scale-95 group cursor-pointer"
              title={`Open on ${externalInfo.platform}`}
            >
              <span className="text-white/95 group-hover:text-white font-medium">{externalInfo.platform}</span>
              <ExternalLink className="w-3.5 h-3.5 text-white/70 group-hover:text-white transition-colors" />
            </a>
          )}

          {/* Floating Modern Hover Controls (Bottom: seekbar, play/pause, volume, fullscreen) */}
          <AnimatePresence>
            {canAutoplay && hasStartedPlaying && (showControls || !isPlaying) && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-12 md:right-12 z-30 pointer-events-auto flex flex-col gap-2 p-3 md:p-3.5 rounded-2xl bg-black/65 backdrop-blur-xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Progress Track */}
                <div className="w-full flex items-center">
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1.5 bg-white/20 hover:bg-white/30 rounded-lg appearance-none cursor-pointer accent-teal-400 hover:accent-teal-300 transition-all"
                  />
                </div>
                {/* Control Buttons */}
                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-white" />
                      ) : (
                        <Play className="w-4 h-4 fill-white translate-x-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={toggleSound}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-300" /> : <Volume2 className="w-3.5 h-3.5 text-teal-300" />}
                      <span>{isMuted ? 'Muted' : 'Sound On'}</span>
                    </button>
                    <span className="text-xs text-white/70 font-mono select-none">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {video.videoTitle && (
                      <span className="hidden sm:inline text-xs text-white/50 tracking-wider uppercase font-medium">
                        {video.videoTitle}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                      title="Fullscreen"
                    >
                      {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dark overlay that fades as zoom progresses for direct video, or stays at high contrast for external videos */}
          <motion.div
            className="absolute inset-0 bg-black/40 pointer-events-none"
            style={{ opacity: canAutoplay ? (hasStartedPlaying ? 0 : overlayOpacity) : 0.45 }}
          />

          {/* Center Play icon + title — fades out for direct video when playing; stays cleanly visible with link CTA for external videos */}
          <motion.div
            className={`absolute inset-0 flex flex-col items-center justify-center z-20 transition-opacity duration-500 ${
              canAutoplay
                ? `pointer-events-none ${hasStartedPlaying ? 'opacity-0' : ''}`
                : 'pointer-events-auto'
            }`}
            style={{ opacity: canAutoplay ? (hasStartedPlaying ? 0 : overlayOpacity) : 1 }}
          >
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/12 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-[0_0_60px_rgba(255,255,255,0.12)] mb-6 group-hover:scale-105 transition-transform">
              <Play className="w-8 h-8 md:w-10 md:h-10 text-white translate-x-0.5" fill="currentColor" />
            </div>
            <h3 className="text-white text-xl md:text-3xl font-primary font-semibold tracking-tight text-center px-4 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
              {video.videoTitle || 'Watch Video'}
            </h3>
            {video.videoSubtitle && (
              <p className="text-white/70 text-sm md:text-base mt-2 max-w-md text-center px-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                {video.videoSubtitle}
              </p>
            )}
            {!canAutoplay && externalInfo && (
              <a
                href={externalInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="mt-6 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-secondary text-sm md:text-base font-semibold backdrop-blur-xl border border-white/35 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all hover:scale-105 active:scale-95 group cursor-pointer pointer-events-auto"
              >
                <span>{externalInfo.label}</span>
                <ExternalLink className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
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
        rawVideoUrl: v.rawVideoUrl || v.videoUrl || v.embedUrl,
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
      rawVideoUrl: heroVideoItem.rawVideoUrl || heroVideoItem.videoUrl || directEmbedUrl,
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
          rawVideoUrl: v.rawVideoUrl || existing.rawVideoUrl || v.videoUrl,
          orientation: existing.orientation || v.orientation,
        };
        return;
      }
      
      const normalizedVideo = normalizeVideoEntry({
        ...v,
        videoTitle: v.videoTitle || (idx === 0 ? directVideoTitle : undefined),
        videoSubtitle: v.videoSubtitle || (idx === 0 ? directVideoSubtitle : undefined),
        embedUrl: vEmbed,
        rawVideoUrl: v.rawVideoUrl || v.videoUrl || vEmbed,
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
