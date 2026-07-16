const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('http://localhost:5173/assessment', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const startBtnLocator = page.locator('button', { hasText: /begin|start/i });
  const c = await startBtnLocator.count();
  for (let k = 0; k < c; k++) { if (await startBtnLocator.nth(k).isVisible()) { await startBtnLocator.nth(k).click(); break; } }
  await page.waitForTimeout(600);
  await page.fill('input[placeholder="e.g. PurpleBlue House"]', 'Test Brand Co');
  await page.locator('span:has-text("Select your sector")').click();
  await page.waitForTimeout(300);
  await page.locator('.custom-scrollbar button span').first().click();
  await page.waitForTimeout(300);
  await page.locator('label:has-text("Brand / Business Name")').click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(200);
  await page.locator('button', { hasText: /start scope builder/i }).first().click();
  await page.waitForTimeout(1200);

  const optCount = await page.locator("button[class*='translate-x-1']").count();
  console.log('option button count:', optCount);
  for (let i = 0; i < optCount; i++) {
    const txt = await page.locator("button[class*='translate-x-1']").nth(i).textContent();
    console.log(i, JSON.stringify(txt));
  }

  await page.locator("button[class*='translate-x-1']").first().click();
  await page.waitForTimeout(400);

  const contBtn = page.locator('button', { hasText: /^continue$/i }).first();
  const isDisabled = await contBtn.getAttribute('disabled');
  console.log('continue disabled attr:', isDisabled);
  const contClass = await contBtn.getAttribute('class');
  console.log('continue class:', contClass);

  await page.screenshot({ path: 'debug_after_click.png' });
  await browser.close();
})();
