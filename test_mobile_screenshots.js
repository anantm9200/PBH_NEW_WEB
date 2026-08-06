import puppeteer from 'puppeteer';
import path from 'path';

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  // Emulate mobile
  await page.setViewport({ width: 375, height: 812, isMobile: true });

  page.on('console', msg => {
    console.log('CONSOLE:', msg.text());
  });

  page.on('pageerror', error => {
    console.log('UNCAUGHT EXCEPTION:', error.message);
  });

  try {
    // Navigate to local dev server
    await page.goto('http://localhost:5176', { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Check if the body is empty or if there is an error boundary
    const bodyContent = await page.evaluate(() => document.body.innerHTML);
    const rootContent = await page.evaluate(() => document.getElementById('root')?.innerHTML || '');
    console.log('Root Length:', rootContent.length);
    
    await page.screenshot({ path: 'mobile_home.png' });
    
    // Navigate to a case study page
    await page.goto('http://localhost:5176/work/snow-leopard', { waitUntil: 'networkidle2', timeout: 30000 });
    await page.screenshot({ path: 'mobile_cs.png' });
    
    // Navigate to build my brand blueprint
    await page.goto('http://localhost:5176/build-my-brand-blueprint', { waitUntil: 'networkidle2', timeout: 30000 });
    await page.screenshot({ path: 'mobile_blueprint.png' });
    
  } catch (err) {
    console.error('Error navigating:', err);
  }

  await browser.close();
})();
