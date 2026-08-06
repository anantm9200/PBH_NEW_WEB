import fs from 'fs';
import { createClient } from '@sanity/client';
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false,
});
async function run() {
  const docs = await client.fetch(`*[_type == "caseStudy" && client == "Arise Ventures"][0]{
    "media": fullStory.media[]{
      ...,
      "url": asset->url,
      "metadata": asset->metadata
    }
  }`);
  fs.writeFileSync('output.json', JSON.stringify(docs, null, 2));
}
run();
