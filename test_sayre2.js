import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false,
});
async function run() {
  const docs = await client.fetch(`*[slug.current == "sayre-therapeutics"]`);
  console.log(JSON.stringify(docs, null, 2));
}
run();
