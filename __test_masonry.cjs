const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  // Read images directly from sanity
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

  // Distribute into 2 balanced columns
  const col1 = [];
  const col2 = [];
  let h1 = 0, h2 = 0;
  // Let image 0 be top hero banner if it's landscape
  const hero = images[0];
  const rest = images.slice(1);

  rest.forEach((img) => {
    const h = 1 / img.aspect;
    if (h1 <= h2) {
      col1.push(img);
      h1 += h;
    } else {
      col2.push(img);
      h2 += h;
    }
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        body { background-color: #01082D; margin: 0; padding: 16px; font-family: sans-serif; color: white; }
      </style>
    </head>
    <body>
      <h3 style="font-size: 24px; font-weight: 300; text-align: center; margin-bottom: 24px;">Highlights</h3>
      
      <!-- Top Hero Banner -->
      <div style="margin-bottom: 14px; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.12); aspect-ratio: ${hero.aspect};">
        <img src="${hero.url}" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>

      <!-- 2-Column Balanced Masonry Collage -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start;">
        <!-- Col 1 -->
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${col1.map(img => `
            <div style="border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); aspect-ratio: ${img.aspect}; background: rgba(0,0,0,0.2);">
              <img src="${img.url}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy" />
            </div>
          `).join('')}
        </div>

        <!-- Col 2 (with subtle editorial stagger) -->
        <div style="display: flex; flex-direction: column; gap: 14px; padding-top: 20px;">
          ${col2.map(img => `
            <div style="border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); aspect-ratio: ${img.aspect}; background: rgba(0,0,0,0.2);">
              <img src="${img.url}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy" />
            </div>
          `).join('')}
        </div>
      </div>
    </body>
    </html>
  `;

  fs.writeFileSync(path.resolve(__dirname, '__preview.html'), html);

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('file://' + path.resolve(__dirname, '__preview.html'), { waitUntil: 'networkidle2' });
  await page.screenshot({ path: path.resolve(__dirname, 'masonry_preview_1.png') });

  await page.evaluate(() => window.scrollTo(0, 900));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.resolve(__dirname, 'masonry_preview_2.png') });

  await page.evaluate(() => window.scrollTo(0, 1800));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.resolve(__dirname, 'masonry_preview_3.png') });

  await browser.close();
  console.log('Previews generated!');
})();
