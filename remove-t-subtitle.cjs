const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.tsx') || file.endsWith('.ts')) { 
      results.push(file);
    }
  });
  return results;
}

const dir = path.join(__dirname, 'src');
const files = walk(dir);

let totalReplaced = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  const originalContent = content;

  // Replace t-subtitle with t-body font-medium font-primary
  // Note: if the element already has font-medium or font-bold, or font-primary, we might create duplicates,
  // but tailwind merges duplicates gracefully. However, to keep code clean, we can just replace it and let Tailwind handle it, 
  // or use a regex to prevent duplicates.
  
  // Actually, replacing `t-subtitle` with `t-body font-medium font-primary` is fine.
  content = content.replace(/\bt-subtitle\b/g, 't-body font-medium font-primary');

  // Clean up potential duplicate classes (e.g. `font-medium font-medium`)
  // Only inside className="" or className={``}
  content = content.replace(/className=(["'])(.*?)\1/g, (match, quote, classes) => {
    // split classes by space, make unique, join back
    const uniqueClasses = [...new Set(classes.split(/\s+/))].filter(Boolean).join(' ');
    return `className=${quote}${uniqueClasses}${quote}`;
  });

  if (content !== originalContent) {
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
    totalReplaced++;
  }
});

console.log(`Successfully removed t-subtitle from ${totalReplaced} files.`);
