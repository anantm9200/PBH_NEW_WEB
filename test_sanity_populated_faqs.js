import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

async function run() {
  const faqs = await sanityClient.fetch(`*[_type == "faq" && defined(answer)]`);
  faqs.forEach(f => {
    console.log(`Q: ${f.question} | Cat: ${f.category}`);
  });
}
run();
