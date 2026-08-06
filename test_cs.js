import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  // Emulate mobile
  await page.setViewport({ width: 375, height: 812, isMobile: true });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('PAGE ERROR:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('UNCAUGHT EXCEPTION:', error.message);
  });

  try {
    await page.goto('http://localhost:5176/work/snow-leopard', { waitUntil: 'networkidle2', timeout: 30000 });
    
    const rootContent = await page.evaluate(() => document.getElementById('root')?.innerHTML || '');
    console.log('Case Study Root Length:', rootContent.length);
    
    if (rootContent.length < 1000) {
       console.log('Case Study is basically empty/crashed.');
    } else {
       console.log('Case Study rendered DOM successfully.');
    }
  } catch (err) {
    console.error('Error navigating:', err);
  }

  await browser.close();
})();
