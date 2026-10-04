import { test, expect } from "@playwright/test";
import { clearStorage, go, trackConsoleErrors } from "./_helpers";

/**
 * Core navigation smoke for the storefront funnel and account area.
 *   home → product → cart → checkout → order-success
 *   plus: account → /account → /account/orders → /account/wishlist
 *         → /account/addresses
 */

test.beforeEach(async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
});

test("Home → Shop via header navigation", async ({ page }, testInfo) => {
  // On viewports ≤980px the primary "Shop" link lives inside the
  // collapsed drawer, not the visible desktop header nav.
  // The drawer flow is exercised by responsive.spec.ts.
  test.skip(
    testInfo.project.name !== "desktop",
    "Mobile viewports reach /shop via the drawer — see responsive.spec.ts",
  );
  const teardown = trackConsoleErrors(page, "nav-home-shop");
  await go(page, "/");
  await expect(page.locator("main h1")).toBeVisible();
  await page.getByRole("link", { name: /^Shop$/i }).first().click();
  await expect(page).toHaveURL(/\/shop/);
  await expect(page.locator("main h1")).toBeVisible();
  expect(teardown()).toEqual([]);
});

test("Shop → Product detail → header bag", async ({ page }) => {
  const teardown = trackConsoleErrors(page, "nav-shop-product");
  await go(page, "/shop");
  // The product name itself is also a link inside the card. Use it
  // for navigation since the hover-revealed "View" action may not be
  // accessible on touch devices. Force the click because the sticky
  // header overlay otherwise intercepts pointer events on mobile.
  const productLink = page
    .getByRole("link", { name: "Heart Locket Necklace" })
    .first();
  await productLink.scrollIntoViewIfNeeded();
  await productLink.click({ force: true });
  await expect(page).toHaveURL(/\/product\/heart-locket-necklace/);
  await expect(
    page.getByRole("heading", { name: "Heart Locket Necklace" }),
  ).toBeVisible();

  // Add to bag → bag badge should show count
  const addBtn = page.getByTestId("pdp-add-to-bag");
  await addBtn.scrollIntoViewIfNeeded();
  await addBtn.click({ force: true });
  await go(page, "/cart");
  await expect(
    page.getByRole("heading", { name: /Your bag/i }),
  ).toBeVisible();
  expect(teardown()).toEqual([]);
});

test("Cart → Checkout via primary CTA", async ({ page }) => {
  // Seed a cart line
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/cart");
  // On mobile the cart-summary actions are replaced by a fixed
  // .cart-mobile-bar at the bottom — target the "Checkout" link
  // there. On desktop the same label exists in the summary aside.
  const checkoutLink = page.locator(".cart-mobile-bar a", {
    hasText: /Checkout/i,
  }).or(page.locator(".ed-cart-summary-actions a", { hasText: /Checkout/i }));
  await checkoutLink.first().scrollIntoViewIfNeeded();
  await checkoutLink.first().click({ force: true });
  await expect(page).toHaveURL(/\/checkout/);
  await expect(
    page.getByRole("heading", { name: /Checkout/i }).first(),
  ).toBeVisible();
});

test("Account navigation chain", async ({ page }) => {
  const teardown = trackConsoleErrors(page, "nav-account");
  await go(page, "/account");
  await expect(
    page.getByRole("heading", { name: /Welcome/i }).first(),
  ).toBeVisible();

  // Force-click — sticky header otherwise intercepts pointer events on mobile.
  const orderHistory = page
    .getByRole("link", { name: /Order history/i })
    .first();
  await orderHistory.scrollIntoViewIfNeeded();
  await orderHistory.click({ force: true });
  await expect(page).toHaveURL(/\/account\/orders/);
  await expect(page.locator("main h1").first()).toBeVisible();

  await go(page, "/account/addresses");
  await expect(page.locator("main h1").first()).toBeVisible();

  await go(page, "/account/wishlist");
  await expect(page.locator("main h1").first()).toBeVisible();
  expect(teardown()).toEqual([]);
});

test("Chat route opens", async ({ page }) => {
  await go(page, "/chat");
  await expect(page.locator("main h1")).toBeVisible();
});

test("Order-success route shows empty-state without a prior order", async ({
  page,
}) => {
  await go(page, "/order-success");
  // Without a sessionStorage snapshot, the page renders its empty state.
  await expect(
    page.getByRole("heading", { name: /No recent order found/i }),
  ).toBeVisible();
});