// Check actual computed style of checkout-grid at 375px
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
  // Use CDP to get all matched rules
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const doc = await cdp.send("DOM.getDocument", { depth: -1 });
  const node = await cdp.send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: ".checkout-grid" });
  if (node && node.nodeId) {
    const matched = await cdp.send("CSS.getMatchedStylesForNode", { nodeId: node.nodeId });
    const rules = (matched.matchedCSSRules || []).map(r => {
      const sel = r.rule?.selectorList?.text;
      const props = (r.rule?.style?.cssProperties || [])
        .filter(p => p.name === "grid-template-columns" || p.name === "display");
      return { sel, media: r.rule?.media?.text, props };
    });
    for (const r of rules) {
      console.log(`[${r.media || "no-media"}] ${r.sel}: ${JSON.stringify(r.props)}`);
    }
  }
  await browser.close();
})();