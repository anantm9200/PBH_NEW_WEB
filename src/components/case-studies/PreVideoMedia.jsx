import { useRef } from 'react';
import CaseStudyMedia from './CaseStudyMedia';
import { useAutoPlayInView } from '../../lib/useAutoPlayInView';

// Optional huge pre-video hero media (image / GIF / video) shown just above a
// case study's video section. Shared across the case-study experiences —
// previously copy-pasted per file with a plain `autoPlay` video (which kept
// playing even when scrolled far out of view).
const PreVideoMedia = ({ project, mediaClassName = 'w-full max-h-[85vh] object-contain rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10', containerClassName = 'max-w-[1600px] mx-auto px-6 md:px-12 flex justify-center', sizes }) => {
  const videoRef = useRef(null);
  const media = project?.preVideoMedia;
  const legacyImage = project?.preVideoImage;
  const hasMedia = media?.imageUrl || media?.videoUrl || legacyImage;
  const isVideo = media?.mediaType === 'video' && media?.videoUrl;

  // PERF: only play this large autoplay video while it's near/in view.
  useAutoPlayInView(videoRef);

  if (!hasMedia) return null;

  const altText = media?.alt || 'Pre-video hero media';

  return (
    <section className="relative w-full z-10 pb-16 pt-8">
      <div className={containerClassName}>
        {isVideo ? (
          <video
            ref={videoRef}
            src={media.videoUrl}
            muted
            loop
            playsInline
            preload="metadata"
            className={mediaClassName}
            aria-label={altText}
          />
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
