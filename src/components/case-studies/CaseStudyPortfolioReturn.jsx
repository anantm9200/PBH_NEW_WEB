import { useContext } from 'react';
import { ArrowLeft, ArrowRight, Grid3X3 } from 'lucide-react';
import { GlobalContext } from '../../App';

const CaseStudyPortfolioReturn = ({ navigate, label, SITE_SETTINGS, project }) => {
  const globalData = useContext(GlobalContext);
  const allCaseStudies = globalData?.CASE_STUDIES || [];

  // Find current index based on project id
  const currentId = project?.id || project?._id || '';
  const currentIndex = allCaseStudies.findIndex(cs => cs.id === currentId);

  // Wrap-around prev/next
  const prevIndex = currentIndex <= 0 ? allCaseStudies.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex >= allCaseStudies.length - 1 ? 0 : currentIndex + 1;
  const prevProject = allCaseStudies[prevIndex];
  const nextProject = allCaseStudies[nextIndex];

  return (
    <section className="relative z-10 w-full px-5 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1180px]">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-5 items-stretch">

          {/* ── LEFT: Previous Case Study ── */}
          {prevProject ? (
            <button
              type="button"
              onClick={() => navigate('work/' + prevProject.id)}
              className="group relative flex items-center gap-4 overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.025] px-6 py-6 md:px-7 md:py-8 text-left text-white backdrop-blur-xl transition-all duration-500 hover:border-white/[0.16] hover:bg-white/[0.05] hover:shadow-[0_16px_60px_rgba(104,101,250,0.08)]"
              aria-label={`Previous: ${prevProject.client}`}
            >
              {/* Gradient accent line */}
              <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-[#6865fa]/40 via-transparent to-transparent" />

              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-all duration-300 group-hover:border-[#6865fa]/30 group-hover:bg-[#6865fa]/10">
                <ArrowLeft className="h-4 w-4 text-white/50 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:text-white" />
              </span>

              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="font-secondary text-[10px] font-medium uppercase tracking-[0.35em] text-white/30">
                  Previous
                </span>
                <span className="font-primary text-[15px] font-medium leading-snug text-white/70 transition-colors duration-300 group-hover:text-white md:text-[17px] truncate">
                  {prevProject.client}
                </span>
              </span>
            </button>
          ) : <div />}

          {/* ── CENTER: All Case Studies (9-box grid icon) ── */}
          <button
            type="button"
            onClick={() => navigate('work')}
            className="group relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.025] px-8 py-7 md:px-10 md:py-8 text-white backdrop-blur-xl transition-all duration-500 hover:border-white/[0.16] hover:bg-white/[0.05] hover:shadow-[0_16px_60px_rgba(104,101,250,0.1)]"
            aria-label="All Case Studies"
          >
            {/* Top gradient line */}
            <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f5d35f]/30 to-transparent" />

            {/* 3×3 grid of squares */}
            <span className="grid grid-cols-3 gap-[5px] transition-transform duration-500 group-hover:scale-110">
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className="h-[10px] w-[10px] rounded-[3px] border border-white/15 bg-white/[0.06] transition-all duration-300 group-hover:border-[#6865fa]/40 group-hover:bg-[#6865fa]/15"
                  style={{ transitionDelay: `${i * 25}ms` }}
                />
              ))}
            </span>

            <span className="font-secondary text-[10px] font-medium uppercase tracking-[0.4em] text-white/40 transition-colors duration-300 group-hover:text-white/70 md:text-[11px]">
              {SITE_SETTINGS?.csAllProjects || 'All Case Studies'}
            </span>
          </button>

          {/* ── RIGHT: Next Case Study ── */}
          {nextProject ? (
            <button
              type="button"
              onClick={() => navigate('work/' + nextProject.id)}
              className="group relative flex items-center gap-4 overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.025] px-6 py-6 md:px-7 md:py-8 text-right text-white backdrop-blur-xl transition-all duration-500 hover:border-white/[0.16] hover:bg-white/[0.05] hover:shadow-[0_16px_60px_rgba(104,101,250,0.08)] justify-end"
              aria-label={`Next: ${nextProject.client}`}
            >
              {/* Gradient accent line */}
              <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-transparent to-[#6865fa]/40" />

              <span className="flex min-w-0 flex-col items-end gap-1.5">
                <span className="font-secondary text-[10px] font-medium uppercase tracking-[0.35em] text-white/30">
                  Next
                </span>
                <span className="font-primary text-[15px] font-medium leading-snug text-white/70 transition-colors duration-300 group-hover:text-white md:text-[17px] truncate">
                  {nextProject.client}
                </span>
              </span>

              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-all duration-300 group-hover:border-[#6865fa]/30 group-hover:bg-[#6865fa]/10">
                <ArrowRight className="h-4 w-4 text-white/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
              </span>
            </button>
          ) : <div />}

        </div>
      </div>
    </section>
  );
};

export default CaseStudyPortfolioReturn;
