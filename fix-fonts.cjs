const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/components/case-studies');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // 1. Fix headings (h1-h6): remove font-secondary, add font-primary if missing
  content = content.replace(/<(h[1-6])([^>]*)className="([^"]*)"/g, (match, tag, before, cls) => {
    let classes = cls.split(' ');
    // Remove font-secondary
    classes = classes.filter(c => c !== 'font-secondary');
    
    // Check if it relies on a global class that ALREADY has font-primary
    const hasGlobalPrimary = classes.includes('t-display') || classes.includes('t-subtitle') || classes.includes('t-label');
    
    // Add font-primary if it doesn't have it and doesn't have a global class that provides it
    if (!classes.includes('font-primary') && !hasGlobalPrimary) {
      classes.push('font-primary');
    }
    
    return `<${tag}${before}className="${classes.join(' ').trim()}"`;
  });

  // 2. Fix paragraphs (p): remove font-primary, add font-secondary if missing
  content = content.replace(/<p([^>]*)className="([^"]*)"/g, (match, before, cls) => {
    let classes = cls.split(' ');
    
    // If it's acting as a label (uppercase tracking), maybe it should use t-label instead of p + font-primary?
    // The user strictly said "Karla for body text".
    // Let's just remove font-primary
    classes = classes.filter(c => c !== 'font-primary');
    
    // Check if it relies on t-body which has font-secondary
    const hasGlobalSecondary = classes.includes('t-body');
    
    // If not, add font-secondary
    if (!classes.includes('font-secondary') && !hasGlobalSecondary) {
      classes.push('font-secondary');
    }

    return `<p${before}className="${classes.join(' ').trim()}"`;
  });

  if (original !== content) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
console.log('Done');
