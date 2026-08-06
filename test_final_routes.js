const ROUTES_INFO = {
  'BB': { id: 'BB', title: 'Brand Boulevard' },
  'SAS': { id: 'SAS', title: 'Sci- Art Saga' },
  'STC': { id: 'STC', title: 'Storytelling corner' }
};

const sanityRoutes = [
  { id: 'BB', title: 'Brand Boulevard (from Sanity)' },
  { id: 'SAS', title: 'Brand Boulevard (from Sanity, WRONG)' },
  { id: 'STC', title: 'Brand Boulevard (from Sanity, WRONG)' }
];

const sortedAcc = {};
Object.keys(ROUTES_INFO).forEach(key => {
  const r = sanityRoutes.find(sr => sr.id === key);
  if (r) {
    sortedAcc[key] = {
      ...ROUTES_INFO[key],
      ...r,
      title: ROUTES_INFO[key].title,
      desc: ROUTES_INFO[key].desc,
    };
  } else {
    sortedAcc[key] = ROUTES_INFO[key];
  }
});

console.log(sortedAcc['STC'].title);
console.log(sortedAcc['STC'].id);
