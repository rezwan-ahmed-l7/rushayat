// Detailed check on home at 320px
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/");
  await page.waitForLoadState("networkidle");
  // Check widths of header-inner, site-shell, body, html
  const sizes = await page.evaluate(() => {
    const get = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { W: Math.round(r.width), L: Math.round(r.left), R: Math.round(r.right) };
    };
    return {
      html: get("html"),
      body: get("body"),
      shell: get(".site-shell"),
      announcement: get(".announcement"),
      announcementInner: get(".announcement-inner"),
      headerInner: get(".header-inner"),
      brand: get(".brand"),
      nav: get(".desktop-nav"),
      actions: get(".header-actions"),
      account: get(".header-actions a[aria-label='Account']"),
      bag: get(".header-actions .bag-link"),
      toggle: get(".menu-toggle"),
    };
  });
  console.log(JSON.stringify(sizes, null, 2));
  await browser.close();
})();
