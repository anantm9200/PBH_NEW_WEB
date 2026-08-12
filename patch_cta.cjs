const { createClient } = require('@sanity/client');
const client = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2023-08-01',
  useCdn: false,
  token: 'skTtBwcmB7sXFQsoY2tEp07jWUctCSJ9M563EYsMPODHNNSNbWBKJj8Q4amxT6RPD0BV5k4NgXo3ViVFp'
});

async function run() {
  await client.patch('brand-communication-studio')
    .set({ 'ctaBlock.buttonLabel': 'Build Your Brand Blueprint' })
    .commit();
  
  await client.patch('sciart-for-brands')
    .set({ 'ctaBlock.buttonLabel': 'Build Brand Blueprint' })
    .commit();
    
  console.log("Patched CTAs!");
}
run();
