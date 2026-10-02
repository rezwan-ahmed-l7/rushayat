// Diagnostic check: see what the menu state is on /cart at mobile width.
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/cart");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/diag-cart-375.png", fullPage: true });
  const menuOpenAttr = await page.locator('#storefront-navigation').first().getAttribute('class');
  console.log('nav class:', menuOpenAttr);
  const toggleAria = await page.locator('.menu-toggle').first().getAttribute('aria-label');
  console.log('toggle aria-label:', toggleAria);
  const expanded = await page.locator('.menu-toggle').first().getAttribute('aria-expanded');
  console.log('toggle aria-expanded:', expanded);
  // Check display CSS
  const computed = await page.locator('#storefront-navigation').first().evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      display: style.display,
      position: style.position,
      visibility: style.visibility,
    };
  });
  console.log('computed:', JSON.stringify(computed));
  await browser.close();
})();