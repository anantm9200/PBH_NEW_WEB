const fs = require('fs');
const path = require('path');

const files = [
  'AriseVenturesExperience.jsx',
  'BackToRootsExperience.jsx',
  'FirefoxExperience.jsx',
  'GenericStorytellingExperience.jsx',
  'LegacyExperience.jsx',
  'ParamInnovationExperience.jsx',
  'SnowLeopardExperience.jsx'
];

for (const file of files) {
  const filePath = path.join('/Users/shravanikhurpe/Desktop/PBH_WEB/src/components/case-studies', file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('<CaseStudyTeamCredits')) continue;
  
  // Add import
  content = content.replace(/(import React.*?;\n)/, '$1import CaseStudyTeamCredits from \'./CaseStudyTeamCredits\';\n');
  
  // Find the end of the main wrapper and insert the component
  // Usually it ends with:
  //       </div>
  //     </ThemeContext.Provider>
  //   );
  // or
  //       </div>
  //   );
  
  // We can look for the last closing div before the return statement ends.
  // A safe heuristic is to replace the sequence:
  //       </div>
  //     </ThemeContext.Provider>
  //   );
  if (content.includes('</ThemeContext.Provider>')) {
    content = content.replace(/(\s*)<\/div>\n(\s*)<\/ThemeContext\.Provider>/, '\n$1  <CaseStudyTeamCredits project={project} bgDeep="transparent" />\n$1</div>\n$2</ThemeContext.Provider>');
  } else {
    // For ones without ThemeContext (like LegacyExperience)
    content = content.replace(/(\s*)<\/div>\n(\s*)\);\n\};/, '\n$1  <CaseStudyTeamCredits project={project} bgDeep="transparent" />\n$1</div>\n$2);\n};');
  }
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${file}`);
}
