const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Get the absolute path to the HTML file
  const filePath = `file://${path.join(__dirname, 'seo_execution_plan.html')}`;
  
  await page.goto(filePath, { waitUntil: 'networkidle' });
  
  // Generate the PDF
  await page.pdf({
    path: '/Users/shravanikhurpe/Desktop/PBH_SEO_Execution_Directives.pdf',
    format: 'A4',
    printBackground: true,
    margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
  });

  await browser.close();
  console.log('PDF generated successfully.');
})();
