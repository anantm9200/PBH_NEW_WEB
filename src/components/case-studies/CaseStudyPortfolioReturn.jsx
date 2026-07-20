import { useContext } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlobalContext } from '../../App';

const CaseStudyPortfolioReturn = ({ navigate, label, SITE_SETTINGS, project }) => {
  const globalData = useContext(GlobalContext);
  const allCaseStudies = globalData?.CASE_STUDIES || [];

  const currentId = project?.id || project?._id || '';
  const currentIndex = allCaseStudies.findIndex(cs => cs.id === currentId);

  const prevIndex = currentIndex <= 0 ? allCaseStudies.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex >= allCaseStudies.length - 1 ? 0 : currentIndex + 1;
  const prevProject = allCaseStudies[prevIndex];
  const nextProject = allCaseStudies[nextIndex];

  return (
    <section className="relative z-10 w-full overflow-hidden">
      {/* ── Rich gradient background ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0c185c]/40 to-[#010836]/60" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#6865fa]/[0.06] via-transparent to-[#6865fa]/[0.06]" />

      {/* ── Animated ambient orbs ── */}
      <motion.div
        animate={{ opacity: [0.15, 0.3, 0.15], scale: [1, 1.15, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[-40%] left-[10%] w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(104,101,250,0.25) 0%, transparent 70%)' }}
      />
      <motion.div
        animate={{ opacity: [0.1, 0.25, 0.1], scale: [1, 1.2, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute bottom-[-40%] right-[10%] w-[350px] h-[350px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(245,211,95,0.15) 0%, transparent 70%)' }}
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
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-sm transition-all duration-400 group-hover:border-[#6865fa]/50 group-hover:bg-[#6865fa]/20 group-hover:shadow-[0_0_24px_rgba(104,101,250,0.25)]"
            >
              <ArrowLeft className="h-5 w-5 text-white/50 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:text-white" />
            </motion.span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="t-label text-[#6865fa]/60 group-hover:text-[#6865fa] transition-colors duration-300">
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
                className="h-[11px] w-[11px] rounded-[3px] border border-[#6865fa]/30 bg-[#6865fa]/10 transition-all duration-300 group-hover:border-[#6865fa]/60 group-hover:bg-[#6865fa]/25 group-hover:shadow-[0_0_8px_rgba(104,101,250,0.3)]"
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
              <span className="t-label text-[#f5d35f]/50 group-hover:text-[#f5d35f] transition-colors duration-300">
                Next
              </span>
              <span className="t-body font-medium text-white/80 transition-colors duration-300 group-hover:text-white truncate">
                {nextProject.client}
              </span>
            </span>
            <motion.span
              whileHover={{ scale: 1.1 }}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-sm transition-all duration-400 group-hover:border-[#f5d35f]/50 group-hover:bg-[#f5d35f]/20 group-hover:shadow-[0_0_24px_rgba(245,211,95,0.2)]"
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
