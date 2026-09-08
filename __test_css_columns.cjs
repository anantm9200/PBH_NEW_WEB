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

  const hero = images[0];
  const rest = images.slice(1);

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
      
      <!-- Top Hero Feature -->
      <div style="margin-bottom: 14px; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.12); aspect-ratio: ${hero.aspect}; background: rgba(0,0,0,0.25);">
        <img src="${hero.url}" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>

      <!-- Native CSS Multi-Column Editorial Collage -->
      <div style="columns: 2; column-gap: 14px;">
        ${rest.map((img, i) => `
          <div style="break-inside: avoid; margin-bottom: 14px; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.25);">
            <img src="${img.url}" style="width: 100%; height: auto; display: block;" />
          </div>
        `).join('')}
      </div>
    </body>
    </html>
  `;

  fs.writeFileSync(path.resolve(__dirname, '__preview_css_columns.html'), html);

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('file://' + path.resolve(__dirname, '__preview_css_columns.html'), { waitUntil: 'networkidle0' });

  await page.screenshot({ path: path.resolve(__dirname, 'css_columns_preview_1.png') });

  await page.evaluate(() => window.scrollTo(0, 1000));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.resolve(__dirname, 'css_columns_preview_2.png') });

  await page.evaluate(() => window.scrollTo(0, 2000));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.resolve(__dirname, 'css_columns_preview_3.png') });

  await page.evaluate(() => window.scrollTo(0, 3200));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.resolve(__dirname, 'css_columns_preview_4.png') });

  await browser.close();
  console.log('CSS columns previews generated!');
})();
