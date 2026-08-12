import { useEffect } from 'react';

// Plays a <video> element only while it's near/inside the viewport, pausing
// otherwise so off-screen autoplaying videos don't burn CPU/GPU/bandwidth.
// Mirrors the play/pause-on-visibility pattern already used in MediaRibbon3D.
export function useAutoPlayInView(videoRef, { rootMargin = '200px' } = {}) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const p = video.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [videoRef, rootMargin]);
}
