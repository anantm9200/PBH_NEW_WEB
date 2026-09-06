import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false
});
client.fetch(`*[_type == "caseStudy" && client match "*Kanti*"][0]`)
  .then(res => console.log(JSON.stringify(res, null, 2)))
  .catch(console.error);
