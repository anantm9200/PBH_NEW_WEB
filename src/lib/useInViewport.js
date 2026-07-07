import { useEffect, useRef } from 'react';

// Tracks whether `ref` is near/inside the viewport via a ref (not state) so
// callers can read it inside a rAF/useAnimationFrame loop without triggering
// a re-render on every intersection change. Modeled on the gating pattern
// already used in MediaRibbon3D.
export function useInViewport(ref, { rootMargin = '150px' } = {}) {
  const isVisible = useRef(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { rootMargin }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return isVisible;
}
