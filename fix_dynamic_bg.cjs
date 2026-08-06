const fs = require('fs');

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
  const filePath = `src/components/case-studies/${file}`;
  let content = fs.readFileSync(filePath, 'utf8');
  
  // They all define `activeTheme` or `palette` near the top of the component.
  // The easiest is to just inject it right after the component declaration and `const activeTheme = ...`
  // Actually, we can just inject a small functional component `<DynamicBgSetter bg={activeTheme.bgDeep} />` and put it anywhere in the JSX!
  
  if (!content.includes('DynamicBgSetter')) {
     const componentCode = `\nconst DynamicBgSetter = ({ bg }) => { React.useEffect(() => { document.documentElement.style.setProperty('--dynamic-bg', bg); return () => document.documentElement.style.removeProperty('--dynamic-bg'); }, [bg]); return null; };\n`;
     // Add to top of file after imports
     content = content.replace(/(import .*?;[\r\n]+)(const|function)/, `$1${componentCode}$2`);
     
     // Inject `<DynamicBgSetter bg={activeTheme ? activeTheme.bgDeep : '#010836'} />` right next to `<CaseStudyTeamCredits`
     content = content.replace(/<CaseStudyTeamCredits/g, `<DynamicBgSetter bg={typeof activeTheme !== 'undefined' ? activeTheme.bgDeep : (typeof palette !== 'undefined' ? palette.bgDeep : '#010836')} />\n      <CaseStudyTeamCredits`);
     
     fs.writeFileSync(filePath, content, 'utf8');
     console.log(`Injected DynamicBgSetter into ${file}`);
  }
}
