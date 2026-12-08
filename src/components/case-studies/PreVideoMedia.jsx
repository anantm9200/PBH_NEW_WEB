import { useRef, useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import CaseStudyMedia from './CaseStudyMedia';
import { useConsent, isExternalMedia } from '../../lib/cookieConsent';
import { useAutoPlayInView } from '../../lib/useAutoPlayInView';

const GLOBAL_SOUND_EVENT = 'pbh-video-sound-toggle';

// Optional huge pre-video hero media (image / GIF / video) shown just above a
// case study's video section.
const PreVideoMedia = ({ project, mediaClassName = 'w-full max-h-[85vh] object-contain rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10', containerClassName = 'max-w-[1600px] mx-auto px-6 md:px-12 flex justify-center', sizes }) => {
  const { media: allowExternalMedia } = useConsent();
  const videoRef = useRef(null);
  const media = project?.preVideoMedia;
  const legacyImage = project?.preVideoImage;
  const hasMedia = media?.imageUrl || media?.videoUrl || legacyImage;
  const isVideo = media?.mediaType === 'video' && media?.videoUrl && (!isExternalMedia(media.videoUrl) || allowExternalMedia);

  const [isMuted, setIsMuted] = useState(() => {
    try {
      return window.__pbh_video_sound_enabled === false;
    } catch {
      return false;
    }
  });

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

  // PERF: only play this large autoplay video while it's near/in view.
  useAutoPlayInView(videoRef);

  if (!hasMedia) return null;

  const altText = media?.alt || 'Pre-video hero media';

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
        videoRef.current.play().catch(() => {});
      }
    }
    setIsMuted(nextMuted);
    try {
      window.__pbh_video_sound_enabled = !nextMuted;
      window.dispatchEvent(new CustomEvent(GLOBAL_SOUND_EVENT, { detail: { muted: nextMuted } }));
    } catch {}
  };

  return (
    <section className="relative w-full z-10 pb-16 pt-8">
      <div className={containerClassName}>
        {isVideo ? (
          <div className="relative group cursor-pointer" onClick={toggleSound}>
            <video
              ref={videoRef}
              src={media.videoUrl}
              muted={isMuted}
              loop
              playsInline
              preload="auto"
              className={mediaClassName}
              aria-label={altText}
            />
            {/* Sound Toggle Button */}
            <button
              type="button"
              onClick={toggleSound}
              className="absolute top-6 right-6 z-20 flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-xl border border-white/20 text-white font-secondary text-xs font-medium shadow-[0_8px_30px_rgba(0,0,0,0.5)] transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title={isMuted ? 'Click to turn sound on' : 'Click to mute sound'}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                  <span>Click for Sound</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
                  <span>Sound On</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <CaseStudyMedia
            src={media?.imageUrl || legacyImage}
            alt={altText}
            className={mediaClassName}
            sizes={sizes}
          />
        )}
      </div>
    </section>
  );
};

export default PreVideoMedia;
