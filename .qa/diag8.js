// Diagnose checkout overflow on initial visit
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  // Pre-seed cart
  await page.goto("http://localhost:3000/shop");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const sample = [{ productId: "heart-locket-necklace", slug: "heart-locket-necklace", name: "Heart Locket Necklace", price: 1250, quantity: 1, image: "https://example.com/img.jpg", category: "necklaces", variation: null }];
    localStorage.setItem("rushayat-cart", JSON.stringify({ lines: sample }));
  });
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
  console.log("Initial (with item):", JSON.stringify(sizes));
  // Find overflowing elements
  const overflows = await page.evaluate(() => {
    const docW = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.right > docW + 1) {
        out.push({ tag: el.tagName, cls: (typeof el.className === "string" ? el.className : "").slice(0, 60), right: Math.round(r.right), width: Math.round(r.width) });
      }
    }
    return out.slice(0, 30);
  });
  console.log("overflows:", overflows.length);
  for (const o of overflows) console.log(`  ${o.tag} .${o.cls} R=${o.right} W=${o.width}`);
  await browser.close();
})();