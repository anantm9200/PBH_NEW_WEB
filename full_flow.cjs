const { chromium } = require('playwright');

async function completeFlow(page) {
  await page.goto('http://localhost:5173/assessment', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Begin
  const startBtnLocator = page.locator('button', { hasText: /begin|start/i });
  const c = await startBtnLocator.count();
  for (let k = 0; k < c; k++) {
    if (await startBtnLocator.nth(k).isVisible()) { await startBtnLocator.nth(k).click(); break; }
  }
  await page.waitForTimeout(600);

  // Fill brand name + sector
  await page.fill('input[placeholder="e.g. PurpleBlue House"]', 'Test Brand Co');
  await page.locator('span:has-text("Select your sector")').click();
  await page.waitForTimeout(300);
  await page.locator('.custom-scrollbar button span').first().click();
  await page.waitForTimeout(300);
  // close dropdown by clicking elsewhere
  await page.locator('label:has-text("Brand / Business Name")').click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(200);

  // Start Scope Builder / Continue button on opening screen
  let continueBtn = page.locator('button', { hasText: /continue|next|start scope builder/i }).first();
  if (await continueBtn.count() > 0) {
    await continueBtn.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(500);
  }

  // Answer up to 8 quiz question screens
  for (let i = 0; i < 8; i++) {
    const blueprintCount = await page.locator('h2:has-text("Blueprint")').count();
    if (blueprintCount > 0) break;

    // Quiz option buttons have class signature: rounded-[12px] border ... hover:translate-x-1
    const optionCards = page.locator("button[class*='translate-x-1']");
    let clickedOption = false;
    const cardCount = await optionCards.count();
    for (let j = 0; j < cardCount; j++) {
      const el = optionCards.nth(j);
      if (await el.isVisible().catch(() => false)) {
        await el.click({ timeout: 2000 }).catch(() => {});
        clickedOption = true;
        break;
      }
    }

    await page.waitForTimeout(300);
    const nextBtn = page.locator('button', { hasText: /^continue$/i }).first();
    if (await nextBtn.count() > 0 && await nextBtn.isVisible().catch(() => false)) {
      await nextBtn.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(600);
    } else if (!clickedOption) {
      break;
    }
  }

  await page.waitForTimeout(500);
}

(async () => {
  const browser = await chromium.launch();
  const viewports = [
    { name: 'desktop-1920', width: 1920, height: 1080 },
    { name: 'desktop-1366', width: 1366, height: 768 },
    { name: 'mobile-375', width: 375, height: 812 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await completeFlow(page);

    const blueprintCount = await page.locator('h2:has-text("Blueprint")').count();
    console.log(`\n=== [${vp.name}] Reached Blueprint screen: ${blueprintCount > 0} ===`);

    if (blueprintCount > 0) {
      const info = await page.evaluate(() => {
        const wrapper = document.querySelector('.overflow-y-auto.custom-scrollbar');
        if (!wrapper) return { found: false };
        const style = getComputedStyle(wrapper);
        return {
          found: true,
          maxHeight: style.maxHeight,
          overflowY: style.overflowY,
          borderRadius: style.borderRadius,
          scrollHeight: wrapper.scrollHeight,
          clientHeight: wrapper.clientHeight,
          isScrollable: wrapper.scrollHeight > wrapper.clientHeight,
          pageScrollHeight: document.documentElement.scrollHeight,
          viewportHeight: window.innerHeight,
        };
      });
      console.log(`[${vp.name}] Scroll wrapper:`, JSON.stringify(info));

      // Internal scroll test
      const wrapperHandle = page.locator('.overflow-y-auto.custom-scrollbar').first();
      const beforeScroll = await wrapperHandle.evaluate(el => el.scrollTop);
      await wrapperHandle.evaluate(el => { el.scrollTop = 400; });
      const afterScroll = await wrapperHandle.evaluate(el => el.scrollTop);
      console.log(`[${vp.name}] Internal scroll: before=${beforeScroll} after=${afterScroll} works=${afterScroll > beforeScroll}`);
      await wrapperHandle.evaluate(el => { el.scrollTop = 0; });

      // Continue/Next button reachability without scrolling the page a huge amount
      const nextProjBtn = page.locator('button', { hasText: /Next: Project Context/i });
      console.log(`[${vp.name}] "Next: Project Context" button present: ${await nextProjBtn.count() > 0}`);

      // Test checkbox toggle inside the scroll card
      const firstDeliverableToggle = page.locator('.overflow-y-auto.custom-scrollbar .cursor-pointer').first();
      if (await firstDeliverableToggle.count() > 0) {
        const beforeSelected = await page.evaluate(() => document.querySelectorAll('.border-\\[\\#2A97D9\\]').length);
        await firstDeliverableToggle.click({ timeout: 3000 }).catch(e => console.log('checkbox click err', e.message));
        await page.waitForTimeout(200);
        const afterSelected = await page.evaluate(() => document.querySelectorAll('.border-\\[\\#2A97D9\\]').length);
        console.log(`[${vp.name}] Checkbox toggle test: before=${beforeSelected} after=${afterSelected}`);
      }

      // Test "Select All" button
      const selectAllBtn = page.locator('button:has-text("Select All")').first();
      if (await selectAllBtn.count() > 0) {
        await selectAllBtn.click({ timeout: 3000 }).catch(e => console.log('select all err', e.message));
        console.log(`[${vp.name}] "Select All" click: OK`);
      }

      await page.screenshot({ path: `deliv_screenshot_${vp.name}.png`, fullPage: false });
    } else {
      await page.screenshot({ path: `debug_stuck_${vp.name}.png`, fullPage: true });
    }

    console.log(`[${vp.name}] Page errors:`, errors.length ? errors : 'none');
    await page.close();
  }

  await browser.close();
})();
