import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false,
});
async function run() {
  const docs = await client.fetch(`*[_type == "caseStudy" || _type == "brandStory"] { title, slug, mediaRibbon }`);
  const sayre = docs.find(d => d.slug?.current?.includes('sayre') || d.title?.toLowerCase().includes('sayre'));
  if (sayre) {
    console.log(JSON.stringify(sayre.mediaRibbon, null, 2));
  } else {
    console.log("Sayre not found");
  }
}
run();
