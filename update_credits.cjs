const fs = require('fs');

const updates = [
  {
    file: 'src/components/case-studies/AriseVenturesExperience.jsx',
    color: 'typeof activeTheme !== "undefined" ? activeTheme.primary : "#6865fa"'
  },
  {
    file: 'src/components/case-studies/BackToRootsExperience.jsx',
    color: 'C.terra'
  },
  {
    file: 'src/components/case-studies/GenericStorytellingExperience.jsx',
    color: 'typeof activeTheme !== "undefined" ? activeTheme.primary : "#6865fa"'
  },
  {
    file: 'src/components/case-studies/FirefoxExperience.jsx',
    color: 'typeof activeTheme !== "undefined" ? activeTheme.primary : "#e8800a"'
  },
  {
    file: 'src/components/case-studies/LegacyExperience.jsx',
    color: 'typeof activeTheme !== "undefined" ? activeTheme.primary : "#6865fa"'
  },
  {
    file: 'src/components/case-studies/ParamInnovationExperience.jsx',
    color: 'palette.primary'
  },
  {
    file: 'src/components/case-studies/SnowLeopardExperience.jsx',
    color: 'dynamicBtnBg'
  }
];

updates.forEach(({ file, color }) => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/<CaseStudyTeamCredits([^>]+)bgDeep="transparent"([^>]*)>/g, `<CaseStudyTeamCredits$1bgDeep="transparent" brandColor={${color}}$2>`);
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
});
