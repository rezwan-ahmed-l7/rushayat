// Find the element causing horizontal overflow at 320px width.
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/");
  await page.waitForLoadState("networkidle");
  // Walk every element and find those whose right edge > viewport width
  const overflows = await page.evaluate(() => {
    const docW = document.documentElement.clientWidth;
    const results = [];
    const all = document.querySelectorAll("*");
    for (const el of all) {
      const r = el.getBoundingClientRect();
      if (r.right > docW + 1 || r.left < -1) {
        const cls = (el.className && typeof el.className === "string") ? el.className.slice(0, 80) : "";
        const tag = el.tagName.toLowerCase();
        const id = el.id ? "#" + el.id : "";
        results.push({ tag, id, cls, right: Math.round(r.right), left: Math.round(r.left), width: Math.round(r.width) });
      }
    }
    return { docW, results: results.slice(0, 60) };
  });
  console.log("docW:", overflows.docW);
  console.log("overflows:", overflows.results.length);
  for (const o of overflows.results) {
    console.log(`  ${o.tag}${o.id} .${o.cls}  L=${o.left} R=${o.right} W=${o.width}`);
  }
  await browser.close();
})();
