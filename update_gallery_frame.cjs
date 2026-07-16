const fs = require('fs');
const file = '/Users/shravanikhurpe/Desktop/PBH_WEB/src/components/case-studies/SnowLeopardExperience.jsx';
let content = fs.readFileSync(file, 'utf8');

// Replace the motion.div className and style
content = content.replace(
  "className={`absolute overflow-hidden ${isActive ? 'p-4 bg-black/60 backdrop-blur-3xl rounded-2xl border border-white/20 shadow-2xl' : 'pointer-events-none'}`}",
  "className={`absolute flex items-center justify-center ${isActive ? 'drop-shadow-2xl' : 'pointer-events-none'}`}"
);

// Replace the CaseStudyMedia className
content = content.replace(
  "className={`w-full h-full object-contain max-h-[75vh] ${isActive ? 'rounded-xl drop-shadow-2xl' : 'rounded-md opacity-80 mix-blend-screen'}`}",
  "className={`w-auto h-auto max-w-[90vw] max-h-[85vh] object-contain ${isActive ? 'rounded-2xl shadow-2xl' : 'rounded-md opacity-0'}`}"
);

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed gallery frame');
