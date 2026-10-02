// Verify checkout with proper cart shape
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  // Use actual add-to-cart flow
  await page.goto("http://localhost:3000/product/heart-locket-necklace");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  await page.locator('button.button-primary.detail-add').first().click();
  await page.waitForTimeout(500);
  await page.goto("http://localhost:3000/checkout");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
  const h1 = await page.locator("h1").first().textContent().catch(() => null);
  console.log("checkout h1:", h1);
  const itemsHeading = await page.locator("h2").filter({ hasText: /Items in your order/i }).count();
  console.log("items heading count:", itemsHeading);
  const summary = await page.locator(".checkout-summary").count();
  console.log("summary present:", summary);
  // Now do the full flow
  await page.locator('label.radio-row').filter({ hasText: /Full COD/i }).first().click();
  await page.waitForTimeout(200);
  await page.locator('input[type="checkbox"]').first().check();
  await page.waitForTimeout(200);
  await page.locator('button.button-primary', { hasText: /Confirm order/i }).first().click();
  await page.waitForURL(/\/order-success/, { timeout: 8000 }).catch(() => {});
  console.log("after confirm URL:", page.url());
  const successH1 = await page.locator("h1").first().textContent().catch(() => null);
  console.log("order success h1:", successH1);
  await browser.close();
})();