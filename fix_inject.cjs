const fs = require('fs');

function fixFile(filePath, endMarker) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Remove all instances of the wrong injection
  content = content.replace(/\s*<CaseStudyTeamCredits project=\{project\} bgDeep="transparent" \/>/g, '');
  
  // Find the exact end marker and inject it there
  content = content.replace(endMarker, `\n      <CaseStudyTeamCredits project={project} bgDeep="transparent" />\n${endMarker}`);
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Fixed ${filePath}`);
}

// ParamInnovationExperience ends with:
//         </section>
//       </div>
//     </ThemeContext.Provider>
//   );
// };
fixFile('src/components/case-studies/ParamInnovationExperience.jsx', '      </div>\n    </ThemeContext.Provider>\n  );\n};');

// SnowLeopardExperience ends with:
//       </section>
//       
//     </div>
//   );
// };
fixFile('src/components/case-studies/SnowLeopardExperience.jsx', '    </div>\n  );\n};\n\nconst ParagraphItem');

