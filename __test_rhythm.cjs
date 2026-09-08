const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  const { createClient } = require('@sanity/client');
  const client = createClient({
    projectId: '5nzj8z3i',
    dataset: 'production',
    apiVersion: '2023-01-01',
    useCdn: false,
  });
  const data = await client.fetch('*[_type == "siteSettings"][0].storyPage.ecosystemHighlights[]{ _key, "imageUrl": image.asset->url, "metadata": image.asset->metadata }');
  
  const images = data.map((item, idx) => {
    let url = item.imageUrl || '';
    let aspect = item.metadata?.dimensions?.aspectRatio || (item.metadata?.dimensions?.width && item.metadata?.dimensions?.height ? item.metadata.dimensions.width / item.metadata.dimensions.height : 1.4);
    return { url, aspect: parseFloat(aspect.toFixed(2)), idx };
  }).filter(x => x.url);

  // Group into rhythmic editorial sections:
  // We place a hero banner at the start, then a balanced 2-col masonry cluster, then a hero banner, then masonry cluster, etc.
  const sections = [];
  let currentMasonry = [];

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    // If it's a wide landscape and we have accumulated enough masonry items (or it's the very first image), make it a full-bleed hero banner
    if ((i === 0 && img.aspect >= 1.3) || (img.aspect >= 1.35 && currentMasonry.length >= 6)) {
      if (currentMasonry.length > 0) {
        sections.push({ type: 'masonry', items: currentMasonry });
        currentMasonry = [];
      }
      sections.push({ type: 'hero', item: img });
    } else {
      currentMasonry.push(img);
    }
  }
  if (currentMasonry.length > 0) {
    sections.push({ type: 'masonry', items: currentMasonry });
  }

  // Helper to split masonry items into 2 balanced columns
  function splitBalanced(items) {
    const col1 = [];
    const col2 = [];
    let h1 = 0, h2 = 0;
    items.forEach(img => {
      const h = 1 / img.aspect;
      if (h1 <= h2) {
        col1.push(img);
        h1 += h;
      } else {
        col2.push(img);
        h2 += h;
      }
    });
    return { col1, col2 };
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        body { background-color: #01082D; margin: 0; padding: 14px; font-family: sans-serif; color: white; }
      </style>
    </head>
    <body>
      <h3 style="font-size: 24px; font-weight: 300; text-align: center; margin-bottom: 24px;">Highlights</h3>
      
      <div style="display: flex; flex-direction: column; gap: 14px;">
        ${sections.map((sec, sIdx) => {
          if (sec.type === 'hero') {
            return `
              <div style="border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.12); aspect-ratio: ${sec.item.aspect}; background: rgba(0,0,0,0.25);">
                <img src="${sec.item.url}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy" />
              </div>
            `;
          }
          if (sec.type === 'masonry') {
            const { col1, col2 } = splitBalanced(sec.items);
            return `
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start;">
                <div style="display: flex; flex-direction: column; gap: 14px;">
                  ${col1.map(img => `
                    <div style="border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); aspect-ratio: ${img.aspect}; background: rgba(0,0,0,0.25);">
                      <img src="${img.url}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy" />
                    </div>
                  `).join('')}
                </div>
                <div style="display: flex; flex-direction: column; gap: 14px; padding-top: ${sIdx % 2 === 0 ? '16px' : '0px'};">
                  ${col2.map(img => `
                    <div style="border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); aspect-ratio: ${img.aspect}; background: rgba(0,0,0,0.25);">
                      <img src="${img.url}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy" />
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }
          return '';
        }).join('')}
      </div>
    </body>
    </html>
  `;

  fs.writeFileSync(path.resolve(__dirname, '__preview_rhythm.html'), html);

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('file://' + path.resolve(__dirname, '__preview_rhythm.html'), { waitUntil: 'networkidle2' });
  await page.screenshot({ path: path.resolve(__dirname, 'rhythm_preview_1.png') });

  await page.evaluate(() => window.scrollTo(0, 1100));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.resolve(__dirname, 'rhythm_preview_2.png') });

  await page.evaluate(() => window.scrollTo(0, 2200));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.resolve(__dirname, 'rhythm_preview_3.png') });

  await browser.close();
  console.log('Rhythm previews generated!');
})();
