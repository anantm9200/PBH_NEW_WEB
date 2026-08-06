import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false,
});
async function run() {
  const docs = await client.fetch(`*[_type == "caseStudy" && client match "Firefox*"][0]`);
  console.log(JSON.stringify({ 
    client: docs?.client, 
    bannerImage: docs?.bannerImage, 
    thumbnailImage: docs?.thumbnailImage, 
    featuredImage: docs?.featuredImage 
  }, null, 2));
}
run();
