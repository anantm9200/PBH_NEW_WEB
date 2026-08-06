import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

async function run() {
  const data = await sanityClient.fetch(`*[_type == "caseStudy" && defined(colors)]{ title, client, colors }`);
  console.log(JSON.stringify(data, null, 2));
}
run();
