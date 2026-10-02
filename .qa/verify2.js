// Verify chat and checkout actually render
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  // Chat
  await page.goto("http://localhost:3000/chat");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
  const chatH = await page.evaluate(() => ({
    h1: document.querySelectorAll("h1").length,
    h2: document.querySelectorAll("h2").length,
    chatShell: document.querySelectorAll(".chat-shell").length,
  }));
  console.log("chat:", JSON.stringify(chatH));
  // Checkout
  await page.goto("http://localhost:3000/");
  await page.evaluate(() => {
    localStorage.setItem("rushayat-cart", JSON.stringify({ lines: [{ productId: "heart-locket-necklace", slug: "heart-locket-necklace", name: "Heart Locket Necklace", price: 1250, quantity: 1, image: "https://example.com/x.jpg", category: "necklaces", variation: null }] }));
  });
  await page.goto("http://localhost:3000/checkout");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
  const coH = await page.evaluate(() => ({
    h1: Array.from(document.querySelectorAll("h1")).map(h => h.textContent),
    h2: Array.from(document.querySelectorAll("h2")).map(h => h.textContent),
    hasCartSummary: !!document.querySelector(".checkout-summary"),
  }));
  console.log("checkout:", JSON.stringify(coH));
  await browser.close();
})();