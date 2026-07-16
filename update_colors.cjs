const fs = require('fs');
const file = 'src/components/case-studies/SnowLeopardExperience.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add isObserverResearch to SnowLeopardExperience
content = content.replace(
  "const isCreatorsConnect = (project?.client || '').toLowerCase().includes('creators connect');",
  "const isCreatorsConnect = (project?.client || '').toLowerCase().includes('creators connect');\n  const isObserverResearch = (project?.client || '').toLowerCase().includes('observer research') || (project?.client || '').toLowerCase().includes('orf');"
);

// 2. Add isObserverResearch to StickyScrollytellingGrid
content = content.replace(
  "const StickyScrollytellingGrid = ({ content, isCreatorsConnect }) => {",
  "const StickyScrollytellingGrid = ({ content, isCreatorsConnect, isObserverResearch }) => {"
);

content = content.replace(
  "<StickyScrollytellingGrid content={content} isCreatorsConnect={isCreatorsConnect}",
  "<StickyScrollytellingGrid content={content} isCreatorsConnect={isCreatorsConnect} isObserverResearch={isObserverResearch}"
);

// Define the colors for Observer Research Foundation based on Creators Connect replacements
const replacements = [
  // Sticky Grid (About, Problem, Solution) - reusing the purple/pink tones
  { cc: "border-[#c4b5fd]/20", orf: "border-[#f472b6]/20" },
  { cc: "shadow-[0_0_50px_rgba(196,181,253,0.15)]", orf: "shadow-[0_0_50px_rgba(244,114,182,0.15)]" },
  { cc: "bg-[#c4b5fd]", orf: "bg-[#f472b6]" }, // dotColor, lineColor
  { cc: "shadow-[0_0_15px_rgba(196,181,253,0.8)]", orf: "shadow-[0_0_15px_rgba(244,114,182,0.8)]" },
  { cc: "via-[#c4b5fd]/20", orf: "via-[#f472b6]/20" },
  { cc: "from-[#a891eb]/40 via-[#8a70d6]/10 to-transparent", orf: "from-[#9d174d]/40 via-[#831843]/10 to-transparent" },
  { cc: "text-[#e5e0ff]", orf: "text-[#fbcfe8]" }, // textColor
  
  // Container gradient
  { cc: "background: isCreatorsConnect ? `linear-gradient(to bottom, transparent 0%, #2a1b41 30%)`", orf: "background: isCreatorsConnect ? `linear-gradient(to bottom, transparent 0%, #2a1b41 30%)` : isObserverResearch ? `linear-gradient(to bottom, transparent 0%, #381430 30%)`" },
  
  // Main background
  { cc: "bg-[#2a1b41]", orf: "bg-[#381430]" }, // Includes card backgrounds, main bg
  
  // Ambient blobs
  { cc: "bg-[#8a70d6]/35", orf: "bg-[#831843]/35" },
  { cc: "bg-[#a891eb]/30", orf: "bg-[#9d174d]/30" },
  { cc: "bg-[#bca7f7]/25", orf: "bg-[#be185d]/25" },
  
  // Pill Bg
  { cc: "bg-[#56368b]/45", orf: "bg-[#6b215c]/45" },
];

let newContent = content;

replacements.forEach(({cc, orf}) => {
  // We look for patterns like: isCreatorsConnect ? 'CC' : 'BLUE'
  // and replace with: isCreatorsConnect ? 'CC' : isObserverResearch ? 'ORF' : 'BLUE'
  
  // Regex to safely find `isCreatorsConnect ? 'CC' :` 
  // Note: we can just do a replace using strings since they are distinct
  let safeCC = cc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let regex = new RegExp(`isCreatorsConnect \\? '(${safeCC})' : ('.*?')`, 'g');
  newContent = newContent.replace(regex, `isCreatorsConnect ? '$1' : isObserverResearch ? '${orf}' : $2`);
  
  // What if it's double quotes?
  let regex2 = new RegExp(`isCreatorsConnect \\? "(${safeCC})" : (".*?")`, 'g');
  newContent = newContent.replace(regex2, `isCreatorsConnect ? "$1" : isObserverResearch ? "${orf}" : $2`);
  
  // What if it's template literal?
  let regex3 = new RegExp(`isCreatorsConnect \\? \\\`(${safeCC})\\\` : (\`.*?\`)`, 'g');
  newContent = newContent.replace(regex3, `isCreatorsConnect ? \`$1\` : isObserverResearch ? \`${orf}\` : $2`);
});

// Also manually fix the linear-gradient style which might be missed
newContent = newContent.replace(
  "background: isCreatorsConnect ? `linear-gradient(to bottom, transparent 0%, #2a1b41 30%)` : `linear-gradient(to bottom, transparent 0%, #001e2e 30%)`",
  "background: isCreatorsConnect ? `linear-gradient(to bottom, transparent 0%, #2a1b41 30%)` : isObserverResearch ? `linear-gradient(to bottom, transparent 0%, #381430 30%)` : `linear-gradient(to bottom, transparent 0%, #001e2e 30%)`"
);

// Map Hue rotate fix
newContent = newContent.replace(
  "filter: isCreatorsConnect ? 'hue-rotate(230deg) saturate(150%) brightness(120%)' : 'hue-rotate(180deg) saturate(120%)'",
  "filter: isCreatorsConnect ? 'hue-rotate(230deg) saturate(150%) brightness(120%)' : isObserverResearch ? 'hue-rotate(320deg) saturate(160%) brightness(110%)' : 'hue-rotate(180deg) saturate(120%)'"
);

newContent = newContent.replace(
  "opacity: isCreatorsConnect ? 0.40 : 0.15",
  "opacity: isCreatorsConnect ? 0.40 : isObserverResearch ? 0.35 : 0.15"
);

fs.writeFileSync(file, newContent, 'utf8');
console.log('Update complete!');
