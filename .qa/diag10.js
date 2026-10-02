// Reproduce checkout overflow with item in cart
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/product/heart-locket-necklace");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  await page.locator('button.button-primary.detail-add').first().click();
  await page.waitForTimeout(500);
  await page.goto("http://localhost:3000/checkout");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
  const overflows = await page.evaluate(() => {
    const docW = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.right > docW + 1) {
        out.push({ tag: el.tagName, cls: (typeof el.className === "string" ? el.className : "").slice(0, 60), right: Math.round(r.right), width: Math.round(r.width) });
      }
    }
    return { docW, out: out.slice(0, 30) };
  });
  console.log("docW:", overflows.docW, "overflows:", overflows.out.length);
  for (const o of overflows.out) console.log(`  ${o.tag} .${o.cls} R=${o.right} W=${o.width}`);
  await page.screenshot({ path: "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/checkout-375-overflow.png", fullPage: true });
  await browser.close();
})();