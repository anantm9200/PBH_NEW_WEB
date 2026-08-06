import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

async function run() {
  const data = await sanityClient.fetch(`*[references("0e0fda93-df59-47e1-ab58-576561e9ae07")]{ _type, title }`);
  console.log(JSON.stringify(data, null, 2));
}
run();
