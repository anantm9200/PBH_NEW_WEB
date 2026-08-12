const { chromium } = require('playwright');
const DIR = '/private/tmp/claude-504/-Users-shravanikhurpe-Desktop-PBH-WEB/0df02827-efc6-4bab-860f-cc960ea19d1e/scratchpad/rhythm';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // ---- WELCOME SCREEN (step 0) ----
  await page.goto('http://localhost:4183/assessment', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const welcomeInfo = await page.evaluate(() => {
    const header = document.querySelector('header');
    const headerRect = header.getBoundingClientRect();
    const homeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Home' || b.textContent.includes('Home'));
    const homeBtnRect = homeBtn ? homeBtn.getBoundingClientRect() : null;
    const phaseLabel = Array.from(document.querySelectorAll('div')).find(d => d.textContent.includes('Phase 1 / Discovery') && d.children.length === 0);
    const phaseLabelRect = phaseLabel ? phaseLabel.getBoundingClientRect() : null;
    const h2 = document.querySelector('h2');
    const h2Rect = h2 ? h2.getBoundingClientRect() : null;
    return {
      headerBottom: Math.round(headerRect.bottom),
      homeBtnTop: homeBtnRect ? Math.round(homeBtnRect.top) : null,
      homeBtnBottom: homeBtnRect ? Math.round(homeBtnRect.bottom) : null,
      phaseLabelTop: phaseLabelRect ? Math.round(phaseLabelRect.top) : null,
      phaseLabelText: phaseLabel ? phaseLabel.textContent : null,
      h2Top: h2Rect ? Math.round(h2Rect.top) : null,
      h2Text: h2 ? h2.textContent : null,
    };
  });
  console.log('=== WELCOME SCREEN (step 0) ===');
  console.log(JSON.stringify(welcomeInfo, null, 2));
  await page.screenshot({ path: `${DIR}/welcome_before.png` });

  // ---- QUESTION 1 SCREEN (step 1) ----
  await page.fill('input[placeholder="e.g. PurpleBlue House"]', 'Test Brand');
  await page.click('text=Select your sector');
  await page.waitForTimeout(300);
  await page.click('text=Information Technology');
  await page.waitForTimeout(200);
  await page.click('button:has-text("Start Scope Builder")');
  await page.waitForTimeout(1800);

  const q1Info = await page.evaluate(() => {
    const header = document.querySelector('header');
    const headerRect = header.getBoundingClientRect();
    const backBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().includes('Back'));
    const backBtnRect = backBtn ? backBtn.getBoundingClientRect() : null;
    // progress bar container - find element containing "Phase 1" and a "%" sibling
    const phaseSpan = Array.from(document.querySelectorAll('span')).find(s => /Phase 1/i.test(s.textContent) && s.children.length === 0);
    const phaseSpanRect = phaseSpan ? phaseSpan.getBoundingClientRect() : null;
    const progressBarParent = phaseSpan ? phaseSpan.closest('.fixed') : null;
    const progressBarRect = progressBarParent ? progressBarParent.getBoundingClientRect() : null;
    const phaseLabel = Array.from(document.querySelectorAll('div')).find(d => d.textContent.includes('Phase 1 / Discovery') && d.children.length === 0);
    const phaseLabelRect = phaseLabel ? phaseLabel.getBoundingClientRect() : null;
    const h2 = document.querySelector('h2');
    const h2Rect = h2 ? h2.getBoundingClientRect() : null;
    const hint = Array.from(document.querySelectorAll('p')).find(p => /Select the most accurate/i.test(p.textContent));
    const hintRect = hint ? hint.getBoundingClientRect() : null;
    const firstOption = Array.from(document.querySelectorAll('button')).find(b => /^01/.test(b.textContent.trim()));
    const firstOptionRect = firstOption ? firstOption.getBoundingClientRect() : null;
    return {
      headerBottom: Math.round(headerRect.bottom),
      backBtnTop: backBtnRect ? Math.round(backBtnRect.top) : null,
      progressBarTop: progressBarRect ? Math.round(progressBarRect.top) : null,
      progressBarBottom: progressBarRect ? Math.round(progressBarRect.bottom) : null,
      phaseLabelTop: phaseLabelRect ? Math.round(phaseLabelRect.top) : null,
      phaseLabelBottom: phaseLabelRect ? Math.round(phaseLabelRect.bottom) : null,
      h2Top: h2Rect ? Math.round(h2Rect.top) : null,
      h2Bottom: h2Rect ? Math.round(h2Rect.bottom) : null,
      h2Text: h2 ? h2.textContent : null,
      hintTop: hintRect ? Math.round(hintRect.top) : null,
      hintBottom: hintRect ? Math.round(hintRect.bottom) : null,
      firstOptionTop: firstOptionRect ? Math.round(firstOptionRect.top) : null,
    };
  });
  console.log('=== QUESTION 1 SCREEN (step 1) ===');
  console.log(JSON.stringify(q1Info, null, 2));
  await page.screenshot({ path: `${DIR}/q1_before.png` });

  await page.close();
  await browser.close();
})();
