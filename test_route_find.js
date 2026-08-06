const ROUTES_INFO = {
  'BB': { id: 'BB', title: 'Brand Boulevard' },
  'SAS': { id: 'SAS', title: 'Sci- Art Saga' },
  'STC': { id: 'STC', title: 'Storytelling corner' }
};

const routeId = 'stc';

const route = ROUTES_INFO[routeId?.toUpperCase()] 
    || Object.values(ROUTES_INFO).find(r => r.id.toLowerCase() === routeId?.toLowerCase() || r.title.toLowerCase().replace(/[^a-z0-9]/g, '').includes(routeId?.toLowerCase().replace(/[^a-z0-9]/g, ''))) 
    || ROUTES_INFO['BB'];

console.log("routeId:", routeId);
console.log("route matched:", route.id, route.title);

