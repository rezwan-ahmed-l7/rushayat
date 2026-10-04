import { test, expect } from "@playwright/test";
import { clearStorage, go, trackConsoleErrors } from "./_helpers";

/**
 * Cart end-to-end behaviour.
 *
 * The cart lives in localStorage under `rushayat-cart` and
 * emits a `rushayat-cart-updated` event so the header counter
 * stays in sync.
 */

test.beforeEach(async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
});

test("Add to bag from PDP increments the header counter", async ({ page }) => {
  const teardown = trackConsoleErrors(page, "cart-add");
  await go(page, "/product/heart-locket-necklace");
  const bagLink = page.getByRole("link", { name: /^View your bag/i });
  await expect(bagLink).toHaveAttribute(
    "aria-label",
    /View your bag \(0 items\)/i,
  );

  // Scroll into view so the sticky header doesn't intercept clicks
  const addBtn = page.getByTestId("pdp-add-to-bag");
  await addBtn.scrollIntoViewIfNeeded();
  await addBtn.click({ force: true });

  await expect(bagLink).toHaveAttribute(
    "aria-label",
    /View your bag \(1 items?\)/i,
  );
  expect(teardown()).toEqual([]);
});

test("Quantity +/- on cart page", async ({ page }) => {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/cart");

  const inc = page.getByRole("button", { name: /Increase Heart Locket Necklace/i });
  const dec = page.getByRole("button", { name: /Decrease Heart Locket Necklace/i });
  await expect(inc).toBeVisible();

  // The qty stepper shows the live quantity on all viewports.
  const qty = page.locator(".ed-qty-stepper .qty").first();
  await expect(qty).toHaveText("1");

  // Scroll into view before each interaction so the cart-mobile-bar
  // or sticky header doesn't intercept clicks on mobile.
  await inc.scrollIntoViewIfNeeded();
  await inc.click({ force: true });
  await inc.click({ force: true });
  // Now quantity should be 3
  await expect(qty).toHaveText("3");

  await dec.scrollIntoViewIfNeeded();
  await dec.click({ force: true });
  await dec.click({ force: true });
  // Back to 1
  await expect(qty).toHaveText("1");
});

test("Remove a line from the cart", async ({ page }) => {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/cart");

  const remove = page.getByRole("button", {
    name: /Remove Heart Locket Necklace from bag/i,
  });
  await remove.scrollIntoViewIfNeeded();
  await remove.click({ force: true });
  await expect(
    page.getByRole("heading", { name: /Your bag is empty/i }),
  ).toBeVisible();
});

test("Empty cart shows empty state", async ({ page }) => {
  await go(page, "/cart");
  await expect(
    page.getByRole("heading", { name: /Your bag is empty/i }),
  ).toBeVisible();
});

test("Cart persists across page reload", async ({ page }) => {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 2 }]),
    );
  });
  await go(page, "/cart");
  await page.reload();
  await expect(page.getByText(/Heart Locket Necklace/i).first()).toBeVisible();
  // Quantity 2 should still be rendered in the stepper.
  await expect(page.locator(".ed-qty-stepper .qty").first()).toHaveText("2");
});

test("Cart persists when navigating Shop → Cart", async ({ page }) => {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/shop");
  await go(page, "/cart");
  await expect(page.getByText(/Heart Locket Necklace/i).first()).toBeVisible();
});