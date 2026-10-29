import { navigationHref, followLink } from '../../lib/navigation';
import { useContext, useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlobalContext } from '../../App';

const hexToRgba = (hex, opacity) => {
  if (!hex) return `rgba(104, 101, 250, ${opacity})`;
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(char => char + char).join('');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const getBrandColor = (cs, fallback) => {
  if (cs?.colors?.length > 0) return cs.colors[0];
  if (cs?.theme?.primary) return cs.theme.primary;
  if (cs?.type === 'purple') return '#AF73DD';
  if (cs?.type === 'blue') return '#2A97D9';
  if (cs?.type === 'accent') return '#FFCD00';
  if (cs?.type === 'green') return '#93D435';
  return fallback;
};

const CaseStudyPortfolioReturn = ({ navigate, label, SITE_SETTINGS, project, brandColor }) => {
  const globalData = useContext(GlobalContext);
  const allCaseStudies = globalData?.CASE_STUDIES || [];

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const currentId = project?.id || project?._id || '';
  const currentIndex = allCaseStudies.findIndex(cs => cs.id === currentId);

  const prevIndex = currentIndex <= 0 ? allCaseStudies.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex >= allCaseStudies.length - 1 ? 0 : currentIndex + 1;
  const prevProject = allCaseStudies[prevIndex];
  const nextProject = allCaseStudies[nextIndex];

  const centerColor = brandColor || getBrandColor(project, '#6865fa');
  const prevColor = centerColor;
  const nextColor = centerColor;

  return (
    <section className="relative z-10 w-full overflow-hidden isolate" style={{ transform: 'translateZ(0)' }}>
      {/* ── Soft blended gradient background ── */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{ background: `linear-gradient(to bottom, transparent 0%, ${hexToRgba(centerColor, 0.05)} 50%, ${hexToRgba(centerColor, 0.15)} 100%)` }} 
      />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent to-black/40" />

      {/* ── Animated ambient orbs (Bolder Colors) ── */}
      <motion.div
        animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.25, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:block absolute top-[-30%] left-[5%] w-[450px] h-[450px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: `radial-gradient(circle, ${hexToRgba(prevColor, 0.5)} 0%, transparent 70%)` }}
      />
      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.3, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="hidden md:block absolute bottom-[-30%] right-[5%] w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: `radial-gradient(circle, ${hexToRgba(nextColor, 0.4)} 0%, transparent 70%)` }}
      />

      {/* ── Top decorative line (Removed for smooth gradient blending) ── */}

      {/* ── Content ── */}
      <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center w-full py-16 md:py-24">

        {/* ── LEFT: Previous Case Study ── */}
        {prevProject ? (
          <motion.a
            type="button"
            href={navigationHref('work/' + prevProject.id)} onClick={followLink(() => navigate('work/' + prevProject.id))}
            whileHover={{ x: -8 }}
            className="group flex items-center gap-6 px-8 md:px-14 lg:px-20 py-8 text-left transition-all duration-500 hover:bg-white/[0.08]"
            aria-label={`Previous: ${prevProject.client}`}
          >
            <motion.span
              whileHover={{ scale: 1.15 }}
              style={{
                borderColor: hexToRgba(prevColor, 0.4),
                backgroundColor: hexToRgba(prevColor, 0.15)
              }}
              whileTap={{ scale: 0.95 }}
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full backdrop-blur-md transition-all duration-400 border shadow-lg"
              onHoverStart={(e) => {
                e.target.style.borderColor = prevColor;
                e.target.style.backgroundColor = hexToRgba(prevColor, 0.3);
                e.target.style.boxShadow = `0 0 30px ${hexToRgba(prevColor, 0.6)}`;
              }}
              onHoverEnd={(e) => {
                e.target.style.borderColor = hexToRgba(prevColor, 0.4);
                e.target.style.backgroundColor = hexToRgba(prevColor, 0.15);
                e.target.style.boxShadow = 'none';
              }}
            >
              <ArrowLeft className="h-6 w-6 transition-all duration-300 group-hover:-translate-x-1" style={{ color: prevColor }} />
            </motion.span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="t-label transition-colors duration-300 font-bold" style={{ color: prevColor }}>
                Previous
              </span>
              <span className="t-body font-bold text-white transition-colors duration-300 group-hover:text-white drop-shadow-md truncate">
                {prevProject.client}
              </span>
            </span>
          </motion.a>
        ) : <div />}

        {/* ── CENTER: All Case Studies ── */}
        <motion.a
          type="button"
          href={navigationHref('work')} onClick={followLink(() => navigate('work'))}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.97 }}
          className="group flex flex-col items-center justify-center gap-6 px-14 py-10 transition-all duration-500 hover:bg-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04] backdrop-blur-sm rounded-3xl mx-4 md:mx-0 shadow-[0_0_40px_rgba(0,0,0,0.2)]"
          aria-label="All Case Studies"
        >
          {/* Animated 3×3 grid */}
          <span className="grid grid-cols-3 gap-[8px] transition-transform duration-500">
            {Array.from({ length: 9 }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0.6 }}
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                style={{
                  borderColor: centerColor,
                  backgroundColor: hexToRgba(centerColor, 0.4)
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = centerColor;
                  e.target.style.boxShadow = `0 0 15px ${centerColor}`;
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = hexToRgba(centerColor, 0.4);
                  e.target.style.boxShadow = 'none';
                }}
                className="h-[14px] w-[14px] rounded-[4px] border-[1.5px] transition-all duration-300 shadow-sm"
              />
            ))}
          </span>
          <span className="t-label font-bold transition-colors duration-300 group-hover:text-white drop-shadow-md" style={{ color: centerColor }}>
            {SITE_SETTINGS?.csAllProjects || 'All Case Studies'}
          </span>
        </motion.a>

        {/* ── RIGHT: Next Case Study ── */}
        {nextProject ? (
          <motion.a
            type="button"
            href={navigationHref('work/' + nextProject.id)} onClick={followLink(() => navigate('work/' + nextProject.id))}
            whileHover={{ x: 8 }}
            className="group flex items-center gap-6 px-8 md:px-14 lg:px-20 py-8 text-right justify-end transition-all duration-500 hover:bg-white/[0.08]"
            aria-label={`Next: ${nextProject.client}`}
          >
            <span className="flex min-w-0 flex-col items-end gap-2">
              <span className="t-label transition-colors duration-300 font-bold" style={{ color: nextColor }}>
                Next
              </span>
              <span className="t-body font-bold text-white transition-colors duration-300 group-hover:text-white drop-shadow-md truncate">
                {nextProject.client}
              </span>
            </span>
            <motion.span
              whileHover={{ scale: 1.15 }}
              style={{
                borderColor: hexToRgba(nextColor, 0.4),
                backgroundColor: hexToRgba(nextColor, 0.15)
              }}
              whileTap={{ scale: 0.95 }}
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full backdrop-blur-md transition-all duration-400 border shadow-lg"
              onHoverStart={(e) => {
                e.target.style.borderColor = nextColor;
                e.target.style.backgroundColor = hexToRgba(nextColor, 0.3);
                e.target.style.boxShadow = `0 0 30px ${hexToRgba(nextColor, 0.6)}`;
              }}
              onHoverEnd={(e) => {
                e.target.style.borderColor = hexToRgba(nextColor, 0.4);
                e.target.style.backgroundColor = hexToRgba(nextColor, 0.15);
                e.target.style.boxShadow = 'none';
              }}
            >
              <ArrowRight className="h-6 w-6 transition-all duration-300 group-hover:translate-x-1" style={{ color: nextColor }} />
            </motion.span>
          </motion.a>
        ) : <div />}

      </div>

      {/* ── Bottom decorative line (Removed for smooth gradient blending) ── */}
    </section>
  );
};

export default CaseStudyPortfolioReturn;
