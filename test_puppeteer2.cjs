const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('https://pbh-web.vercel.app/work/sayre-therapeutics', { waitUntil: 'networkidle0' });
  const hasObjectContain = await page.evaluate(() => {
    return document.querySelectorAll('img.object-contain').length > 0;
  });
  console.log(hasObjectContain ? "has object-contain" : "no object-contain");
  await browser.close();
})();
