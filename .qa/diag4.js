// Find element causing horizontal overflow on checkout at 375px width.
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  // Pre-seed cart so checkout has content
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/shop");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const sample = [{ productId: "heart-locket-necklace", slug: "heart-locket-necklace", name: "Heart Locket Necklace", price: 1250, quantity: 1, image: "https://example.com/img.jpg", category: "necklaces", variation: null }];
    localStorage.setItem("rushayat-cart", JSON.stringify({ lines: sample }));
  });
  await page.goto("http://localhost:3000/checkout");
  await page.waitForLoadState("networkidle");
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
        const text = (el.textContent || "").slice(0, 30).replace(/\s+/g, " ").trim();
        results.push({ tag, id, cls, right: Math.round(r.right), left: Math.round(r.left), width: Math.round(r.width), text });
      }
    }
    return { docW, results: results.slice(0, 80) };
  });
  console.log("docW:", overflows.docW);
  console.log("overflows:", overflows.results.length);
  for (const o of overflows.results) {
    console.log(`  ${o.tag}${o.id} .${o.cls}  L=${o.left} R=${o.right} W=${o.width}  text="${o.text}"`);
  }
  await browser.close();
})();
