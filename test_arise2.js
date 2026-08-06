import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false,
});
async function run() {
  const docs = await client.fetch(`*[_type == "caseStudy" && client == "Arise Ventures"]`);
  console.log(JSON.stringify(docs.map(d => ({ client: d.client, sector: d.sector })), null, 2));
}
run();
