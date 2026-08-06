const ROUTES_INFO = {
  'BB': { id: 'BB', title: 'Brand Boulevard' },
  'SAS': { id: 'SAS', title: 'SciArt Saga' },
  'STC': { id: 'STC', title: 'Storytelling Corner' }
};

function testRoute(routeId) {
  const route = ROUTES_INFO[routeId?.toUpperCase()] 
    || Object.values(ROUTES_INFO).find(r => r.id.toLowerCase() === routeId?.toLowerCase() || r.title.toLowerCase().replace(/[^a-z0-9]/g, '').includes(routeId?.toLowerCase().replace(/[^a-z0-9]/g, ''))) 
    || ROUTES_INFO['BB'];
  console.log(`For routeId '${routeId}', resolved title is '${route.title}'`);
}

testRoute('sas');
testRoute('sciart-saga');
testRoute('stc');
testRoute('storytelling-corner');
