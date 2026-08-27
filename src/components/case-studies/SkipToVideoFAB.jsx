import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';

const SkipToVideoFAB = ({ theme }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Check if the video section exists
      const videoSection = document.getElementById('video-section');
      if (!videoSection) return;

      const videoRect = videoSection.getBoundingClientRect();
      const isPastHero = window.scrollY > 300; // Show after scrolling past the initial hero
      const isBeforeVideo = videoRect.top > window.innerHeight * 0.5; // Hide when video is on screen

      setIsVisible(isPastHero && isBeforeVideo);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial check
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToVideo = () => {
    const videoSection = document.getElementById('video-section');
    if (videoSection) {
      videoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const ringText = "WATCH THE FILM • WATCH THE FILM • ";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          onClick={scrollToVideo}
          className="fixed bottom-6 right-6 md:bottom-12 md:right-12 z-50 group focus:outline-none"
          aria-label="Skip to video section"
        >
          {/* Outer rotating text ring */}
          <div className="absolute inset-[-40%] pointer-events-none">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="w-full h-full text-[10px] md:text-[12px] font-primary font-bold tracking-[0.2em] uppercase text-white/50 group-hover:text-white/90 transition-colors duration-500 origin-center"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                <path
                  id="textPath"
                  d="M 50, 50 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                  fill="none"
                />
                <text fill="currentColor">
                  <textPath href="#textPath" startOffset="0%">
                    {ringText}
                  </textPath>
                </text>
              </svg>
            </motion.div>
          </div>

          {/* Inner Glassmorphic Button */}
          <div 
            className="w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-500 ease-out"
            style={{
              background: `radial-gradient(circle at top left, rgba(255,255,255,0.15), rgba(255,255,255,0.05))`,
              borderColor: 'rgba(255, 255, 255, 0.2)',
              boxShadow: `0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px inset rgba(255, 255, 255, 0.1)`
            }}
          >
            {/* Hover Glow */}
            <div 
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                boxShadow: `0 0 30px ${theme?.primary || '#8a70d6'}80`
              }}
            />
            
            <Play className="w-5 h-5 md:w-6 md:h-6 text-white translate-x-[2px] transition-transform duration-300 group-hover:scale-110 relative z-10" fill="currentColor" />
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default SkipToVideoFAB;
