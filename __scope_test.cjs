const { chromium } = require('playwright');
const DIR = '/private/tmp/claude-504/-Users-shravanikhurpe-Desktop-PBH-WEB/0df02827-efc6-4bab-860f-cc960ea19d1e/scratchpad/scope-builder';

const viewports = [
  ['1366x768', 1366, 768],
  ['1440x900', 1440, 900],
  ['1536x864', 1536, 864],
  ['1920x1080', 1920, 1080],
  ['2560x1440', 2560, 1440],
];

(async () => {
  const browser = await chromium.launch();
  for (const [name, w, h] of viewports) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://localhost:4183/assessment', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    await page.fill('input[placeholder="e.g. PurpleBlue House"]', 'Test Brand');
    await page.click('text=Select your sector');
    await page.waitForTimeout(400);
    await page.click('text=Information Technology');
    await page.waitForTimeout(300);
    const startBtn = page.locator('button:has-text("Start Scope Builder")');
    await startBtn.click();
    await page.waitForTimeout(1500);

    await page.screenshot({ path: `${DIR}/q1_${name}.png`, fullPage: false });

    const info = await page.evaluate(() => {
      const sw = document.documentElement.scrollWidth;
      const iw = window.innerWidth;
      return { overflowDiff: sw - iw };
    });
    console.log(name, 'errors:', errors, 'overflow:', info.overflowDiff);
    await page.close();
  }
  await browser.close();
})();
