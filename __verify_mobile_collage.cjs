const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  console.log('Navigating to https://pbh-web-flame.vercel.app/story ...');
  await page.goto('https://pbh-web-flame.vercel.app/story', { waitUntil: 'networkidle2', timeout: 30000 });

  // Wait a bit for animations and images
  await new Promise(r => setTimeout(r, 2000));

  // Scroll down smoothly to load lazy images and trigger viewports
  for (let y = 0; y <= 4000; y += 400) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    await new Promise(r => setTimeout(r, 200));
  }

  // Take screenshot of collage section
  await page.evaluate(() => window.scrollTo(0, 1400));
  await new Promise(r => setTimeout(r, 1000));
  
  const shotPath = path.resolve(__dirname, 'mobile_story_collage_preview.png');
  await page.screenshot({ path: shotPath, fullPage: false });
  console.log('Screenshot saved to:', shotPath);

  await browser.close();
})();
