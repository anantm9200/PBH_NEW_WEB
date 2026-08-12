const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // We want to replace <p className="..."> where font-secondary is present,
  // removing any text-[...] or text-sm, text-base, text-xl, etc. and adding t-body
  
  // This regex finds <p className="...">
  content = content.replace(/<p\s+className="([^"]+)"/g, (match, classes) => {
    if (classes.includes('font-secondary')) {
      // Remove size classes
      let newClasses = classes.replace(/text-\[[^\]]+\]/g, '')
                              .replace(/md:text-\[[^\]]+\]/g, '')
                              .replace(/\btext-(xs|sm|base|lg|xl|2xl|3xl)\b/g, '')
                              .replace(/\bmd:text-(xs|sm|base|lg|xl|2xl|3xl)\b/g, '')
                              .replace(/\bfont-secondary\b/g, '')
                              .replace(/\bleading-relaxed\b/g, '')
                              .replace(/\bfont-light\b/g, '');
      
      // Add t-body
      // Clean up multiple spaces
      newClasses = newClasses.replace(/\s+/g, ' ').trim();
      newClasses = 't-body font-light ' + newClasses;
      
      return `<p className="${newClasses}"`;
    }
    return match;
  });

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    let fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      processFile(fullPath);
    }
  });
}

walk(path.join(__dirname, 'src'));
