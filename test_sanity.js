import { createClient } from '@sanity/client';

const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2023-01-01',
});

const query = `*[_type == "teamMember" ] | order(order asc) { _id, id, name, role, category, bio, quote, linkedin, "image": image.asset->url }`;

client.fetch(query).then(data => {
  console.log(JSON.stringify(data, null, 2));
}).catch(console.error);
