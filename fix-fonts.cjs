const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // This regex finds ANY tag with className
  content = content.replace(/<([a-zA-Z0-9\.]+)\s+([^>]*?)className="([^"]+)"/g, (match, tag, beforeClass, classes) => {
    // Only target tags that have font-secondary AND some text size class
    if (classes.includes('font-secondary') && classes.match(/text-\[[0-9]+|text-(xs|sm|base|lg|xl|2xl|3xl)/)) {
      // Remove size classes
      let newClasses = classes.replace(/\b(?:sm:|md:|lg:|xl:)?text-\[[0-9\.]+(px|rem|em|vw|vh)\]/g, '')
                              .replace(/\b(?:sm:|md:|lg:|xl:)?text-(xs|sm|base|lg|xl|2xl|3xl)\b/g, '')
                              .replace(/\bfont-secondary\b/g, '')
                              .replace(/\b(?:sm:|md:|lg:|xl:)?leading-[a-z0-9\.\[\]]+/g, '') // removed trailing \b
                              .replace(/\bfont-light\b/g, '')
                              .replace(/\bfont-normal\b/g, '');
      
      // Add t-body
      // Clean up multiple spaces
      newClasses = newClasses.replace(/\s+/g, ' ').trim();
      newClasses = 't-body ' + newClasses;
      
      return `<${tag} ${beforeClass}className="${newClasses}"`;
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

walk(path.join(__dirname, 'src/components/case-studies'));
