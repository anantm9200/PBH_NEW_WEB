import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  useCdn: false,
});

const builder = imageUrlBuilder(client);
function urlFor(source) {
  return builder.image(source);
}

async function run() {
  const docs = await client.fetch(`*[_type == "caseStudy" && client == "Arise Ventures"][0]`);
  const image = docs.fullStory?.media[0];
  console.log(urlFor(image).auto('format').url());
}
run();
