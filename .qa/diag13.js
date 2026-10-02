// Get final computed grid-template-columns at 375
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/product/heart-locket-necklace");
  await page.waitForLoadState("networkidle");
  await page.locator('button.button-primary.detail-add').first().click();
  await page.waitForTimeout(500);
  await page.goto("http://localhost:3000/checkout");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
  const v = await page.locator(".checkout-grid").first().evaluate(el => ({
    gt: getComputedStyle(el).gridTemplateColumns,
    cols: getComputedStyle(el).gridTemplateColumns.split(" ").length,
  }));
  console.log(JSON.stringify(v));
  // Also try forcing a refresh and see
  await browser.close();
})();