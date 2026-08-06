import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

async function run() {
  const data = await sanityClient.fetch(`*[_type == "faq" && answer match "Yes, and it is one of our most meaningful areas of work"]`);
  console.log("Found in answer:", JSON.stringify(data, null, 2));

  const data2 = await sanityClient.fetch(`*[_type == "faq" && question match "Yes, and it is one of our most meaningful areas of work"]`);
  console.log("Found in question:", JSON.stringify(data2, null, 2));
}
run();
