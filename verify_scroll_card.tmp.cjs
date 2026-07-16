const { chromium } = require('playwright');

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
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', err => errors.push(err.message));

    await page.goto('http://localhost:5173/assessment', { waitUntil: 'networkidle' });

    // Click "Begin" / start button
    await page.waitForTimeout(800);
    const startBtnLocator = page.locator('button', { hasText: /begin|start/i });
    const startBtnCount = await startBtnLocator.count();
    let startBtn = null;
    for (let k = 0; k < startBtnCount; k++) { if (await startBtnLocator.nth(k).isVisible()) { startBtn = startBtnLocator.nth(k); break; } }
    if (startBtn) {
      await startBtn.scrollIntoViewIfNeeded(); await startBtn.click({ force: true });
      await page.waitForTimeout(500);
    }

    // Answer 6 questions by clicking the first available option each time
    for (let i = 0; i < 8; i++) {
      const optionButtons = page.locator('[class*="cursor-pointer"], button').filter({ hasText: /.+/ });
      // Try to detect if we've reached the deliverables screen
      const blueprintHeading = await page.locator('h2:has-text("Blueprint")').count();
      if (blueprintHeading > 0) break;

      // Find quiz option cards - look for elements with role button-like structure
      const cards = page.locator('div.cursor-pointer, button');
      const count = await cards.count();
      if (count === 0) break;
      // click a reasonably-sized option (skip nav buttons)
      let clicked = false;
      for (let j = 0; j < count; j++) {
        const el = cards.nth(j);
        const box = await el.boundingBox().catch(() => null);
        if (box && box.width > 100 && box.height > 40) {
          const text = (await el.textContent()) || '';
          if (/back|next|continue/i.test(text)) continue;
          await el.click({ timeout: 3000 }).catch(() => {});
          clicked = true;
          break;
        }
      }
      await page.waitForTimeout(400);
      // try clicking a "Continue"/"Next" button if present
      const nextBtn = page.locator('button', { hasText: /continue|next/i }).first();
      if (await nextBtn.count() > 0) {
        await nextBtn.click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(500);
      }
      if (!clicked) break;
    }

    await page.waitForTimeout(500);
    const blueprintHeading = await page.locator('h2:has-text("Blueprint")').count();
    console.log(`\n[${vp.name}] Reached Blueprint screen: ${blueprintHeading > 0}`);

    if (blueprintHeading > 0) {
      // Check the scrollable card wrapper exists with correct overflow
      const info = await page.evaluate(() => {
        const heading = Array.from(document.querySelectorAll('h2')).find(h => h.textContent.includes('Blueprint'));
        if (!heading) return null;
        const container = heading.closest('div[key], div');
        // find the scrollable wrapper by class signature
        const wrapper = document.querySelector('.custom-scrollbar.overflow-y-auto, [class*="overflow-y-auto"][class*="custom-scrollbar"]');
        if (!wrapper) return { found: false };
        const style = getComputedStyle(wrapper);
        return {
          found: true,
          maxHeight: style.maxHeight,
          overflowY: style.overflowY,
          scrollHeight: wrapper.scrollHeight,
          clientHeight: wrapper.clientHeight,
          isScrollable: wrapper.scrollHeight > wrapper.clientHeight,
          pageScrollHeight: document.documentElement.scrollHeight,
          viewportHeight: window.innerHeight,
        };
      });
      console.log(`[${vp.name}] Scroll wrapper info:`, JSON.stringify(info, null, 2));

      // Try scrolling within the card
      const wrapperHandle = page.locator('.overflow-y-auto.custom-scrollbar').first();
      if (await wrapperHandle.count() > 0) {
        const before = await wrapperHandle.evaluate(el => el.scrollTop);
        await wrapperHandle.evaluate(el => el.scrollTop = 300);
        const after = await wrapperHandle.evaluate(el => el.scrollTop);
        console.log(`[${vp.name}] Internal scroll test: before=${before} after=${after} (scrolled: ${after > before})`);
      }

      // Test checkbox click still works
      const firstCheckbox = page.locator('.overflow-y-auto.custom-scrollbar .cursor-pointer').first();
      if (await firstCheckbox.count() > 0) {
        await firstCheckbox.click({ timeout: 3000 }).catch(e => console.log(`[${vp.name}] checkbox click error:`, e.message));
        console.log(`[${vp.name}] Clicked first deliverable checkbox successfully`);
      }

      // Check "Next: Project Context" button is visible in a shorter page
      const nextProjBtn = page.locator('button', { hasText: /Next: Project Context/i });
      const btnCount = await nextProjBtn.count();
      console.log(`[${vp.name}] "Next: Project Context" button present: ${btnCount > 0}`);

      // screenshot
      await page.screenshot({ path: `/private/tmp/claude-504/-Users-shravanikhurpe-Desktop-PBH-WEB/0df02827-efc6-4bab-860f-cc960ea19d1e/scratchpad/deliv_${vp.name}.png`, fullPage: false });
    }

    console.log(`[${vp.name}] Console/page errors:`, errors.length ? errors : 'none');
    await page.close();
  }

  await browser.close();
})();
