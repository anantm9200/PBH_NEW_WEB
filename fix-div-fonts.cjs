const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/components/case-studies');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Remove font-primary from any div or span or p that also has t-body (body text)
  content = content.replace(/<(div|span|p)([^>]*)className="([^"]*t-body[^"]*)"/g, (match, tag, before, cls) => {
    let classes = cls.split(' ');
    
    // Only remove font-primary if it's not a heading-like element (though we only match div/span/p here)
    // Wait, what if it's a quotation mark?
    // In GenericStorytellingExperience.jsx:247: `<span className="block font-primary mb-2 t-body drop-shadow-lg" ...>“</span>`
    // Let's keep it if it contains exactly "“" as its inner text... wait regex can't easily parse that.
    
    // Let's just remove font-primary from t-body elements unless it's explicitly styling a quotation mark.
    if (!content.includes('“') || tag !== 'span') {
       classes = classes.filter(c => c !== 'font-primary');
    }

    return `<${tag}${before}className="${classes.join(' ').trim()}"`;
  });
  
  // Also fix FirefoxExperience.jsx line 650 manually, where it has "font-primary font-secondary"
  // Wait, my previous script added font-secondary to it!
  content = content.replace(/font-primary\s+font-secondary/g, 'font-secondary');
  content = content.replace(/font-secondary\s+font-primary/g, 'font-secondary');

  if (original !== content) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
console.log('Done');
