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
    await page.goto('http://localhost:5176/build-my-brand-blueprint', { waitUntil: 'networkidle0', timeout: 30000 });
    console.log('Page loaded successfully.');
    
    // Check if the body is empty or if there is an error boundary
    const bodyContent = await page.evaluate(() => document.body.innerHTML);
    if (!bodyContent || bodyContent.includes('An unexpected error occurred') || bodyContent.trim() === '<div id="root"></div>') {
       console.log('Page might be blank or showing an error.');
    }
  } catch (err) {
    console.error('Error navigating:', err);
  }

  await browser.close();
})();
