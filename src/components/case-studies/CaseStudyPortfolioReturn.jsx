import { useContext } from 'react';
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

const CaseStudyPortfolioReturn = ({ navigate, label, SITE_SETTINGS, project }) => {
  const globalData = useContext(GlobalContext);
  const allCaseStudies = globalData?.CASE_STUDIES || [];

  const currentId = project?.id || project?._id || '';
  const currentIndex = allCaseStudies.findIndex(cs => cs.id === currentId);

  const prevIndex = currentIndex <= 0 ? allCaseStudies.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex >= allCaseStudies.length - 1 ? 0 : currentIndex + 1;
  const prevProject = allCaseStudies[prevIndex];
  const nextProject = allCaseStudies[nextIndex];

  const prevColor = prevProject?.colors?.[0] || '#6865fa';
  const centerColor = project?.colors?.[0] || '#6865fa';
  const nextColor = nextProject?.colors?.[0] || '#f5d35f';

  return (
    <section className="relative z-10 w-full overflow-hidden">
      {/* ── Rich gradient background ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0c185c]/40 to-[#010836]/60" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#6865fa]/[0.06] via-transparent to-[#6865fa]/[0.06]" />

      {/* ── Animated ambient orbs (Dynamic Colors) ── */}
      <motion.div
        animate={{ opacity: [0.15, 0.3, 0.15], scale: [1, 1.15, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[-40%] left-[10%] w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: `radial-gradient(circle, ${hexToRgba(prevColor, 0.25)} 0%, transparent 70%)` }}
      />
      <motion.div
        animate={{ opacity: [0.1, 0.25, 0.1], scale: [1, 1.2, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute bottom-[-40%] right-[10%] w-[350px] h-[350px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: `radial-gradient(circle, ${hexToRgba(nextColor, 0.15)} 0%, transparent 70%)` }}
      />

      {/* ── Top decorative line ── */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6865fa]/30 to-transparent" />

      {/* ── Content ── */}
      <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center w-full py-16 md:py-20">

        {/* ── LEFT: Previous Case Study ── */}
        {prevProject ? (
          <motion.button
            type="button"
            onClick={() => navigate('work/' + prevProject.id)}
            whileHover={{ x: -4 }}
            className="group flex items-center gap-5 px-8 md:px-14 lg:px-20 py-8 text-left transition-all duration-500 hover:bg-white/[0.04]"
            aria-label={`Previous: ${prevProject.client}`}
          >
            <motion.span
              whileHover={{ scale: 1.1 }}
              style={{
                borderColor: 'rgba(255,255,255,0.15)',
                backgroundColor: 'rgba(255,255,255,0.06)'
              }}
              whileTap={{ scale: 0.95 }}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full backdrop-blur-sm transition-all duration-400"
              onHoverStart={(e) => {
                e.target.style.borderColor = hexToRgba(prevColor, 0.5);
                e.target.style.backgroundColor = hexToRgba(prevColor, 0.2);
                e.target.style.boxShadow = `0 0 24px ${hexToRgba(prevColor, 0.25)}`;
              }}
              onHoverEnd={(e) => {
                e.target.style.borderColor = 'rgba(255,255,255,0.15)';
                e.target.style.backgroundColor = 'rgba(255,255,255,0.06)';
                e.target.style.boxShadow = 'none';
              }}
            >
              <ArrowLeft className="h-5 w-5 text-white/50 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:text-white" />
            </motion.span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="t-label transition-colors duration-300" style={{ color: hexToRgba(prevColor, 0.6) }}
                onMouseEnter={(e) => e.target.style.color = prevColor}
                onMouseLeave={(e) => e.target.style.color = hexToRgba(prevColor, 0.6)}
              >
                Previous
              </span>
              <span className="t-body font-medium text-white/80 transition-colors duration-300 group-hover:text-white truncate">
                {prevProject.client}
              </span>
            </span>
          </motion.button>
        ) : <div />}

        {/* ── CENTER: All Case Studies ── */}
        <motion.button
          type="button"
          onClick={() => navigate('work')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="group flex flex-col items-center justify-center gap-5 px-12 py-8 transition-all duration-500 hover:bg-white/[0.04] border-y md:border-y-0 md:border-x border-white/[0.08]"
          aria-label="All Case Studies"
        >
          {/* Animated 3×3 grid */}
          <span className="grid grid-cols-3 gap-[6px] transition-transform duration-500">
            {Array.from({ length: 9 }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
                style={{
                  borderColor: hexToRgba(centerColor, 0.3),
                  backgroundColor: hexToRgba(centerColor, 0.1)
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = hexToRgba(centerColor, 0.6);
                  e.target.style.backgroundColor = hexToRgba(centerColor, 0.25);
                  e.target.style.boxShadow = `0 0 8px ${hexToRgba(centerColor, 0.3)}`;
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = hexToRgba(centerColor, 0.3);
                  e.target.style.backgroundColor = hexToRgba(centerColor, 0.1);
                  e.target.style.boxShadow = 'none';
                }}
                className="h-[11px] w-[11px] rounded-[3px] transition-all duration-300"
              />
            ))}
          </span>
          <span className="t-label text-white/50 transition-colors duration-300 group-hover:text-white/90">
            {SITE_SETTINGS?.csAllProjects || 'All Case Studies'}
          </span>
        </motion.button>

        {/* ── RIGHT: Next Case Study ── */}
        {nextProject ? (
          <motion.button
            type="button"
            onClick={() => navigate('work/' + nextProject.id)}
            whileHover={{ x: 4 }}
            className="group flex items-center gap-5 px-8 md:px-14 lg:px-20 py-8 text-right justify-end transition-all duration-500 hover:bg-white/[0.04]"
            aria-label={`Next: ${nextProject.client}`}
          >
            <span className="flex min-w-0 flex-col items-end gap-2">
              <span className="t-label transition-colors duration-300" style={{ color: hexToRgba(nextColor, 0.5) }}
                onMouseEnter={(e) => e.target.style.color = nextColor}
                onMouseLeave={(e) => e.target.style.color = hexToRgba(nextColor, 0.5)}
              >
                Next
              </span>
              <span className="t-body font-medium text-white/80 transition-colors duration-300 group-hover:text-white truncate">
                {nextProject.client}
              </span>
            </span>
            <motion.span
              whileHover={{ scale: 1.1 }}
              style={{
                borderColor: 'rgba(255,255,255,0.15)',
                backgroundColor: 'rgba(255,255,255,0.06)'
              }}
              whileTap={{ scale: 0.95 }}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full backdrop-blur-sm transition-all duration-400"
              onHoverStart={(e) => {
                e.target.style.borderColor = hexToRgba(nextColor, 0.5);
                e.target.style.backgroundColor = hexToRgba(nextColor, 0.2);
                e.target.style.boxShadow = `0 0 24px ${hexToRgba(nextColor, 0.25)}`;
              }}
              onHoverEnd={(e) => {
                e.target.style.borderColor = 'rgba(255,255,255,0.15)';
                e.target.style.backgroundColor = 'rgba(255,255,255,0.06)';
                e.target.style.boxShadow = 'none';
              }}
            >
              <ArrowRight className="h-5 w-5 text-white/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
            </motion.span>
          </motion.button>
        ) : <div />}

      </div>

      {/* ── Bottom decorative line ── */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6865fa]/20 to-transparent" />
    </section>
  );
};

export default CaseStudyPortfolioReturn;
