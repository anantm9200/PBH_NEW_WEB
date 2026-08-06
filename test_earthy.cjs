const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2023-05-03',
});

async function run() {
  const project = await client.fetch(`*[_type == "caseStudy" && (title match "Earthy Souls" || client match "Earthy Souls")][0]`);
  console.log(JSON.stringify(project, null, 2));
}

run().catch(console.error);
