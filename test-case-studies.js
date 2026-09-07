import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false
});

const query = `*[_type == "caseStudy" ] | order(orderRank, coalesce(workPageOrder, order, 999999), _createdAt) {
  client,
  id,
  "heroImgRef": fullStory.heroImg.asset._ref,
  "bannerImgRef": bannerImage.asset._ref
}`;

async function main() {
  const data = await client.fetch(query);
  console.log(JSON.stringify(data.filter(d => d.client === "Kafe 57" || d.client === "Arise Ventures"), null, 2));
}
main().catch(console.error);
