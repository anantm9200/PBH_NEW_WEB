const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('https://pbh-web.vercel.app/work/sayre-therapeutics', { waitUntil: 'networkidle0' });
  
  // Scroll down in small steps to trigger all intersection observers
  for (let i = 0; i < 10; i++) {
    await page.evaluate(() => window.scrollBy(0, 500));
    await new Promise(r => setTimeout(r, 500));
  }
  
  const imgClasses = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img')).map(img => img.className);
  });
  console.log("Found images:", imgClasses.length);
  const hasContain = imgClasses.some(c => c.includes('object-contain'));
  const hasCover = imgClasses.some(c => c.includes('object-cover'));
  console.log("Has object-contain:", hasContain);
  console.log("Has object-cover:", hasCover);
  
  await page.screenshot({ path: 'final_screenshot.png', fullPage: true });
  await browser.close();
})();
