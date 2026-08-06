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

const oldDefinition = /const DynamicBgSetter = \(\{ bg \}\) => \{ React.useEffect\(\(\) => \{ document.documentElement.style.setProperty\('--dynamic-bg', bg\); return \(\) => document.documentElement.style.removeProperty\('--dynamic-bg'\); \}, \[bg\]\); return null; \};/;
const newDefinition = `const DynamicBgSetter = ({ bg, btnBg }) => { React.useEffect(() => { document.documentElement.style.setProperty('--dynamic-bg', bg); if(btnBg) document.documentElement.style.setProperty('--dynamic-btn-bg', btnBg); return () => { document.documentElement.style.removeProperty('--dynamic-bg'); document.documentElement.style.removeProperty('--dynamic-btn-bg'); } }, [bg, btnBg]); return null; };`;

for (const file of files) {
  const filePath = `src/components/case-studies/${file}`;
  let content = fs.readFileSync(filePath, 'utf8');
  
  content = content.replace(oldDefinition, newDefinition);
  
  if (file === 'BackToRootsExperience.jsx') {
    content = content.replace(/<DynamicBgSetter bg={targetColor \|\| C\.soilDeep} \/>/, `<DynamicBgSetter bg={targetColor || C.soilDeep} btnBg={C.terra} />`);
  } else if (file === 'SnowLeopardExperience.jsx') {
    // Inject dynamicBtnBg computation
    const btnBgComputation = `\n  const dynamicBtnBg = isCreatorsConnect ? '#8a70d6' : isObserverResearch ? '#be185d' : isAmericanChemical ? '#2563eb' : '#0d9488';\n`;
    if (!content.includes('const dynamicBtnBg =')) {
        content = content.replace(/(const dynamicBgColor = [^;]+;)/, `$1${btnBgComputation}`);
    }
    content = content.replace(/<DynamicBgSetter bg={dynamicBgColor} \/>/, `<DynamicBgSetter bg={dynamicBgColor} btnBg={dynamicBtnBg} />`);
  } else if (file === 'FirefoxExperience.jsx') {
    content = content.replace(/<DynamicBgSetter bg=\{typeof activeTheme[^}]+\} \/>/, `<DynamicBgSetter bg={typeof activeTheme !== 'undefined' ? activeTheme.bgDeep : (typeof palette !== 'undefined' ? palette.bgDeep : '#010836')} btnBg={typeof activeTheme !== 'undefined' ? activeTheme.primary : (typeof palette !== 'undefined' ? palette.primary : '#e8800a')} />`);
  } else {
    // For Arise, Legacy, Param, Generic, they use activeTheme / palette.
    content = content.replace(/<DynamicBgSetter bg=\{typeof activeTheme[^}]+\} \/>/, `<DynamicBgSetter bg={typeof activeTheme !== 'undefined' ? activeTheme.bgDeep : (typeof palette !== 'undefined' ? palette.bgDeep : '#010836')} btnBg={typeof activeTheme !== 'undefined' ? activeTheme.primary : (typeof palette !== 'undefined' ? palette.primary : '#6865fa')} />`);
  }
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${file}`);
}
