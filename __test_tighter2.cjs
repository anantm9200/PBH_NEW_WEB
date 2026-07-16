const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('http://localhost:4183/assessment', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.fill('input[placeholder="e.g. PurpleBlue House"]', 'Test Brand');
  await page.click('text=Select your sector');
  await page.waitForTimeout(300);
  await page.click('text=Information Technology');
  await page.waitForTimeout(200);
  await page.click('button:has-text("Start Scope Builder")');
  await page.waitForTimeout(1500);

  const result = await page.evaluate(() => {
    const h2 = document.querySelector('h2');
    let depth5 = h2.parentElement;
    while (depth5 && !depth5.className.includes('px-[3%]')) depth5 = depth5.parentElement;

    const backBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().includes('Back'));
    const progressHeader = backBtn.closest('.fixed');

    const prevPt5 = depth5.style.paddingTop;
    depth5.style.paddingTop = '100px';

    const h2Top = Math.round(h2.getBoundingClientRect().top);
    const progressHeaderBottom = Math.round(progressHeader.getBoundingClientRect().bottom);
    const phaseSpan = Array.from(document.querySelectorAll('span')).find(s => /Phase 1/i.test(s.textContent) && s.children.length === 0);
    const phaseLabelTop = Math.round(phaseSpan.getBoundingClientRect().top);

    depth5.style.paddingTop = prevPt5;
    return { found: !!depth5, h2Top, progressHeaderBottom, phaseLabelTop, buffer: phaseLabelTop - progressHeaderBottom };
  });
  console.log('With xl:pt-[100px]:', JSON.stringify(result));
  await page.close();
  await browser.close();
})();
