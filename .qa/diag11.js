// Find the widest element and trace upward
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
  // Inspect parent widths
  const info = await page.evaluate(() => {
    const get = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { W: Math.round(r.width), L: Math.round(r.left), R: Math.round(r.right), display: cs.display, gridCols: cs.gridTemplateColumns };
    };
    return {
      html: get("html"),
      body: get("body"),
      main: get("main"),
      pageSection: get(".page-section"),
      pageShell: get(".page-shell"),
      shell: get(".site-shell"),
      checkoutSection: get(".checkout-section"),
      checkoutGrid: get(".checkout-grid"),
      firstCard: get(".checkout-card"),
      fieldGrid: get(".field-grid"),
      select: get(".field select"),
    };
  });
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();