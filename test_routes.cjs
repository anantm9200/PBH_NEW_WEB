const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2023-05-03',
});

async function run() {
  const routes = await client.fetch(`*[_type == "routeInfo" ] { id, title, desc, iconName, type, bestFor, lineItems }`);
  console.log(JSON.stringify(routes, null, 2));
}

run().catch(console.error);
