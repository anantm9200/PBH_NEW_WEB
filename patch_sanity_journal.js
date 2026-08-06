import { sanityClient } from './src/lib/sanityClient.js';

async function updateSanityDoc() {
  try {
    const doc = await sanityClient.getDocument('brand-communication-studio');
    if (!doc) {
      console.log('Document not found!');
      return;
    }
    
    // Remove the first 4 blocks ("What Is a Brand Communication Studio?" and its 3 paragraphs)
    const newBody = doc.body.slice(4);
    
    await sanityClient
      .patch('brand-communication-studio')
      .set({ body: newBody })
      .commit();
      
    console.log('Successfully updated the Sanity document!');
  } catch (err) {
    console.error('Error updating document:', err);
  }
}

updateSanityDoc();
