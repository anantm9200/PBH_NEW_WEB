const { createClient } = require('@sanity/client');
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  useCdn: true,
  apiVersion: '2025-08-15'
});
const slugifyClient = (client) =>
  (client || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const toKey = (value) => (typeof value === 'string' ? value.trim().toLowerCase() : '');

const findReferenceCaseStudy = (item, referenceItems = []) => {
  const idKey = toKey(item?.id);
  const clientKey = toKey(item?.client);
  return referenceItems.find((reference) => {
    if (idKey && toKey(reference.id) === idKey) return true;
    return clientKey && toKey(reference.client) === clientKey;
  });
};

const normalizeCaseStudyUrlId = (item, referenceItems = []) => {
  const explicitId = typeof item?.id === 'string' ? item.id.trim() : item?.id;
  if (explicitId) return explicitId;

  const reference = findReferenceCaseStudy(item, referenceItems);
  if (reference?.id) return reference.id;

  return slugifyClient(item?.client) || item?._id || item?.cmsId || '';
};

client.fetch(`*[_type == "caseStudy" ] | order(orderRank, coalesce(workPageOrder, order, 999999), _createdAt) { _id, client, id, cmsId }`).then(res => {
  const finalCaseStudies = res.filter(cs => cs && cs.client && String(cs.client).trim().length > 0).map(cs => {
    return {
      ...cs,
      id: normalizeCaseStudyUrlId(cs, [])
    }
  });
  
  const projectId = 'piston-des-sports';
  let projectIndex = finalCaseStudies.findIndex(p => p.id === projectId);
  console.log("projectIndex by id:", projectIndex);
  
  if (projectIndex === -1 && projectId) {
    const searchStr = projectId.replace(/-/g, ' ').toLowerCase();
    projectIndex = finalCaseStudies.findIndex(p => (p.client || '').toLowerCase().includes(searchStr));
    console.log("projectIndex by search:", projectIndex);
  }
  
  console.log("Safe index:", projectIndex !== -1 ? projectIndex : 0);
  if (projectIndex !== -1) {
    console.log("Found:", finalCaseStudies[projectIndex].client);
  }
});
