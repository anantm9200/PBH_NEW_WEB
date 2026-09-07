const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  await page.goto('http://localhost:5174/work/snow-leopard-trust', { waitUntil: 'networkidle0' });
  const text = await page.evaluate(() => document.body.innerText);
  console.log(text.includes('Snow Leopard Trust is a global'));
  console.log(text.includes('The Challenge'));
  await browser.close();
})();
