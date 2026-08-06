const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('https://pbh-web.vercel.app/work/sayre-therapeutics', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: 'screenshot.png' });
  const html = await page.content();
  console.log(html.includes('object-contain') ? "has object-contain" : "no object-contain");
  await browser.close();
})();
