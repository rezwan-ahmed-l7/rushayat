// Verify full e2e at all viewports - properly drive each step
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ARTIFACTS = "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/final";
fs.mkdirSync(ARTIFACTS, { recursive: true });

const results = { consoleErrors: [], pageErrors: [], failedRequests: [], tests: [], overflows: [] };

function test(name, pass, info) {
  results.tests.push({ name, pass, info });
}

function attachListeners(page, label) {
  page.on("console", (msg) => {
    if (msg.type() === "error") results.consoleErrors.push(`[${label}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => {
    results.pageErrors.push(`[${label}] ${err.name}: ${err.message}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    const f = req.failure();
    if (f && f.errorText && f.errorText.includes("ERR_ABORTED")) return;
    if (url.includes("photo-1602810318383")) return;
    results.failedRequests.push(`[${label}] ${url} - ${f ? f.errorText : "unknown"}`);
  });
}

async function checkOverflow(page, label) {
  const o = await page.evaluate(() => ({
    docW: document.documentElement.scrollWidth, winW: window.innerWidth,
  }));
  if (o.docW > o.winW + 1) {
    results.overflows.push({ label, docW: o.docW, winW: o.winW });
    return false;
  }
  return true;
}

async function go(page, p) {
  await page.goto(`http://localhost:3000${p}`, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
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
    console.log(`\n=== ${v.label} (${v.w}px) ===`);
    const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
    const page = await ctx.newPage();
    attachListeners(page, v.label);

    // 1. HOME
    await go(page, "/");
    test(`${v.label}-home-renders`, (await page.locator(".hero h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-home`);

    // Mobile menu
    if (v.w < 700) {
      const open = page.locator('button.menu-toggle[aria-label="Open menu"]').first();
      if (await open.isVisible()) {
        await open.click();
        await page.waitForTimeout(200);
        const navDisplay = await page.locator('#primary-nav').first().evaluate(el => getComputedStyle(el).display);
        test(`${v.label}-menu-opens`, navDisplay === "flex");
        const closeBtn = page.locator('button.menu-toggle[aria-label="Close menu"]').first();
        await closeBtn.click();
        await page.waitForTimeout(200);
        const navDisplay2 = await page.locator('#primary-nav').first().evaluate(el => getComputedStyle(el).display);
        test(`${v.label}-menu-closes`, navDisplay2 === "none");
      }
    }

    // 2. SHOP
    await go(page, "/shop");
    test(`${v.label}-shop-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-shop`);
    const productCount = await page.locator("article.product-card").count();
    test(`${v.label}-shop-products`, productCount >= 5, `count=${productCount}`);

    // 3. PRODUCT DETAIL
    await go(page, "/product/heart-locket-necklace");
    test(`${v.label}-product-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-product`);
    const addBtn = page.locator('button.button-primary.detail-add').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(500);
      const badge = await page.locator('.bag-badge').first().textContent().catch(() => null);
      test(`${v.label}-add-to-cart`, badge === "1", `badge=${badge}`);
    }

    // 4. CART
    await go(page, "/cart");
    test(`${v.label}-cart-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-cart`);
    // Test qty + and -
    const inc = page.locator('button[aria-label^="Increase "]').first();
    if (await inc.isVisible()) {
      await inc.click();
      await page.waitForTimeout(200);
      const qty = await page.locator('.quantity-control span[aria-live="polite"]').first().textContent();
      test(`${v.label}-cart-qty-inc`, qty === "2", `qty=${qty}`);
    }

    // 5. CHECKOUT
    await go(page, "/checkout");
    test(`${v.label}-checkout-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-checkout`);
    // Pick COD
    await page.locator('label.radio-row').filter({ hasText: /Full COD/i }).first().click();
    await page.waitForTimeout(200);
    // Check no-return ack (last checkbox on the page)
    const cbs = await page.locator('input[type="checkbox"]').all();
    for (const cb of cbs) {
      const id = await cb.getAttribute("id");
      if (id !== "use-saved") await cb.check();
    }
    // Confirm
    await page.locator('button.button-primary', { hasText: /Confirm order/i }).first().click();
    await page.waitForURL(/\/order-success/, { timeout: 8000 }).catch(() => {});
    test(`${v.label}-order-confirmed`, /\/order-success/.test(page.url()), `url=${page.url()}`);

    // 6. ORDER SUCCESS
    if (/\/order-success/.test(page.url())) {
      const successH1 = await page.locator("h1").first().textContent();
      test(`${v.label}-success-h1`, /thank/i.test(successH1) || /placed/i.test(successH1), `h1=${successH1}`);
    }

    // 7. CHAT (separate context-less page)
    await go(page, "/chat");
    test(`${v.label}-chat-renders`, (await page.locator(".chat-shell").first().isVisible()));
    await checkOverflow(page, `${v.label}-chat`);
    // Send a message
    const input = page.locator('textarea#chat-message-input').first();
    if (await input.isVisible()) {
      await input.fill("Test question");
      await page.locator('button.send').first().click();
      await page.waitForTimeout(500);
      const bubbles = await page.locator('.chat-bubble.customer').count();
      test(`${v.label}-chat-send`, bubbles >= 1, `bubbles=${bubbles}`);
    }

    // 8. ACCOUNT + ORDERS
    await go(page, "/account");
    test(`${v.label}-account-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-account`);

    await go(page, "/account/orders");
    test(`${v.label}-orders-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-orders`);
    const orderCount = await page.locator("article.order-row").count();
    test(`${v.label}-orders-list`, orderCount > 0, `count=${orderCount}`);
    if (orderCount > 0) {
      await page.locator("article.order-row a.order-number").first().click();
      await page.waitForURL(/\/account\/orders\/RSH-/, { timeout: 5000 }).catch(() => {});
      test(`${v.label}-order-detail-nav`, /\/account\/orders\/RSH-/.test(page.url()));
      const orderH1 = await page.locator("h1").first().textContent();
      test(`${v.label}-order-detail-renders`, /^RSH-/.test(orderH1), `h1=${orderH1}`);
    }

    // 9. ADDRESSES
    await go(page, "/account/addresses");
    test(`${v.label}-addresses-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-addresses`);

    // 10. WISHLIST
    await go(page, "/account/wishlist");
    test(`${v.label}-wishlist-renders`, (await page.locator("h1").first().isVisible()));
    await checkOverflow(page, `${v.label}-wishlist`);

    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync("D:/BAUST CSE/Rushayat/rushayat/.qa/findings-final.json", JSON.stringify(results, null, 2));
  console.log("\n--- FINAL ---");
  console.log("Console errors:", results.consoleErrors.length);
  console.log("Page errors:", results.pageErrors.length);
  console.log("Failed requests:", results.failedRequests.length);
  console.log("Overflows:", results.overflows.length);
  const passed = results.tests.filter(t => t.pass).length;
  console.log("Tests:", results.tests.length, "passed:", passed, "failed:", results.tests.length - passed);
  if (results.overflows.length) {
    console.log("Overflows:");
    for (const o of results.overflows) console.log(`  [${o.label}] ${o.docW} > ${o.winW}`);
  }
  if (results.tests.some(t => !t.pass)) {
    console.log("\nFailed tests:");
    for (const t of results.tests.filter(t => !t.pass)) console.log(`  ${t.name}: ${t.info}`);
  }
})();