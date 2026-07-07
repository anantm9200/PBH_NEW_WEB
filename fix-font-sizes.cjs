#!/usr/bin/env node
/**
 * Font Size Standardization Script
 * Replaces all rogue font sizes in App.jsx with the 3 allowed utility classes:
 * - t-display (headings)
 * - t-body (body copy)
 * - t-label (eyebrows/tags)
 * 
 * Exception: Homepage hero title with clamp() is preserved.
 */

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf-8');
const originalContent = content;

// Track changes
let changeCount = 0;

function replaceAll(search, replace) {
  const before = content;
  content = content.split(search).join(replace);
  const count = (before.length - content.length) / (search.length - replace.length);
  if (before !== content) {
    changeCount++;
    console.log(`  ✓ Replaced "${search}" → "${replace}"`);
  }
}

// ═══════════════════════════════════════════════════════════════
// PHASE 1: Replace inline sizes that are ALREADY the t-body values
// These are elements using raw sizes instead of the utility class
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 1: Inline t-body sizes → t-body class ──');

// Pattern: elements with inline text-[17px] md:text-[22px] that should use t-body
// But be careful: some of these are WITHIN t-body class already (via @apply)
// We only want to replace standalone inline usage

replaceAll('text-[17px] md:text-[22px]', 't-body');

// ═══════════════════════════════════════════════════════════════
// PHASE 2: Page hero titles — keep as t-display
// These use text-4xl md:text-7xl lg:text-8xl
// Exception: homepage hero with clamp() is untouched
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 2: Page hero titles → t-display ──');

// About hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-12 tracking-tight max-w-5xl font-primary"',
  'className="t-display font-light mb-12 tracking-tight max-w-5xl"'
);

// Story hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-16 tracking-tight font-primary"',
  'className="t-display font-light mb-16 tracking-tight"'
);

// Team hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-24 tracking-tight font-primary"',
  'className="t-display font-light mb-24 tracking-tight"'
);

// Method hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-24 tracking-tight font-primary max-w-4xl"',
  'className="t-display font-light mb-24 tracking-tight max-w-4xl"'
);

// Services hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-6 tracking-tight max-w-4xl font-primary whitespace-pre-wrap"',
  'className="t-display font-light mb-6 tracking-tight max-w-4xl whitespace-pre-wrap"'
);

// Route detail hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-6 tracking-tight font-primary text-white"',
  'className="t-display font-light mb-6 tracking-tight text-white"'
);

// Contact hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-6 tracking-tight font-primary"',
  'className="t-display font-light mb-6 tracking-tight"'
);

// Journal hero
replaceAll(
  'className="text-4xl md:text-7xl lg:text-8xl font-light mb-6 tracking-tight font-primary whitespace-pre-wrap"',
  'className="t-display font-light mb-6 tracking-tight whitespace-pre-wrap"'
);

// Work page hero
replaceAll(
  'className="text-3xl md:text-7xl lg:text-8xl font-light tracking-tight mb-6 font-primary leading-tight">Credentials',
  'className="t-display font-light tracking-tight mb-6 leading-tight">Credentials'
);

// Journal article hero
replaceAll(
  'className="text-3xl md:text-7xl lg:text-8xl font-light tracking-tight mb-8 font-primary leading-tight"',
  'className="t-display font-light tracking-tight mb-8 leading-tight"'
);

// Route detail expand hero
replaceAll(
  'className="text-3xl md:text-7xl lg:text-8xl font-light mb-6 tracking-tight font-primary text-white"',
  'className="t-display font-light mb-6 tracking-tight text-white"'
);

// Contact step numbers (decorative large text)
replaceAll(
  'className="absolute top-0 right-0 p-4 text-4xl md:text-7xl lg:text-8xl font-primary italic text-white/5 group-hover:text-white/10 transition-colors"',
  'className="absolute top-0 right-0 p-4 t-display italic text-white/5 group-hover:text-white/10 transition-colors"'
);

// ═══════════════════════════════════════════════════════════════
// PHASE 3: Section sub-headings (text-xl md:text-2xl) → t-display
// These are h2, h3, h4 section titles
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 3: Section headings text-xl md:text-2xl → t-display ──');

// Common pattern: "text-xl md:text-2xl font-light mb-X font-primary"
replaceAll('text-xl md:text-2xl font-light mb-2 font-primary', 't-display font-light mb-2');
replaceAll('text-xl md:text-2xl font-light mb-4 font-primary', 't-display font-light mb-4');
replaceAll('text-xl md:text-2xl font-light mb-6 font-primary', 't-display font-light mb-6');
replaceAll('text-xl md:text-2xl font-light mb-8 font-primary', 't-display font-light mb-8');
replaceAll('text-xl md:text-2xl font-light mb-10 font-primary', 't-display font-light mb-10');
replaceAll('text-xl md:text-2xl font-light mb-12 font-primary', 't-display font-light mb-12');
replaceAll('text-xl md:text-2xl font-light mb-16 font-primary', 't-display font-light mb-16');

// With text-center
replaceAll('text-xl md:text-2xl font-light mb-8 font-primary text-center', 't-display font-light mb-8 text-center');
replaceAll('text-xl md:text-2xl font-light mb-10 font-primary text-center', 't-display font-light mb-10 text-center');
replaceAll('text-xl md:text-2xl font-light mb-12 font-primary text-center', 't-display font-light mb-12 text-center');
replaceAll('text-xl md:text-2xl font-light mb-16 font-primary text-center', 't-display font-light mb-16 text-center');

// With text-white
replaceAll('text-xl md:text-2xl font-light mb-4 font-primary text-white', 't-display font-light mb-4 text-white');
replaceAll('text-xl md:text-2xl font-light mb-6 font-primary text-white', 't-display font-light mb-6 text-white');

// With border-b
replaceAll('text-xl md:text-2xl font-light mb-12 font-primary border-b border-white/10 pb-6', 't-display font-light mb-12 border-b border-white/10 pb-6');
replaceAll('text-xl md:text-2xl font-light mb-10 border-b border-white/10 pb-6 font-primary text-white', 't-display font-light mb-10 border-b border-white/10 pb-6 text-white');

// font-medium variants (bolder sub-headings)
replaceAll('text-xl md:text-2xl font-medium text-white mb-2 font-primary', 't-display font-medium text-white mb-2');
replaceAll('text-xl md:text-2xl font-medium text-white mb-3 font-primary', 't-display font-medium text-white mb-3');
replaceAll('text-xl md:text-2xl font-medium text-white mb-6 font-primary', 't-display font-medium text-white mb-6');
replaceAll('text-xl md:text-2xl font-medium mb-8 text-white font-primary', 't-display font-medium mb-8 text-white');

// Route title with color style
replaceAll('text-xl md:text-2xl font-light mb-4 lg:mb-6 font-primary', 't-display font-light mb-4 lg:mb-6');

// Other text-xl md:text-2xl patterns
replaceAll('text-xl md:text-2xl font-light font-primary leading-tight text-white/90', 't-display font-light leading-tight text-white/90');
replaceAll('text-xl md:text-2xl font-primary tracking-tight text-white/80', 't-display tracking-tight text-white/80');
replaceAll('text-xl md:text-2xl font-primary tracking-tight text-white/90', 't-display tracking-tight text-white/90');
replaceAll('text-xl md:text-2xl font-primary italic text-white/30', 't-display italic text-white/30');
replaceAll('text-xl md:text-2xl font-primary text-white mt-12 mb-6', 't-display text-white mt-12 mb-6');

// Journal article titles
replaceAll('text-xl md:text-2xl font-light mb-8 font-primary group-hover:text-white/80 transition-colors leading-tight max-w-2xl', 't-display font-light mb-8 group-hover:text-white/80 transition-colors leading-tight max-w-2xl');
replaceAll('text-xl md:text-2xl font-light text-white mb-6 group-hover:text-white/80 transition-colors leading-snug font-primary', 't-display font-light text-white mb-6 group-hover:text-white/80 transition-colors leading-snug');
replaceAll('text-xl md:text-2xl font-medium text-white mb-6 font-primary group-hover:text-white/80', 't-display font-medium text-white mb-6 group-hover:text-white/80');
replaceAll('text-xl md:text-2xl font-light mb-4 text-white group-hover:text-white/80 transition-colors font-primary', 't-display font-light mb-4 text-white group-hover:text-white/80 transition-colors');

// ═══════════════════════════════════════════════════════════════
// PHASE 4: Body-level text-xl md:text-2xl on <p> elements → t-body
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 4: Body text text-xl md:text-2xl → t-body ──');

// Contact info text
replaceAll('className="text-xl md:text-2xl text-white"', 'className="t-body text-white"');

// Spark paragraphs 
replaceAll('className="text-xl md:text-2xl text-white mb-10 leading-tight max-w-4xl"', 'className="t-body text-white mb-10 leading-tight max-w-4xl"');

// Story page stagger group
replaceAll('className="space-y-8 text-xl md:text-2xl font-light text-white/70 font-secondary leading-relaxed mb-32 w-full"', 'className="space-y-8 t-body text-white/70 mb-32 w-full"');

// Purpose text (larger display)
replaceAll('className="text-2xl md:text-5xl font-light font-primary leading-tight max-w-4xl mx-auto text-white/90"', 'className="t-display font-light leading-tight max-w-4xl mx-auto text-white/90"');
replaceAll('className="text-2xl md:text-5xl font-light mb-8 font-primary leading-tight max-w-4xl mx-auto"', 'className="t-display font-light mb-8 leading-tight max-w-4xl mx-auto"');

// ═══════════════════════════════════════════════════════════════
// PHASE 5: Standalone text-xl → t-body
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 5: Standalone text-xl → t-body ──');

replaceAll('className="text-xl font-light text-white/90 leading-relaxed relative z-10"', 'className="t-body text-white/90 relative z-10"');
replaceAll('className="text-xl font-medium text-white mb-3 font-primary relative z-10"', 'className="t-body font-medium text-white mb-3 relative z-10"');
replaceAll('className="text-xl font-medium text-white mb-2 font-primary"', 'className="t-body font-medium text-white mb-2"');
replaceAll('className="text-xl font-medium mb-4 text-white font-primary"', 'className="t-body font-medium mb-4 text-white"');
replaceAll('className="text-xl font-medium mb-2 font-primary"', 'className="t-body font-medium mb-2"');
replaceAll('className="text-xl font-semibold text-white font-primary tracking-tight leading-tight"', 'className="t-body font-semibold text-white tracking-tight leading-tight"');

// ═══════════════════════════════════════════════════════════════
// PHASE 6: CTA Buttons with rogue sizes → t-body
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 6: CTA button text → t-body ──');

replaceAll('className="px-12 py-5 text-xl md:text-2xl"', 'className="px-12 py-5 t-body"');

// ═══════════════════════════════════════════════════════════════
// PHASE 7: text-sm → t-label
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 7: text-sm → t-label ──');

// "Featured" badge
replaceAll('text-black text-sm font-semibold font-secondary', 'text-black t-label');

// ═══════════════════════════════════════════════════════════════
// PHASE 8: Misc rogue sizes
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 8: Misc rogue sizes ──');

// text-[16px] → t-body
replaceAll('font-secondary text-[16px] md:text-[17px] font-semibold', 'font-secondary t-body font-semibold');

// Watermark text (decorative italic text behind cards)
replaceAll('className="font-primary italic text-white/10 text-5xl"', 'className="font-primary italic text-white/10 t-display"');

// Portfolio card titles
replaceAll('className="font-primary text-white text-xl font-semibold leading-snug mb-1 drop-shadow-md"', 'className="font-primary text-white t-body font-semibold leading-snug mb-1 drop-shadow-md"');

// Lead dashboard title
replaceAll('className="text-xl md:text-2xl font-light mb-2 font-primary">Lead Intelligence Dashboard', 'className="t-display font-light mb-2">Lead Intelligence Dashboard');

// Footer logo
replaceAll('className="font-primary flex items-center gap-3 text-xl font-medium tracking-wide mb-6 cursor-pointer"', 'className="font-primary flex items-center gap-3 t-body font-medium tracking-wide mb-6 cursor-pointer"');

// ═══════════════════════════════════════════════════════════════
// PHASE 9: Navigation header
// ═══════════════════════════════════════════════════════════════

console.log('\n── Phase 9: Navigation ──');

// Home page nav sections
replaceAll('className="text-xl md:text-2xl font-light mb-4 text-white font-primary">Consulting Ecosystems', 'className="t-display font-light mb-4 text-white">Consulting Ecosystems');
replaceAll('className="text-xl md:text-2xl font-medium text-white mb-2 font-primary">{route.title}', 'className="t-display font-medium text-white mb-2">{route.title}');
replaceAll('className="text-xl md:text-2xl font-light mb-4 text-white font-primary">Selected Work', 'className="t-display font-light mb-4 text-white">Selected Work');
replaceAll('className="text-xl md:text-2xl font-light mb-4 text-white font-primary">Who We Are', 'className="t-display font-light mb-4 text-white">Who We Are');
replaceAll('className="text-xl md:text-2xl font-medium text-white mb-2 font-primary">About PBH', 'className="t-display font-medium text-white mb-2">About PBH');
replaceAll('className="text-xl md:text-2xl font-medium text-white mb-2 font-primary">The PBH Method', 'className="t-display font-medium text-white mb-2">The PBH Method');
replaceAll('className="text-xl md:text-2xl font-medium text-white mb-2 font-primary">Our Story', 'className="t-display font-medium text-white mb-2">Our Story');
replaceAll('className="text-xl md:text-2xl font-medium text-white mb-2 font-primary">The Team', 'className="t-display font-medium text-white mb-2">The Team');

// Assessment modals
replaceAll('className="text-xl md:text-2xl font-light text-white mb-2 relative z-10 font-primary"', 'className="t-display font-light text-white mb-2 relative z-10"');
replaceAll('className="text-xl md:text-2xl font-light mb-2 text-white font-primary"', 'className="t-display font-light mb-2 text-white"');
replaceAll('className="text-xl md:text-2xl font-light mb-4 text-white font-primary">Missing Prerequisites', 'className="t-display font-light mb-4 text-white">Missing Prerequisites');
replaceAll('className="text-xl md:text-2xl font-light mb-4 text-white font-primary">Warning: Breaking Dependencies', 'className="t-display font-light mb-4 text-white">Warning: Breaking Dependencies');

// Read more popup
replaceAll('className="text-xl md:text-2xl font-light mb-4 text-white font-primary">{readMorePopup.title}', 'className="t-display font-light mb-4 text-white">{readMorePopup.title}');

// ═══════════════════════════════════════════════════════════════
// FINAL CHECK: Remaining rogue sizes
// ═══════════════════════════════════════════════════════════════

// Count remaining rogue patterns
const roguePatterns = [
  /text-xl(?!\s)/g,
  /text-2xl/g,
  /text-3xl/g,
  /text-4xl(?![\s,])/g,
  /text-5xl/g,
  /text-7xl/g,
  /text-8xl/g,
  /text-sm/g,
  /text-lg/g,
];

let remainingCount = 0;
const lines = content.split('\n');
lines.forEach((line, i) => {
  // Skip the homepage hero with clamp (exception)
  if (line.includes('clamp(')) return;
  // Skip CSS-related lines
  if (line.includes('@apply')) return;
  // Skip comments
  if (line.trim().startsWith('//') || line.trim().startsWith('/*')) return;
  // Skip data/string content
  if (line.includes("'text-xl'") || line.includes('"text-xl"')) return;
  
  for (const pattern of roguePatterns) {
    const matches = line.match(pattern);
    if (matches) {
      remainingCount += matches.length;
    }
  }
});

console.log(`\n═══ Summary ═══`);
console.log(`Total replacements made: ${changeCount}`);
console.log(`Remaining rogue size instances: ${remainingCount}`);

// Write the modified file
fs.writeFileSync(filePath, content, 'utf-8');
console.log('\n✓ File saved successfully.');
