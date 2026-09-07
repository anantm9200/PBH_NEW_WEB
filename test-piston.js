import fs from 'fs';
const appJsx = fs.readFileSync('src/App.jsx', 'utf8');
const match = appJsx.match(/CASE_STUDIES\s*=\s*\[([\s\S]*?)\];/);
console.log(match ? "Found CASE_STUDIES" : "Not found");
