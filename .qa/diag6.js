// Detailed: probe each child of .header-actions to find the right edge of #1 (search).
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/");
  await page.waitForLoadState("networkidle");
  const info = await page.evaluate(() => {
    const actions = document.querySelector(".header-actions");
    if (!actions) return null;
    const out = [];
    for (const child of actions.children) {
      const r = child.getBoundingClientRect();
      const cs = getComputedStyle(child);
      out.push({
        tag: child.tagName,
        cls: child.className,
        display: cs.display,
        visibility: cs.visibility,
        W: Math.round(r.width),
        L: Math.round(r.left),
        R: Math.round(r.right),
      });
    }
    return out;
  });
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();