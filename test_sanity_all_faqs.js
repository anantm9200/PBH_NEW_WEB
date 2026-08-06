import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

async function run() {
  const faqs = await sanityClient.fetch(`*[_type == "faq"]{ _id, question, answer }`);
  console.log("Total FAQs:", faqs.length);
  
  let refsCount = 0;
  for (const faq of faqs) {
    const refs = await sanityClient.fetch(`*[references("${faq._id}")]`);
    if (refs.length > 0) {
      refsCount++;
    }
  }
  console.log("FAQs with references:", refsCount);
  
  const populatedFaqs = faqs.filter(f => f.answer);
  console.log("FAQs with answers:", populatedFaqs.length);
  
  let populatedRefsCount = 0;
  for (const faq of populatedFaqs) {
    const refs = await sanityClient.fetch(`*[references("${faq._id}")]`);
    if (refs.length > 0) {
      populatedRefsCount++;
    }
  }
  console.log("Populated FAQs with references:", populatedRefsCount);
}
run();
