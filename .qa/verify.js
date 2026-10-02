// Verify the fixes: home at 320px and primary-nav at 375px
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  // Home at 320px
  const ctx1 = await browser.newContext({ viewport: { width: 320, height: 800 } });
  const p1 = await ctx1.newPage();
  await p1.goto("http://localhost:3000/");
  await p1.waitForLoadState("networkidle");
  const homeW = await p1.evaluate(() => ({ docW: document.documentElement.clientWidth, bodyW: document.body.scrollWidth }));
  console.log("home 320w:", JSON.stringify(homeW));
  await p1.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/home-320w-fixed.png", fullPage: true });
  // Cart at 375px - check primary-nav is hidden
  const ctx2 = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const p2 = await ctx2.newPage();
  await p2.goto("http://localhost:3000/cart");
  await p2.waitForLoadState("networkidle");
  const navDisplay = await p2.locator("#storefront-navigation").first().evaluate(el => getComputedStyle(el).display);
  console.log("cart 375w nav display:", navDisplay);
  await p2.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/cart-375w-fixed.png", fullPage: true });
  // Click menu toggle and verify it opens
  await p2.locator(".menu-toggle").first().click();
  await p2.waitForTimeout(150);
  const navDisplayOpen = await p2.locator("#storefront-navigation").first().evaluate(el => getComputedStyle(el).display);
  const navClass = await p2.locator("#storefront-navigation").first().getAttribute("class");
  console.log("cart 375w nav display after open:", navDisplayOpen, "class:", navClass);
  await p2.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/cart-375w-fixed-open.png", fullPage: true });
  await browser.close();
})();