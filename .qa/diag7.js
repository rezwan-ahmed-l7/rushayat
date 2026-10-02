// Verify the order detail link actually navigates
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/account/orders");
  await page.waitForLoadState("networkidle");
  // Wait extra time for hydration
  await page.waitForTimeout(800);
  console.log("orders URL:", page.url());
  // Check that orders rendered
  const orderCount = await page.locator("article.order-row").count();
  console.log("order rows:", orderCount);
  // Get the first order number link
  const firstOrderNumber = await page.locator("article.order-row a.order-number").first().textContent();
  console.log("first order number text:", firstOrderNumber);
  const firstOrderHref = await page.locator("article.order-row a.order-number").first().getAttribute("href");
  console.log("first order number href:", firstOrderHref);
  // Click and check the new URL
  await page.locator("article.order-row a.order-number").first().click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  console.log("after click URL:", page.url());
  await page.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/order-detail-direct.png", fullPage: true });
  // Now try direct navigation
  await page.goto("http://localhost:3000/account/orders/RSH-1042");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  console.log("direct URL:", page.url());
  const h1 = await page.locator("h1").first().textContent();
  console.log("direct h1:", h1);
  await page.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/order-detail-direct-nav.png", fullPage: true });
  await browser.close();
})();