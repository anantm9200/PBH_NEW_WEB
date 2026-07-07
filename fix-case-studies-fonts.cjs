const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'components', 'case-studies');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') || f.endsWith('.jsx'));

let totalReplaced = 0;

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  const originalContent = content;

  // 1. DISPLAY (Hero titles, massive headings)
  // Matches: text-5xl md:text-7xl lg:text-8xl, text-6xl, text-7xl, text-8xl, etc.
  content = content.replace(/\btext-[56789]xl\b/g, 't-display');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-[56789]xl\b/g, 't-display');
  
  // Specific complex combos for display
  content = content.replace(/\btext-4xl\s+md:text-6xl\s+lg:text-7xl\b/g, 't-display');
  content = content.replace(/\btext-4xl\s+md:text-5xl\s+lg:text-8xl\b/g, 't-display');
  content = content.replace(/\btext-4xl\s+md:text-5xl\s+md:text-7xl\s+lg:text-8xl\b/g, 't-display');
  content = content.replace(/\btext-4xl\s+md:text-5xl\b/g, 't-display');

  // 2. SUBTITLE (Medium headings, section headers)
  // Matches: text-3xl, text-4xl, text-2xl md:text-3xl
  content = content.replace(/\btext-[34]xl\b/g, 't-subtitle');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-[34]xl\b/g, 't-subtitle');
  
  // Specific complex combos for subtitle
  content = content.replace(/\btext-3xl\s+md:text-4xl\s+lg:text-5xl\b/g, 't-subtitle');
  content = content.replace(/\btext-2xl\s+md:text-3xl\b/g, 't-subtitle');
  content = content.replace(/\btext-xl\s+md:text-2xl\s+md:text-4xl\s+md:text-5xl\b/g, 't-subtitle');
  content = content.replace(/\btext-2xl\s+md:text-xl\s+md:text-2xl\b/g, 't-subtitle');
  content = content.replace(/\btext-[2]xl\b/g, 't-subtitle');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-[2]xl\b/g, 't-subtitle');

  // 3. BODY (Paragraphs, standard descriptive text)
  // Matches: text-xl, text-lg, text-[17px], text-[19px]
  content = content.replace(/\btext-(?:xl|lg)\b/g, 't-body');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-(?:xl|lg)\b/g, 't-body');
  content = content.replace(/\btext-\[1[789]px\]\b/g, 't-body');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-\[1[789]px\]\b/g, 't-body');
  
  // Specific complex combos for body
  content = content.replace(/\btext-\[17px\]\s+md:text-\[19px\]\b/g, 't-body');
  content = content.replace(/\btext-\[16px\]\s+md:text-\[17px\]\b/g, 't-body');
  content = content.replace(/\btext-[16]px\b/g, 't-body'); // if any

  // 4. LABEL (Tags, eyebrows, metadata)
  // Matches: text-sm, text-xs, text-base, text-[10px], text-[12px], text-[15px]
  content = content.replace(/\btext-(?:base|sm|xs)\b/g, 't-label');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-(?:base|sm|xs)\b/g, 't-label');
  content = content.replace(/\btext-\[1[0-6]px\]\b/g, 't-label');
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):text-\[1[0-6]px\]\b/g, 't-label');
  
  // Specific complex combos for label
  content = content.replace(/\btext-\[11px\]\s+md:text-\[13px\]\b/g, 't-label');
  content = content.replace(/\btext-\[12px\]\s+md:text-\[13px\]\b/g, 't-label');
  content = content.replace(/\btext-\[15px\]\s+md:text-\[17px\]\b/g, 't-label'); // technically 17px is body but this combo is small tags

  // 5. CLEANUP
  // Remove consecutive duplicates that may have been created (e.g. `t-display t-display t-display` -> `t-display`)
  content = content.replace(/(?:\b(t-display|t-subtitle|t-body|t-label)\b\s*){2,}/g, '$1 ');
  
  // Sometimes it replaces `md:t-display` which is invalid tailwind syntax, let's fix that
  content = content.replace(/\b(?:sm|md|lg|xl|2xl):t-(display|subtitle|body|label)\b/g, ''); 
  
  // Clean up double spaces only inside className strings, not globally
  content = content.replace(/className=(["'])(.*?)\1/g, (match, quote, classes) => {
    return `className=${quote}${classes.replace(/\s{2,}/g, ' ').trim()}${quote}`;
  });

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${file}`);
    totalReplaced++;
  }
});

console.log(`Successfully refactored ${totalReplaced} case study components.`);
