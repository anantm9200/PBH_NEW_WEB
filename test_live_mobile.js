import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  // Emulate mobile (iPhone X)
  await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });

  page.on('console', msg => console.log('PAGE CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('PAGE UNCAUGHT ERROR:', error.message));

  try {
    const url = 'https://pbh.invadecode.ai/work/snow-leopard';
    console.log('Navigating to', url);
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
    
    const rootContent = await page.evaluate(() => document.getElementById('root')?.innerHTML || '');
    console.log('Live Site Root Length:', rootContent.length);
    
    const bodyContent = await page.evaluate(() => document.body.innerHTML);
    if (rootContent.length < 500) {
       console.log('Live Site is blank!');
       console.log('Body Content:', bodyContent.substring(0, 500));
    }
  } catch (err) {
    console.error('Error navigating live site:', err);
  }

  await browser.close();
})();
