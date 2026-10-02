// Comprehensive browser QA for Rushayat customer flows.
// Uses Playwright to drive Chromium. Records console errors
// and screenshots, then runs assertions for each flow.

const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_URL || "http://localhost:3000";
const ARTIFACTS = "D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts";
fs.mkdirSync(ARTIFACTS, { recursive: true });

const findings = {
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  brokenImages: [],
  bugs: [],
  notes: [],
};

function note(label, msg) {
  findings.notes.push(`[${label}] ${msg}`);
}

function bug(severity, label, message) {
  findings.bugs.push({ severity, label, message });
}

function attachListeners(page, viewportLabel) {
  page.on("console", (msg) => {
    const entry = `[${viewportLabel}] ${msg.type()}: ${msg.text()}`;
    if (msg.type() === "error") {
      findings.consoleErrors.push(entry);
    }
  });
  page.on("pageerror", (err) => {
    findings.pageErrors.push(`[${viewportLabel}] ${err.name}: ${err.message}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    const f = req.failure();
    if (f && f.errorText && f.errorText.includes("ERR_ABORTED")) return;
    findings.failedRequests.push(`[${viewportLabel}] ${url} - ${f ? f.errorText : "unknown"}`);
  });
  page.on("response", (resp) => {
    const url = resp.url();
    const status = resp.status();
    if (status >= 400 && !url.includes("/_next/")) {
      findings.failedRequests.push(`[${viewportLabel}] ${status} ${url}`);
    }
  });
}

async function shot(page, name) {
  const p = path.join(ARTIFACTS, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: true });
  } catch (e) {
    note("screenshot", `failed ${name}: ${e.message}`);
  }
}

async function clearStorage(page) {
  await page.evaluate(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {}
  });
}

async function setViewport(browser, w, h, label) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  attachListeners(page, label);
  return { ctx, page };
}

async function close(ctx) {
  await ctx.close();
}

async function expectVisible(page, selector, label) {
  try {
    await page.locator(selector).first().waitFor({ state: "visible", timeout: 4000 });
    return true;
  } catch (e) {
    bug("P2", label, `Selector not visible: ${selector}`);
    return false;
  }
}

async function checkOverflow(page, label) {
  const overflow = await page.evaluate(() => {
    return {
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      bodyW: document.body.scrollWidth,
      hScroll: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  if (overflow.hScroll) {
    note("overflow", `${label}: docW=${overflow.docW} winW=${overflow.winW} bodyW=${overflow.bodyW}`);
    bug("P2", label, `Horizontal overflow (${overflow.docW} > ${overflow.winW})`);
  }
  return overflow;
}

async function go(page, p) {
  const url = `${BASE}${p}`;
  const resp = await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return resp;
}

async function testHome(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `home-${label}`);
  const r = await go(page, "/");
  if (!r || r.status() >= 400) bug("P0", `home-${label}`, `Home status ${r ? r.status() : "n/a"}`);
  await expectVisible(page, "h1", "home");
  await checkOverflow(page, `home-${label}`);
  await shot(page, `home-${label}`);
  try {
    const brand = await page.locator('a.brand[aria-label="Rushayat home"]').first();
    if (!(await brand.isVisible())) bug("P1", "home-brand", "Brand link not visible");
  } catch (e) {
    bug("P1", "home-brand", `Brand check failed: ${e.message}`);
  }
  if (w < 700) {
    try {
      await page.locator('button[aria-label="Open menu"]').first().click({ timeout: 3000 });
      await page.waitForTimeout(300);
      await shot(page, `home-${label}-menu-open`);
      const opened = await page.locator('button[aria-label="Close menu"]').first().isVisible();
      if (!opened) bug("P1", "home-mobile-menu", "Mobile menu did not open");
      await page.locator('button[aria-label="Close menu"]').first().click({ timeout: 3000 });
      await page.waitForTimeout(200);
      const closed = await page.locator('button[aria-label="Open menu"]').first().isVisible();
      if (!closed) bug("P1", "home-mobile-menu", "Mobile menu did not close back to open state");
    } catch (e) {
      bug("P1", "home-mobile-menu", `Mobile menu test failed: ${e.message}`);
    }
  }
  try {
    const cta = page.locator('a[href="/shop"].button.button-primary').first();
    if (await cta.isVisible()) {
      await cta.click();
      await page.waitForLoadState("domcontentloaded", { timeout: 5000 });
      if (!page.url().endsWith("/shop")) bug("P1", "home-cta", `Hero CTA did not navigate to /shop, got ${page.url()}`);
    }
  } catch (e) {
    bug("P2", "home-cta", `Hero CTA test failed: ${e.message}`);
  }
  try {
    await page.goto(`${BASE}`, { waitUntil: "domcontentloaded" });
    const productLink = page.locator('a[href^="/product/"]').first();
    if (await productLink.isVisible()) {
      await productLink.click();
      await page.waitForLoadState("domcontentloaded", { timeout: 5000 });
      if (!/\/product\//.test(page.url())) bug("P1", "home-product-link", `Product link broken, got ${page.url()}`);
    }
  } catch (e) {
    bug("P2", "home-product-link", `Product link test failed: ${e.message}`);
  }
  await close(ctx);
}

async function testShop(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `shop-${label}`);
  await go(page, "/shop");
  await expectVisible(page, "h1", "shop");
  await checkOverflow(page, `shop-${label}`);
  await shot(page, `shop-${label}`);
  const cardCount = await page.locator("article.product-card").count();
  if (cardCount === 0) bug("P0", "shop", "No product cards visible");
  const wishlistCount = await page.locator('button[aria-label*="Save"]').count();
  if (wishlistCount === 0) bug("P2", "shop-wishlist", "No wishlist buttons found");
  try {
    await page.locator('input[aria-label="Search products"]').fill("ring");
    await page.waitForTimeout(400);
    await shot(page, `shop-${label}-search`);
    await page.locator('input[aria-label="Search products"]').fill("");
    await page.waitForTimeout(300);
  } catch (e) {
    bug("P2", "shop-search", `Search test failed: ${e.message}`);
  }
  try {
    await page.locator('select[aria-label="Filter by category"]').selectOption("rings");
    await page.waitForTimeout(400);
    await shot(page, `shop-${label}-filter-rings`);
    await page.locator('select[aria-label="Filter by category"]').selectOption("all");
    await page.waitForTimeout(300);
  } catch (e) {
    bug("P2", "shop-filter", `Filter test failed: ${e.message}`);
  }
  try {
    await page.locator('input[aria-label="Maximum price"]').fill("1");
    await page.waitForTimeout(400);
    await shot(page, `shop-${label}-filter-empty`);
    await page.locator('input[aria-label="Maximum price"]').fill("");
    await page.waitForTimeout(300);
  } catch (e) {
    note("shop-empty", `Empty filter test: ${e.message}`);
  }
  await close(ctx);
}

async function testProduct(browser, w, h, label, expectSlug, opts = {}) {
  const { ctx, page } = await setViewport(browser, w, h, `product-${label}`);
  await go(page, `/product/${expectSlug}`);
  await expectVisible(page, "h1", `product-${expectSlug}`);
  await checkOverflow(page, `product-${label}`);
  await shot(page, `product-${label}`);
  if (opts.hasVariations) {
    try {
      const pills = page.locator(".variation-pill");
      const count = await pills.count();
      if (count >= 2) {
        await pills.nth(1).click();
        await page.waitForTimeout(300);
        await shot(page, `product-${label}-variation2`);
      }
    } catch (e) {
      bug("P2", `product-variation-${expectSlug}`, `Variation interaction failed: ${e.message}`);
    }
  }
  if (!opts.unavailable && !opts.requestable) {
    try {
      const q = page.locator(".quantity-control");
      if (await q.first().isVisible()) {
        await page.locator('button[aria-label="Increase quantity"]').first().click();
        await page.locator('button[aria-label="Increase quantity"]').first().click();
        await page.waitForTimeout(200);
        await page.locator('button[aria-label="Decrease quantity"]').first().click();
        await page.waitForTimeout(200);
      }
      const addBtn = page.locator('button.button-primary.detail-add');
      if (await addBtn.first().isVisible()) {
        await addBtn.first().click();
        await page.waitForTimeout(400);
      }
    } catch (e) {
      bug("P2", `product-cart-${expectSlug}`, `Cart interaction failed: ${e.message}`);
    }
  }
  try {
    const saveBtn = page.locator('button[aria-label="Save to wishlist"], button[aria-label="Remove from wishlist"]');
    if (await saveBtn.first().isVisible()) {
      await saveBtn.first().click();
      await page.waitForTimeout(300);
      await shot(page, `product-${label}-wishlist`);
    }
  } catch (e) {
    note("product-wishlist", `Wishlist toggle failed: ${e.message}`);
  }
  await close(ctx);
}

async function testCartFlow(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `cart-${label}`);
  await go(page, "/");
  await clearStorage(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await go(page, "/product/heart-locket-necklace");
  await page.waitForTimeout(800);
  try {
    await page.locator('button.button-primary.detail-add').first().click();
    await page.waitForTimeout(400);
  } catch (e) {
    bug("P0", "cart-add", `Add to bag failed: ${e.message}`);
  }
  await go(page, "/cart");
  await expectVisible(page, "h1", "cart");
  await checkOverflow(page, `cart-${label}`);
  await shot(page, `cart-${label}-with-item`);
  try {
    const inc = page.locator('button[aria-label^="Increase "]').first();
    await inc.click();
    await page.waitForTimeout(200);
    await inc.click();
    await page.waitForTimeout(200);
    const qtyText = await page.locator('.quantity-control span[aria-live="polite"]').first().textContent();
    if (parseInt(qtyText, 10) !== 3) bug("P2", "cart-qty-increase", `Quantity should be 3, got ${qtyText}`);
    await shot(page, `cart-${label}-qty3`);
  } catch (e) {
    bug("P2", "cart-qty", `Quantity increase failed: ${e.message}`);
  }
  try {
    const dec = page.locator('button[aria-label^="Decrease "]').first();
    await dec.click();
    await page.waitForTimeout(200);
    await dec.click();
    await page.waitForTimeout(200);
    await shot(page, `cart-${label}-qty1`);
    const qtyText = await page.locator('.quantity-control span[aria-live="polite"]').first().textContent();
    if (parseInt(qtyText, 10) !== 1) bug("P2", "cart-qty-min", `Quantity should be 1, got ${qtyText}`);
  } catch (e) {
    bug("P2", "cart-qty-min", `Min qty failed: ${e.message}`);
  }
  try {
    const badge = page.locator('.bag-badge').first();
    const text = await badge.textContent();
    if (text !== "1") note("cart-badge", `Header cart count ${text}, expected 1`);
  } catch (e) {
    note("cart-badge", `Cart badge check: ${e.message}`);
  }
  try {
    await go(page, "/product/pearl-bracelet");
    await page.waitForTimeout(600);
    await page.locator('button.button-primary.detail-add').first().click();
    await page.waitForTimeout(400);
  } catch (e) {
    note("cart-add2", `Second add failed: ${e.message}`);
  }
  await go(page, "/cart");
  await shot(page, `cart-${label}-two-items`);
  try {
    const remove = page.locator('button[aria-label^="Remove "]').first();
    await remove.click();
    await page.waitForTimeout(300);
    await shot(page, `cart-${label}-after-remove`);
  } catch (e) {
    bug("P2", "cart-remove", `Remove failed: ${e.message}`);
  }
  try {
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    const cartEmpty = await page.locator(".cart-empty").count();
    if (cartEmpty > 0) bug("P0", "cart-persistence", "Cart did not persist after refresh");
    await shot(page, `cart-${label}-after-reload`);
  } catch (e) {
    bug("P0", "cart-persistence", `Persistence reload failed: ${e.message}`);
  }
  try {
    while ((await page.locator('button[aria-label^="Remove "]').count()) > 0) {
      await page.locator('button[aria-label^="Remove "]').first().click();
      await page.waitForTimeout(200);
    }
    await shot(page, `cart-${label}-empty`);
    const emptyHeading = await page.locator('h1, h2').filter({ hasText: /empty/i }).count();
    if (emptyHeading === 0) bug("P1", "cart-empty", "Empty state heading not found");
  } catch (e) {
    bug("P2", "cart-empty", `Empty cart test: ${e.message}`);
  }
  await close(ctx);
}

async function testWishlist(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `wishlist-${label}`);
  await go(page, "/");
  await clearStorage(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await go(page, "/product/heart-locket-necklace");
  await page.waitForTimeout(600);
  try {
    const saveBtn = page.locator('button[aria-label="Save to wishlist"]').first();
    await saveBtn.click();
    await page.waitForTimeout(300);
  } catch (e) {
    bug("P0", "wishlist-add-detail", `Add from detail failed: ${e.message}`);
  }
  try {
    await go(page, "/shop");
    await page.waitForTimeout(600);
    const saveBtns = page.locator('button[aria-label*="Save "][aria-label*=" to wishlist"]');
    const count = await saveBtns.count();
    if (count > 0) {
      await saveBtns.nth(0).click();
      await page.waitForTimeout(300);
    }
  } catch (e) {
    note("wishlist-add-shop", `Add from shop failed: ${e.message}`);
  }
  await go(page, "/account/wishlist");
  await expectVisible(page, "h1", "wishlist");
  await shot(page, `wishlist-${label}-page`);
  const itemCount = await page.locator("article.product-card").count();
  if (itemCount === 0) bug("P0", "wishlist-page", "Wishlist page empty after adding items");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  const stillThere = await page.locator("article.product-card").count();
  if (stillThere === 0) bug("P0", "wishlist-persistence", "Wishlist did not persist after reload");
  try {
    const removeBtn = page.locator('button[aria-label*="Remove "][aria-label*=" from wishlist"]').first();
    if (await removeBtn.isVisible()) {
      await removeBtn.click();
      await page.waitForTimeout(300);
      await shot(page, `wishlist-${label}-after-remove`);
    }
  } catch (e) {
    note("wishlist-remove", `Remove from wishlist: ${e.message}`);
  }
  await close(ctx);
}

async function testChat(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `chat-${label}`);
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/product/heart-locket-necklace");
  await page.waitForTimeout(600);
  await page.locator('button.button-primary.detail-add').first().click();
  await page.waitForTimeout(300);
  await go(page, "/chat");
  await expectVisible(page, ".chat-shell", "chat");
  await checkOverflow(page, `chat-${label}`);
  await shot(page, `chat-${label}-initial`);
  try {
    await page.locator('textarea#chat-message-input').fill("Hi, is this still available?");
    await page.locator('button.send').click();
    await page.waitForTimeout(500);
    await shot(page, `chat-${label}-sent`);
    const bubbleCount = await page.locator('.chat-bubble.customer').count();
    if (bubbleCount === 0) bug("P0", "chat-send", "Customer message bubble did not appear");
  } catch (e) {
    bug("P0", "chat-send", `Send message failed: ${e.message}`);
  }
  await page.waitForTimeout(3000);
  await shot(page, `chat-${label}-after-reply`);
  const adminCount = await page.locator('.chat-bubble.admin').count();
  if (adminCount === 0) bug("P0", "chat-reply", "No admin reply appeared after send");
  const bargainBtn = page.locator('button.button', { hasText: /Propose a bargain/i });
  if (await bargainBtn.first().isVisible()) {
    try {
      await bargainBtn.first().click();
      await page.waitForTimeout(200);
      await shot(page, `chat-${label}-bargain-open`);
      const propose = page.locator('.bargain-card input[aria-label*="discount"]').first();
      if (await propose.isVisible()) {
        await propose.fill("100");
        await page.locator('button.button-primary', { hasText: /Propose/i }).first().click();
        await page.waitForTimeout(3500);
        await shot(page, `chat-${label}-bargain-offer`);
      }
    } catch (e) {
      note("chat-bargain", `Bargain interaction: ${e.message}`);
    }
  } else {
    note("chat-bargain", "Bargain button not visible because bargain is disabled");
  }
  await close(ctx);
}

async function testCheckout(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `checkout-${label}`);
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/product/heart-locket-necklace");
  await page.waitForTimeout(600);
  await page.locator('button.button-primary.detail-add').first().click();
  await page.waitForTimeout(300);
  await go(page, "/checkout");
  await expectVisible(page, "h1", "checkout");
  await checkOverflow(page, `checkout-${label}`);
  await shot(page, `checkout-${label}-initial`);
  try {
    await page.locator('button.button-primary', { hasText: /Confirm order/i }).click();
    await page.waitForTimeout(400);
    await shot(page, `checkout-${label}-empty-submit`);
    const errorPanel = await page.locator('.notice-panel.warning').count();
    if (errorPanel === 0) bug("P0", "checkout-validation", "Empty submission did not produce errors");
  } catch (e) {
    bug("P0", "checkout-validation", `Empty submit test: ${e.message}`);
  }
  try {
    await page.locator('#use-saved').click();
    await page.waitForTimeout(200);
    await shot(page, `checkout-${label}-another-address`);
  } catch (e) {
    note("checkout-address", `Toggle another address: ${e.message}`);
  }
  try {
    await page.locator('input[placeholder="Full name"]').fill("Test Customer");
    await page.locator('input[placeholder="01XXXXXXXXX"]').fill("01700000000");
    await page.locator('select').nth(0).selectOption("Dhaka");
    await page.waitForTimeout(200);
    const inputs = await page.locator('.field-grid input[type="text"], .field-grid input:not([type])').all();
    // district and area
    await inputs[2].fill("Dhaka");
    await inputs[3].fill("Dhanmondi");
    await page.locator('textarea').first().fill("House 1, Road 1");
    await page.locator('label.radio-row', { hasText: /Full bKash/i }).first().click();
    await page.locator('#no-return-ack').check();
    await shot(page, `checkout-${label}-filled`);
  } catch (e) {
    bug("P1", "checkout-fill", `Form fill failed: ${e.message}`);
  }
  await close(ctx);
}

async function testOrderSuccess(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `order-success-${label}`);
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/product/heart-locket-necklace");
  await page.waitForTimeout(600);
  await page.locator('button.button-primary.detail-add').first().click();
  await page.waitForTimeout(300);
  await go(page, "/checkout");
  await page.waitForTimeout(400);
  try {
    await page.locator('label.radio-row', { hasText: /Full bKash/i }).first().click();
    await page.locator('#no-return-ack').check();
    await page.locator('button.button-primary', { hasText: /Confirm order/i }).click();
    await page.waitForLoadState("domcontentloaded", { timeout: 6000 });
    await page.waitForTimeout(400);
  } catch (e) {
    bug("P0", "order-success-flow", `Could not complete order flow: ${e.message}`);
  }
  if (!page.url().includes("/order-success")) {
    bug("P0", "order-success-flow", `Did not navigate to order-success, got ${page.url()}`);
  } else {
    await checkOverflow(page, `order-success-${label}`);
    await shot(page, `order-success-${label}`);
    try {
      await page.locator('input[placeholder="01XXXXXXXXX"]').fill("01700000000");
      await page.locator('input[placeholder="TRX-XXXXXXX"]').fill("TRX-TEST1234");
      const allInputs = page.locator('input[inputmode="numeric"]');
      await allInputs.first().fill("1250");
      const filePath = path.join(ARTIFACTS, "fake-proof.png");
      const pngBytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
      fs.writeFileSync(filePath, pngBytes);
      await page.locator('#payment-proof').setInputFiles(filePath);
      await shot(page, `order-success-${label}-form`);
      await page.locator('button.button-primary', { hasText: /Submit for verification/i }).click();
      await page.waitForTimeout(500);
      await shot(page, `order-success-${label}-submitted`);
    } catch (e) {
      bug("P1", "order-payment-proof", `Payment proof submission: ${e.message}`);
    }
  }
  await close(ctx);
}

async function testAccount(browser, w, h, label) {
  const { ctx, page } = await setViewport(browser, w, h, `account-${label}`);
  await go(page, "/account");
  await expectVisible(page, "h1", "account");
  await checkOverflow(page, `account-${label}`);
  await shot(page, `account-${label}`);
  await go(page, "/account/orders");
  await expectVisible(page, "h1", "account-orders");
  await shot(page, `account-orders-${label}`);
  const orderRowCount = await page.locator("article.order-row").count();
  if (orderRowCount === 0) bug("P1", "account-orders", "No orders rendered");
  if (orderRowCount > 0) {
    try {
      await page.locator("article.order-row a.order-number").first().click();
      await page.waitForLoadState("domcontentloaded");
      if (!/\/account\/orders\//.test(page.url())) bug("P1", "order-detail-link", `Order detail did not load, got ${page.url()}`);
      await shot(page, `order-detail-${label}`);
    } catch (e) {
      bug("P1", "order-detail-link", `Order detail navigation: ${e.message}`);
    }
  }
  await go(page, "/account/orders");
  try {
    await page.locator('button[role="tab"]', { hasText: /Delivered/i }).first().click();
    await page.waitForTimeout(300);
    await shot(page, `account-orders-${label}-filter-delivered`);
  } catch (e) {
    note("order-filter", `Filter test: ${e.message}`);
  }
  await go(page, "/account/addresses");
  await expectVisible(page, "h1", "addresses");
  await shot(page, `addresses-${label}`);
  try {
    await page.locator('button', { hasText: /Add address/i }).first().click();
    await page.waitForTimeout(200);
    await shot(page, `addresses-${label}-add-open`);
    await page.locator('button', { hasText: /Save address/i }).click();
    await page.waitForTimeout(300);
    await shot(page, `addresses-${label}-add-empty`);
    await page.locator('input[placeholder="Full name"]').fill("Test Customer");
    await page.locator('input[placeholder="01XXXXXXXXX"]').fill("01700000000");
    await page.locator('select').first().selectOption("Dhaka");
    const inputs = await page.locator('.field-grid input[type="text"], .field-grid input:not([type])').all();
    await inputs[2].fill("Dhaka");
    await inputs[3].fill("Dhanmondi");
    await page.locator('textarea').first().fill("House 99, Road 9");
    await page.locator('button', { hasText: /Save address/i }).click();
    await page.waitForTimeout(300);
    await shot(page, `addresses-${label}-added`);
  } catch (e) {
    bug("P1", "addresses-add", `Address add flow: ${e.message}`);
  }
  await close(ctx);
}

async function testKeyboardFlow(browser) {
  const { ctx, page } = await setViewport(browser, 1280, 800, "kbd");
  await go(page, "/");
  await page.waitForTimeout(400);
  try {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(100);
    await page.keyboard.press("Tab");
    await page.waitForTimeout(100);
  } catch (e) {
    note("keyboard", `Tab navigation: ${e.message}`);
  }
  await shot(page, "keyboard");
  await close(ctx);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [w, h, label] of [
      [320, 720, "320w"],
      [375, 800, "375w"],
      [390, 800, "390w"],
      [430, 900, "430w"],
      [1280, 800, "desktop"],
      [1440, 900, "1440w"],
    ]) {
      console.log(`=== viewport ${label} ===`);
      await testHome(browser, w, h, label);
      await testShop(browser, w, h, label);
      await testProduct(browser, w, h, label, "heart-locket-necklace");
      await testProduct(browser, w, h, label, "crystal-stud-earrings", { hasVariations: true });
      await testProduct(browser, w, h, label, "satin-hand-fan", { requestable: true });
    }
    await testCartFlow(browser, 1280, 800, "desktop");
    await testCartFlow(browser, 375, 800, "mobile");
    await testWishlist(browser, 1280, 800, "desktop");
    await testWishlist(browser, 375, 800, "mobile");
    await testChat(browser, 1280, 800, "desktop");
    await testChat(browser, 375, 800, "mobile");
    await testCheckout(browser, 1280, 800, "desktop");
    await testCheckout(browser, 375, 800, "mobile");
    await testOrderSuccess(browser, 1280, 800, "desktop");
    await testOrderSuccess(browser, 375, 800, "mobile");
    await testAccount(browser, 1280, 800, "desktop");
    await testAccount(browser, 375, 800, "mobile");
    await testKeyboardFlow(browser);
  } catch (e) {
    console.error("FATAL", e);
  } finally {
    await browser.close();
  }
  fs.writeFileSync("D:/BAUST CSE/Rushayat/rushayat/.qa/findings.json", JSON.stringify(findings, null, 2));
  console.log(`--- DONE ---`);
  console.log(`Console errors: ${findings.consoleErrors.length}`);
  console.log(`Page errors: ${findings.pageErrors.length}`);
  console.log(`Failed requests: ${findings.failedRequests.length}`);
  console.log(`Bugs: ${findings.bugs.length}`);
  console.log(`Notes: ${findings.notes.length}`);
  if (findings.consoleErrors.length) console.log("Console errors:\n" + findings.consoleErrors.slice(0, 30).join("\n"));
  if (findings.pageErrors.length) console.log("Page errors:\n" + findings.pageErrors.slice(0, 30).join("\n"));
  if (findings.failedRequests.length) console.log("Failed requests:\n" + findings.failedRequests.slice(0, 30).join("\n"));
  if (findings.bugs.length) console.log("Bugs:\n" + findings.bugs.slice(0, 50).map(b => `  ${b.severity} ${b.label}: ${b.message}`).join("\n"));
})();