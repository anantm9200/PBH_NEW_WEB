import { useContext } from 'react';
import { ArrowLeft, ArrowRight, Grid3X3 } from 'lucide-react';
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
    <section className="relative z-10 w-full py-20 md:py-28 border-t border-white/[0.06]">
      {/* Full-width subtle gradient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.015] to-transparent" />

      <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center w-full">

        {/* ── LEFT: Previous Case Study ── */}
        {prevProject ? (
          <button
            type="button"
            onClick={() => navigate('work/' + prevProject.id)}
            className="group flex items-center gap-5 px-6 md:px-12 lg:px-16 py-6 text-left transition-all duration-500 hover:bg-white/[0.03]"
            aria-label={`Previous: ${prevProject.client}`}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-all duration-300 group-hover:border-[#6865fa]/30 group-hover:bg-[#6865fa]/10">
              <ArrowLeft className="h-4 w-4 text-white/40 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:text-white" />
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="t-label text-white/30">
                Previous
              </span>
              <span className="t-body font-medium text-white/60 transition-colors duration-300 group-hover:text-white truncate">
                {prevProject.client}
              </span>
            </span>
          </button>
        ) : <div />}

        {/* ── CENTER: All Case Studies ── */}
        <button
          type="button"
          onClick={() => navigate('work')}
          className="group flex flex-col items-center justify-center gap-4 px-10 py-6 transition-all duration-500 hover:bg-white/[0.03] border-y md:border-y-0 md:border-x border-white/[0.06]"
          aria-label="All Case Studies"
        >
          {/* 3×3 grid */}
          <span className="grid grid-cols-3 gap-[5px] transition-transform duration-500 group-hover:scale-110">
            {Array.from({ length: 9 }).map((_, i) => (
              <span
                key={i}
                className="h-[10px] w-[10px] rounded-[3px] border border-white/15 bg-white/[0.06] transition-all duration-300 group-hover:border-[#6865fa]/40 group-hover:bg-[#6865fa]/15"
                style={{ transitionDelay: `${i * 25}ms` }}
              />
            ))}
          </span>
          <span className="t-label text-white/40 transition-colors duration-300 group-hover:text-white/70">
            {SITE_SETTINGS?.csAllProjects || 'All Case Studies'}
          </span>
        </button>

        {/* ── RIGHT: Next Case Study ── */}
        {nextProject ? (
          <button
            type="button"
            onClick={() => navigate('work/' + nextProject.id)}
            className="group flex items-center gap-5 px-6 md:px-12 lg:px-16 py-6 text-right justify-end transition-all duration-500 hover:bg-white/[0.03]"
            aria-label={`Next: ${nextProject.client}`}
          >
            <span className="flex min-w-0 flex-col items-end gap-1">
              <span className="t-label text-white/30">
                Next
              </span>
              <span className="t-body font-medium text-white/60 transition-colors duration-300 group-hover:text-white truncate">
                {nextProject.client}
              </span>
            </span>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-all duration-300 group-hover:border-[#6865fa]/30 group-hover:bg-[#6865fa]/10">
              <ArrowRight className="h-4 w-4 text-white/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
            </span>
          </button>
        ) : <div />}

      </div>
    </section>
  );
};

export default CaseStudyPortfolioReturn;
