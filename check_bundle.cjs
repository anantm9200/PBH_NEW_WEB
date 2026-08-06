const fs = require('fs');

async function check() {
  const code = fs.readFileSync('bundle.js', 'utf8');
  // the original code is:
  // title: ROUTES_INFO[key].title,
  // desc: ROUTES_INFO[key].desc,
  // bestFor: ROUTES_INFO[key].bestFor,
  // expandedDesc: ROUTES_INFO[key].expandedDesc,
  // type: ROUTES_INFO[key].type,
  
  // Let's search for "bestFor" and "expandedDesc" near each other
  const matches = code.match(/.{0,100}bestFor.{0,100}expandedDesc.{0,100}/g);
  console.log(matches || "Not found");
}

check();
