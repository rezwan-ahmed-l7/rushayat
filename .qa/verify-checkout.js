// Verify checkout at 320, 375, 390, 430
const { chromium } = require("playwright");
const WIDTHS = [320, 375, 390, 430];
(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
    const page = await ctx.newPage();
    await page.goto("http://localhost:3000/product/heart-locket-necklace");
    await page.waitForLoadState("networkidle");
    await page.locator('button.button-primary.detail-add').first().click();
    await page.waitForTimeout(500);
    await page.goto("http://localhost:3000/checkout");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500);
    const o = await page.evaluate(() => ({
      docW: document.documentElement.scrollWidth, winW: window.innerWidth,
    }));
    console.log(`${w}px: docW=${o.docW} winW=${o.winW} overflow=${o.docW > o.winW + 1}`);
    await ctx.close();
  }
  await browser.close();
})();