import { motion } from 'framer-motion';

/**
 * CaseStudyTeamCredits
 * A reusable, CMS-driven credits section shown at the bottom of every case study.
 * Reads `project.teamCredits` ({ heading, subtext, members: [{ name, title }] }).
 * Renders nothing when there are no members, so studies without credits stay clean.
 * Members are unlimited and fully editable from Sanity.
 */

const EASE = [0.16, 1, 0.3, 1];
const ACCENTS = ['#6865fa', '#d4cefc', '#ffcd00']; // brand trio: purple · periwinkle · yellow

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
const hexToRgba = (hex, opacity) => {
  if (!hex) return `rgba(34, 211, 238, ${opacity})`;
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
  
  const clientStr = cs?.client?.toLowerCase() || '';
  if (clientStr.includes('piston')) return '#93c572';
  if (clientStr.includes('ega')) return '#d47b4a';
  if (clientStr.includes('param')) return '#c0906e';
  if (clientStr.includes('bellavita')) return '#d4af37';
  if (clientStr.includes('chien')) return '#d4af37';
  if (clientStr.includes('earthy')) return '#fcbcb8';
  if (clientStr.includes('hero')) return '#60a5fa';
  if (clientStr.includes('leverage')) return '#b62841';
  if (clientStr.includes('sayre')) return '#4bc0c0';
  if (clientStr.includes('veauli')) return '#ffb6b9';
  if (clientStr.includes('world')) return '#c5a059';
  if (clientStr.includes('best')) return '#ffffff';
  if (clientStr.includes('leading business family')) return '#cbb9ef';
  if (clientStr.includes('snow leopard')) return '#6865fa';
  if (clientStr.includes('arise')) return '#6865fa';
  if (clientStr.includes('firefox')) return '#e25114';
  if (clientStr.includes('back to roots')) return '#e6a456';
  if (clientStr.includes('fermentech')) return '#E8721A';
  
  if (cs?.type === 'purple') return '#AF73DD';
  if (cs?.type === 'blue') return '#2A97D9';
  if (cs?.type === 'accent') return '#FFCD00';
  if (cs?.type === 'green') return '#93D435';
  
  return fallback;
};

const getCaseStudyBg = (project) => {
  const name = (project?.client || project?.title || '').toLowerCase();
  if (name.includes('param')) return '#130d09';
  if (name.includes('bellavita')) return '#1a110a';
  if (name.includes('chien')) return '#0a1a1f';
  if (name.includes('earthy')) return '#1f0c0f';
  if (name.includes('hero')) return '#1a1f35';
  if (name.includes('leverage')) return '#240410';
  if (name.includes('sayre')) return '#081c22';
  if (name.includes('veauli')) return '#1f1313';
  if (name.includes('world')) return '#011026';
  if (name.includes('best')) return '#c45a0b';
  if (name.includes('leading')) return '#010d54';
  if (name.includes('ega')) return '#1c0f0a';
  if (name.includes('piston')) return '#0f1c14';
  if (name.includes('arise')) return '#010d54';
  if (name.includes('firefox')) return '#0d0600';
  if (name.includes('fermentech')) return '#464c42';
  if (name.includes('kanti')) return '#3b2c4d';
  if (name.includes('kafe')) return '#124354';
  if (name.includes('navankur')) return '#5c4b37';
  if (name.includes('back to roots') || name.includes('sunburst')) return '#1E120D';
  if (name.includes('creators connect')) return '#2a1b41';
  if (name.includes('observer research') || name.includes('orf')) return '#4A143C';
  if (name.includes('american chemical')) return '#4B7AB8';
  if (name.includes('snow leopard')) return '#001e2e';
  if (name.includes('india global forum') || name.includes('igf')) return '#082624';
  if (name.includes('albatross')) return '#0a1628';
  if (name.includes('hale')) return '#6865fa';
  return '#010d54';
};

const getLuminance = (hex) => {
  if (!hex || typeof hex !== 'string') return 0;
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(char => char + char).join('');
  if (c.length !== 6) return 0;
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  const a = [r, g, b].map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
};

const CaseStudyTeamCredits = ({ project, bgDeep = 'transparent', brandColor }) => {
  const clientStr = (project?.client || project?.title || '').toLowerCase();
  const calculatedBrand = getBrandColor(project, '#22d3ee');
  const finalBrandColor = (clientStr.includes('creators connect') ? '#d4cefc' : (brandColor || calculatedBrand));
  const credits = project?.teamCredits;
  const members = (credits?.members || []).filter((m) => m && (m.name || m.title));
  if (members.length === 0) return null;

  // Determine if the case study background is light/mid-tone (e.g. HALE, ACS) or deep dark
  const actualBg = (bgDeep && bgDeep !== 'transparent') ? bgDeep : getCaseStudyBg(project);
  const isLightBg = getLuminance(actualBg) > 0.12;

  // Forcibly override the casual CMS title to a more professional one
  const rawHeading = credits?.heading || 'Project Architects';
  const heading = rawHeading.toLowerCase().includes('minds behind the magic') 
    ? 'Project Architects' 
    : rawHeading;
    
  const subtext = credits?.subtext;

  // Per-case-study high-contrast text colors:
  // HALE: dark blue (not black) on vibrant purple bg
  // Navankur: deep rich amber-brown on warm brown bg
  // ACS / other light bgs: deep indigo at 100% opacity
  // Dark bgs: 100% opaque vivid brand tone for titles, bold white for names
  let titleColor, dotColor, nameColor, tagColor, headingColor, accentGrad;

  if (clientStr.includes('hale')) {
    // Bright yellow titles + white names — maximum visibility and variation on vibrant purple bg
    titleColor = '#FFCD00'; dotColor = '#FFCD00'; nameColor = '#ffffff';
    tagColor = '#FFCD00'; headingColor = '#ffffff';
    accentGrad = 'linear-gradient(to right, #FFCD00, #F5A623)';
  } else if (clientStr.includes('fermentech')) {
    // Bright vivid orange — high visibility against olive-green #464c42 bg
    titleColor = '#FF8C33'; dotColor = '#FF8C33'; nameColor = '#ffffff';
    tagColor = '#FF8C33'; headingColor = '#F5F0EB';
    accentGrad = 'linear-gradient(to right, #FF8C33, #FFB366)';
  } else if (clientStr.includes('navankur')) {
    // Deep dark roast brown (clearly dark brown, high contrast title tone)
    titleColor = '#6c2405'; dotColor = '#6c2405'; nameColor = '#ffffff';
    tagColor = '#6c2405'; headingColor = null;
    accentGrad = 'linear-gradient(to right, #6c2405, #9a3412)';
  } else if (isLightBg) {
    titleColor = '#312e81'; dotColor = '#312e81'; nameColor = '#262262';
    tagColor = '#312e81'; headingColor = '#262262';
    accentGrad = 'linear-gradient(to right, #312e81, #4338ca)';
  } else {
    titleColor = finalBrandColor || '#c4b5fd';
    dotColor = finalBrandColor || '#c4b5fd';
    nameColor = '#ffffff';
    tagColor = null; headingColor = null;
    accentGrad = `linear-gradient(to right, var(--brand-color), #8b5cf6, #d946ef)`;
  }

  return (
    <section
      className="relative w-full overflow-hidden py-24 md:py-32 px-6 md:px-12"
      style={{ 
        backgroundColor: bgDeep, 
        isolation: 'isolate',
        '--brand-color': finalBrandColor,
        '--brand-color-30': hexToRgba(finalBrandColor, 0.3),
        '--brand-color-60': hexToRgba(finalBrandColor, 0.6)
      }}
    >
      {/* Ambient brand glows — hidden on mobile for performance */}
      <div
        className="hidden md:block pointer-events-none absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full mix-blend-screen blur-[150px] opacity-40"
        style={{ background: 'radial-gradient(circle, #6865FA 0%, transparent 70%)', willChange: 'transform' }}
      />
      <div
        className="hidden md:block pointer-events-none absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full mix-blend-screen blur-[150px] opacity-30"
        style={{ background: 'radial-gradient(circle, #22D3EE 0%, transparent 70%)', willChange: 'transform' }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-start">
          
          {/* Left Column: Heading */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:w-1/3 flex flex-col lg:sticky lg:top-32"
          >
            <div className="inline-flex items-center gap-4 mb-8">
              <span className="h-[1px] w-12" style={{ backgroundColor: tagColor || 'var(--brand-color)' }} />
              <span 
                className="t-body font-bold uppercase tracking-[0.4em]"
                style={{ color: tagColor || 'var(--brand-color)' }}
              >
                Credits & Architecture
              </span>
            </div>
            <h2 className={`t-display font-primary font-bold tracking-tighter leading-[0.9] pb-[0.15em] -mb-[0.15em] ${
              headingColor 
                ? '' 
                : 'text-transparent bg-clip-text bg-gradient-to-br from-white via-white/90 to-white/30 drop-shadow-2xl'
            }`} style={headingColor ? { color: headingColor } : undefined}>
              {heading.split(' ').map((word, i) => (
                 <span key={i} className="block">{word}</span>
              ))}
            </h2>
            {subtext && (
              <p className={`t-body mt-8 max-w-sm ${tagColor ? 'font-medium' : 'text-white/50'}`} style={tagColor ? { color: tagColor, opacity: 0.8 } : undefined}>
                {subtext}
              </p>
            )}
          </motion.div>

          {/* Right Column: Glassmorphic Grid */}
          <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 w-full">
            {members.map((m, i) => (
              <motion.div
                key={`${m.name || 'member'}-${i}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="group relative overflow-hidden rounded-3xl bg-white/[0.02] border border-white/[0.05] p-8 md:p-10 hover:bg-white/[0.04] transition-colors duration-500 flex flex-col h-full min-h-[160px]"
              >
                {/* Internal Ambient Glow on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-purple-500/0 to-cyan-500/0 group-hover:from-indigo-500/10 group-hover:via-purple-500/5 group-hover:to-cyan-500/10 transition-all duration-700 pointer-events-none" />
                
                {m.title && (
                  <p 
                    className="t-body font-bold uppercase tracking-[0.2em] mb-4 transition-colors duration-300 flex items-center gap-3"
                    style={{ color: titleColor }}
                  >
                    <span 
                      className="w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-300" 
                      style={{ 
                        backgroundColor: dotColor,
                        boxShadow: `0 0 10px ${dotColor}`
                      }}
                    />
                    <span className="min-w-0 break-words">{m.title}</span>
                  </p>
                )}
                {m.name && (
                  <p 
                    className={`t-body font-bold leading-tight mt-auto transition-colors duration-300 ${
                      nameColor !== '#ffffff' ? '' : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]'
                    }`}
                    style={{ color: nameColor }}
                  >
                    {m.name}
                  </p>
                )}
                
                {/* Animated Bottom Accent Line */}
                <div 
                  className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-700 ease-out opacity-70"
                  style={{ background: accentGrad }}
                />
              </motion.div>
            ))}
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default CaseStudyTeamCredits;
