// Check checkout at 375 with empty cart (test scenario)
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/checkout");
  await page.waitForLoadState("networkidle");
  const sizes = await page.evaluate(() => {
    return {
      docW: document.documentElement.clientWidth,
      bodyScrollW: document.body.scrollWidth,
      htmlScrollW: document.documentElement.scrollWidth,
      hScroll: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  console.log("empty checkout:", JSON.stringify(sizes));
  // And again with cart seeded
  await page.evaluate(() => {
    const sample = [{ productId: "heart-locket-necklace", slug: "heart-locket-necklace", name: "Heart Locket Necklace", price: 1250, quantity: 1, image: "https://example.com/img.jpg", category: "necklaces", variation: null }];
    localStorage.setItem("rushayat-cart", JSON.stringify({ lines: sample }));
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const sizes2 = await page.evaluate(() => {
    return {
      docW: document.documentElement.clientWidth,
      bodyScrollW: document.body.scrollWidth,
      htmlScrollW: document.documentElement.scrollWidth,
      hScroll: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  console.log("with item checkout:", JSON.stringify(sizes2));
  await browser.close();
})();