const fs = require('fs');
const file = '/Users/shravanikhurpe/Desktop/PBH_WEB/src/components/case-studies/SnowLeopardExperience.jsx';
let content = fs.readFileSync(file, 'utf8');

// Hide the architectural grid for Creators Connect & Observer Research Foundation
content = content.replace(
  `        {/* SciArt HUD Architectural Grid & Radar Scanlines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#22d3ee05_1px,transparent_1px),linear-gradient(to_bottom,#22d3ee05_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(34,211,238,0.02)_50%,transparent_100%)] bg-[length:100%_4px] pointer-events-none" />`,
  `        {/* SciArt HUD Architectural Grid & Radar Scanlines */}
        {!isCreatorsConnect && !isObserverResearch && (
          <>
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#22d3ee05_1px,transparent_1px),linear-gradient(to_bottom,#22d3ee05_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(34,211,238,0.02)_50%,transparent_100%)] bg-[length:100%_4px] pointer-events-none" />
          </>
        )}`
);

// Also look at the World Map background which has a hue-rotate
// It has isCreatorsConnect ? 'hue-rotate(230deg) saturate(150%) brightness(120%)' : isObserverResearch ? 'hue-rotate(320deg) saturate(160%) brightness(110%)'
// which I already added!

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed grids');
