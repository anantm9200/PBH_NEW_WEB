const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/components/case-studies');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));
let totalFixes = 0;

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Fix 1: Replace rogue text-[17px] md:text-[19px] with t-body (the standard body size is 17px/22px)
  // These are in tag pills, back buttons, footer labels, etc.
  // Only replace when it's a standalone size definition (not inside t-body which already has it)
  
  // Fix back buttons: replace hardcoded sizes with t-body
  content = content.replace(
    /text-\[16px\] md:text-\[17px\](?!.*t-body)/g,
    'text-[17px] md:text-[22px]'
  );
  content = content.replace(
    /text-\[17px\] md:text-\[19px\](?!.*t-body)/g,
    'text-[17px] md:text-[22px]'
  );

  // Fix 2: Replace rogue text-[15px] md:text-[17px] (Firefox section label) with standard body size
  content = content.replace(
    /text-\[15px\] md:text-\[17px\]/g,
    'text-[17px] md:text-[22px]'
  );

  // Fix 3: Fix duplicate md:text classes like "text-[16px] md:text-[17px] md:text-[16px]"
  content = content.replace(
    /text-\[16px\] md:text-\[17px\] md:text-\[16px\]/g,
    'text-[17px] md:text-[22px]'
  );

  // Fix 4: Replace standalone text-[16px] md:text-[17px] with standard body size  
  content = content.replace(
    /text-\[16px\] md:text-\[17px\]/g,
    'text-[17px] md:text-[22px]'
  );

  // Fix 5: Normalize text-[11px] md:text-[13px] to match t-label exactly (12px/13px)
  content = content.replace(
    /text-\[11px\] md:text-\[13px\]/g,
    'text-[12px] md:text-[13px]'
  );

  if (original !== content) {
    const fixes = (original.length - content.length === 0) ? 
      original.split('\n').filter((l, i) => l !== content.split('\n')[i]).length : 
      'multiple';
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Updated: ${file}`);
    totalFixes++;
  }
});

console.log(`\nTotal files updated: ${totalFixes}`);
