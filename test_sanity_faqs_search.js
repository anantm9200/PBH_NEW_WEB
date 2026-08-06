import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

async function run() {
  const faqs = await sanityClient.fetch(`*[_type == "faq" && answer match "*price by individual deliverables*"]`);
  if (faqs.length > 0) {
    const id = faqs[0]._id;
    console.log("Found FAQ ID:", id);
    const refs = await sanityClient.fetch(`*[references("${id}")]`);
    console.log("Referenced by:", JSON.stringify(refs.map(r => ({ type: r._type, title: r.title, client: r.client })), null, 2));
  } else {
    console.log("FAQ not found");
  }
}
run();
