const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2023-05-03',
});

async function run() {
  const faqs = await client.fetch(`*[_type == "faq"][0...2]`);
  console.log(JSON.stringify(faqs, null, 2));
}

run().catch(console.error);
