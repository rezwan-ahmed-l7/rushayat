// Deeper diagnostic check: get matched CSS rules for primary-nav.
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/cart");
  await page.waitForLoadState("networkidle");
  // Use CDP to get matched styles
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const doc = await cdp.send("DOM.getDocument", { depth: -1 });
  function findNode(node, query) {
    if (!node) return null;
    if (node.nodeName === query) return node;
    if (!node.children) return null;
    for (const c of node.children) {
      const r = findNode(c, query);
      if (r) return r;
    }
    return null;
  }
  const navNode = await cdp.send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: "#storefront-navigation" });
  if (navNode && navNode.nodeId) {
    const matched = await cdp.send("CSS.getMatchedStylesForNode", { nodeId: navNode.nodeId });
    const rules = (matched.matchedCSSRules || []).flatMap(r => {
      const sel = r.rule?.selectorList?.text;
      const props = (r.rule?.style?.cssProperties || []).filter(p => p.name === 'display' || p.name === 'position');
      return props.map(p => `[${sel}] ${p.name}: ${p.value}`);
    });
    console.log("Matched rules for #storefront-navigation:");
    rules.forEach(r => console.log("  " + r));
  }
  await browser.close();
})();