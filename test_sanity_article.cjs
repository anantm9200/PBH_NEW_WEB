const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2023-05-03',
});

async function run() {
  const article = await client.fetch(`*[_type == "journalArticle"][0]`);
  console.log(JSON.stringify(article, null, 2));
}

run().catch(console.error);
