const fs = require('fs');
let content = fs.readFileSync('src/App.jsx', 'utf8');

const routeBlueprints = {
  'BB':  ['D001','D002','D003','D004','D005','D006','D007','D008','D009','D010','D011','D012','D013','D014','D015','D016','D017','D018','D019','D020','D021','D022','D023','D024','D025','D026','D027'],
  'SAS': ['D037','D038','D039','D040','D041','D042','D043','D044','D045','D046','D047','D048','D049','D050','D051','D054','D055','D056','D057','D058','D062','D064','D065'],
  'STC': ['D066','D067','D068','D069','D070','D072','D073','D074','D075','D077','D078','D079','D080','D081','D082','D083','D084','D087','D088','D089','D090','D091','D092','D094'],
};

const routeBlueprints3M = {
  'BB':  ['D001','D002','D003','D004','D005','D006','D007','D008'],
  'SAS': ['D037','D038','D039','D040','D041','D042','D043','D058'],
  'STC': ['D066','D067','D068','D069','D070','D087','D088','D072'],
};

const phase2items = [
  'D028','D029','D030','D031','D032','D033','D034','D035','D036','D095','D096','D097','D098','D099','D100','D101','D102','D103','D104','D105','D106',
  'D044','D045','D046','D047','D048','D049','D050','D064',
  'D087','D088','D089','D090','D091','D092','D094'
];

let replaced = content.replace(/const DELIVERABLES_MASTER = \[([\s\S]*?)\];/, (match, inner) => {
    let lines = inner.split('\n');
    let out = [];
    for (let line of lines) {
        if (!line.trim()) continue;
        let idMatch = line.match(/id:\s*'([^']+)'/);
        if (idMatch) {
            let id = idMatch[1];
            let primaryRouteDefault = 'null';
            for (const ObjectEntry of Object.entries(routeBlueprints)) {
                if (ObjectEntry[1].includes(id)) primaryRouteDefault = `'${ObjectEntry[0]}'`;
            }
            
            let blueprintTier = "'All'";
            for (const ObjectEntry of Object.entries(routeBlueprints3M)) {
                if (ObjectEntry[1].includes(id)) blueprintTier = "'3-month'";
            }
            
            let phaseTwoFor6M = phase2items.includes(id) ? 'true' : 'false';
            
            line = line.replace(/\}$/, `, primaryRouteDefault: ${primaryRouteDefault}, blueprintTier: ${blueprintTier}, phaseTwoFor6M: ${phaseTwoFor6M} }`);
        }
        out.push(line);
    }
    return `const DELIVERABLES_MASTER = [\n${out.join('\n')}\n];`;
});

// Remove ROUTE_BLUEPRINTS and ROUTE_BLUEPRINTS_3M
replaced = replaced.replace(/\/\/ Default blueprint deliverables auto-selected per route\nconst ROUTE_BLUEPRINTS = \{[\s\S]*?\};\n\n\/\/ 3-month: foundational deliverables only \(one route, max 8 items\)\nconst ROUTE_BLUEPRINTS_3M = \{[\s\S]*?\};\n/g, '');

fs.writeFileSync('src/App.jsx.new', replaced);
console.log("Done");
