// Final comprehensive end-to-end test
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ARTIFACTS = "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/final";
fs.mkdirSync(ARTIFACTS, { recursive: true });

const results = {
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  bugs: [],
  notes: [],
  tests: [],
};

function bug(severity, label, message) { results.bugs.push({ severity, label, message }); }
function note(label, message) { results.notes.push(`[${label}] ${message}`); }
function test(name, pass, info) {
  results.tests.push({ name, pass, info });
  if (!pass) bug("P1", name, info || "failed");
}

function attachListeners(page, label) {
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      results.consoleErrors.push(`[${label}] ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => {
    results.pageErrors.push(`[${label}] ${err.name}: ${err.message}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    const f = req.failure();
    if (f && f.errorText && f.errorText.includes("ERR_ABORTED")) return;
    if (url.includes("photo-1602810318383")) return; // known ORB block
    results.failedRequests.push(`[${label}] ${url} - ${f ? f.errorText : "unknown"}`);
  });
}

async function shot(page, name) {
  try {
    await page.screenshot({ path: path.join(ARTIFACTS, `${name}.png`), fullPage: true });
  } catch (e) {}
}

async function go(page, p) {
  await page.goto(`http://localhost:3000${p}`, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(150);
}

async function checkOverflow(page, label) {
  const o = await page.evaluate(() => ({
    docW: document.documentElement.scrollWidth,
    winW: window.innerWidth,
  }));
  if (o.docW > o.winW + 1) {
    bug("P2", `${label}-overflow`, `Horizontal overflow (${o.docW} > ${o.winW})`);
    return false;
  }
  return true;
}

const VIEWS = [
  { w: 320, h: 800, label: "320w" },
  { w: 375, h: 800, label: "375w" },
  { w: 390, h: 800, label: "390w" },
  { w: 430, h: 800, label: "430w" },
  { w: 1280, h: 900, label: "desktop" },
  { w: 1440, h: 900, label: "1440w" },
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const v of VIEWS) {
    console.log(`\n=== viewport ${v.label} (${v.w}px) ===`);
    const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
    const page = await ctx.newPage();
    attachListeners(page, v.label);
    // Home
    await go(page, "/");
    test(`${v.label}-home-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-home`);
    await shot(page, `home-${v.label}`);
    // Mobile menu toggle
    if (v.w < 700) {
      const toggle = page.locator('button.menu-toggle[aria-label="Open menu"]').first();
      const hasOpen = await toggle.isVisible();
      if (hasOpen) {
        await toggle.click();
        await page.waitForTimeout(200);
        const opened = await page.locator('button.menu-toggle[aria-label="Close menu"]').first().isVisible();
        test(`${v.label}-mobile-menu-opens`, opened);
        const navDisplay = await page.locator('#primary-nav').first().evaluate(el => getComputedStyle(el).display);
        test(`${v.label}-mobile-menu-display`, navDisplay === "flex");
        await shot(page, `home-${v.label}-menu-open`);
        await page.locator('button.menu-toggle[aria-label="Close menu"]').first().click();
        await page.waitForTimeout(200);
        const navDisplayClosed = await page.locator('#primary-nav').first().evaluate(el => getComputedStyle(el).display);
        test(`${v.label}-mobile-menu-closes`, navDisplayClosed === "none");
      }
    }
    // Hero CTA
    const cta = page.locator('.hero .button-primary').first();
    if (await cta.isVisible()) {
      await cta.click();
      await page.waitForURL(/\/shop/, { timeout: 5000 }).catch(() => {});
      test(`${v.label}-home-cta`, /\/shop/.test(page.url()));
    }
    // Product link from home
    await go(page, "/");
    const productLink = page.locator('a[href^="/product/"]').first();
    if (await productLink.isVisible()) {
      await productLink.click();
      await page.waitForURL(/\/product\//, { timeout: 5000 }).catch(() => {});
      test(`${v.label}-home-product-link`, /\/product\//.test(page.url()));
    }
    // Shop
    await go(page, "/shop");
    test(`${v.label}-shop-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-shop`);
    await shot(page, `shop-${v.label}`);
    const cardCount = await page.locator(".shop-product-grid article, .product-grid article").count();
    test(`${v.label}-shop-cards`, cardCount > 0, `count=${cardCount}`);
    // Cart
    await go(page, "/cart");
    test(`${v.label}-cart-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-cart`);
    await shot(page, `cart-${v.label}`);
    // Chat
    await go(page, "/chat");
    test(`${v.label}-chat-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-chat`);
    await shot(page, `chat-${v.label}`);
    // Account
    await go(page, "/account");
    test(`${v.label}-account-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-account`);
    await shot(page, `account-${v.label}`);
    // Order history
    await go(page, "/account/orders");
    test(`${v.label}-orders-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-orders`);
    const orderCount = await page.locator("article.order-row").count();
    test(`${v.label}-orders-list`, orderCount > 0, `count=${orderCount}`);
    await shot(page, `orders-${v.label}`);
    // Order detail
    if (orderCount > 0) {
      const href = await page.locator("article.order-row a.order-number").first().getAttribute("href");
      test(`${v.label}-orders-href`, !!href && href.startsWith("/account/orders/"));
      await page.locator("article.order-row a.order-number").first().click();
      await page.waitForURL(/\/account\/orders\/RSH-/, { timeout: 5000 }).catch(() => {});
      test(`${v.label}-order-detail-nav`, /\/account\/orders\/RSH-/.test(page.url()));
      await page.waitForTimeout(500);
      const h1 = await page.locator("h1").first().textContent();
      test(`${v.label}-order-detail-loads`, !!h1 && h1.startsWith("RSH-"));
      await shot(page, `order-detail-${v.label}`);
    }
    // Wishlist
    await go(page, "/account/wishlist");
    test(`${v.label}-wishlist-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-wishlist`);
    // Addresses
    await go(page, "/account/addresses");
    test(`${v.label}-addresses-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-addresses`);
    await ctx.close();
  }
  // Product detail
  console.log("\n=== product detail tests ===");
  for (const v of VIEWS) {
    const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
    const page = await ctx.newPage();
    attachListeners(page, `${v.label}-product`);
    await go(page, "/product/heart-locket-necklace");
    test(`${v.label}-product-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-product`);
    await shot(page, `product-${v.label}`);
    // Add to cart
    const add = page.locator('button.button-primary.detail-add').first();
    if (await add.isVisible()) {
      await add.click();
      await page.waitForTimeout(400);
      // Check cart badge
      const badge = await page.locator('.bag-badge').first().textContent().catch(() => null);
      test(`${v.label}-add-to-cart`, badge === "1", `badge=${badge}`);
    }
    await ctx.close();
  }
  // Checkout flow
  console.log("\n=== checkout flow ===");
  for (const v of VIEWS) {
    const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
    const page = await ctx.newPage();
    attachListeners(page, `${v.label}-checkout`);
    // Seed cart
    await go(page, "/");
    await page.evaluate(() => {
      const sample = [{ productId: "heart-locket-necklace", slug: "heart-locket-necklace", name: "Heart Locket Necklace", price: 1250, quantity: 1, image: "https://example.com/x.jpg", category: "necklaces", variation: null }];
      localStorage.setItem("rushayat-cart", JSON.stringify({ lines: sample }));
    });
    await go(page, "/checkout");
    test(`${v.label}-checkout-loads`, await page.locator("h1").first().isVisible());
    await checkOverflow(page, `${v.label}-checkout`);
    await shot(page, `checkout-${v.label}`);
    // Pick COD and confirm
    const cod = page.locator('label.radio-row').filter({ hasText: /Full COD/i }).first();
    if (await cod.isVisible()) {
      await cod.click();
      await page.waitForTimeout(200);
    }
    // Tick no-return
    const noRet = page.locator('input[type="checkbox"]').first();
    if (await noRet.isVisible()) {
      await noRet.check();
      await page.waitForTimeout(200);
    }
    // Confirm
    const confirm = page.locator('button.button-primary', { hasText: /Confirm order/i }).first();
    if (await confirm.isVisible()) {
      await confirm.click();
      await page.waitForURL(/\/order-success/, { timeout: 5000 }).catch(() => {});
      test(`${v.label}-order-confirmed`, /\/order-success/.test(page.url()));
      await shot(page, `order-success-${v.label}`);
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync("D:/BAUST CSE/Rushayat/rushayat/.qa/findings-final.json", JSON.stringify(results, null, 2));
  console.log("\n--- FINAL ---");
  console.log("Console errors:", results.consoleErrors.length);
  console.log("Page errors:", results.pageErrors.length);
  console.log("Failed requests:", results.failedRequests.length);
  console.log("Bugs:", results.bugs.length);
  console.log("Tests:", results.tests.length, "passed:", results.tests.filter(t => t.pass).length);
  if (results.bugs.length) {
    console.log("\nBug summary:");
    for (const b of results.bugs) console.log(`  [${b.severity}] ${b.label}: ${b.message}`);
  }
})();