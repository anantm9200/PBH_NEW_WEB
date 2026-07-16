const fs = require('fs');
const file = '/Users/shravanikhurpe/Desktop/PBH_WEB/src/components/case-studies/SnowLeopardExperience.jsx';
let content = fs.readFileSync(file, 'utf8');

// Update background word color
content = content.replace(
  "className={`absolute text-[16vw] md:text-[11vw] lg:text-[9.5vw] xl:text-[9vw] font-primary font-bold leading-none tracking-tight ${isCreatorsConnect ? 'text-[#c4b5fd]' : 'text-[#1e2e54]'} whitespace-nowrap origin-left mix-blend-screen`}",
  "className={`absolute text-[16vw] md:text-[11vw] lg:text-[9.5vw] xl:text-[9vw] font-primary font-bold leading-none tracking-tight ${isCreatorsConnect ? 'text-[#c4b5fd]' : isObserverResearch ? 'text-[#fbcfe8]' : 'text-[#1e2e54]'} whitespace-nowrap origin-left mix-blend-screen`}"
);

// Lighten the background plum color from #4f1642 to #7d2263
content = content.replaceAll('#4f1642', '#7d2263');

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed background and visibility');
