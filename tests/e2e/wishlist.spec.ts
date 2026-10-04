import { test, expect } from "@playwright/test";
import { clearStorage, go, trackConsoleErrors } from "./_helpers";

/**
 * Wishlist end-to-end behaviour.
 *
 * The wishlist lives in localStorage under `rushayat-wishlist`
 * and emits a `rushayat-wishlist-updated` event so multiple
 * tabs / the header counter stay in sync.
 */

test.beforeEach(async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
});

async function clickPdpWishlist(page: import("@playwright/test").Page) {
  const btn = page.getByRole("button", { name: /Save to wishlist/i });
  await btn.scrollIntoViewIfNeeded();
  await btn.click({ force: true });
}

async function clickPdpUnsave(page: import("@playwright/test").Page) {
  const btn = page.getByRole("button", { name: /Remove from wishlist/i });
  await btn.scrollIntoViewIfNeeded();
  await btn.click({ force: true });
}

test("Save from PDP → header counter increments", async ({ page }) => {
  const teardown = trackConsoleErrors(page, "wishlist-save");
  await go(page, "/product/heart-locket-necklace");

  // Scope to the header icon — its aria-label includes "(N items)".
  const wishlistLink = page
    .locator("header")
    .getByRole("link", { name: /Wishlist \(/i });
  // Initial label should report 0 items
  await expect(wishlistLink).toHaveAttribute(
    "aria-label",
    /Wishlist \(0 items\)/i,
  );

  await clickPdpWishlist(page);

  // Counter should become 1
  await expect(wishlistLink).toHaveAttribute(
    "aria-label",
    /Wishlist \(1 items?\)/i,
  );
  expect(teardown()).toEqual([]);
});

test("Toggle off from PDP → counter decrements", async ({ page }) => {
  await go(page, "/product/heart-locket-necklace");
  const wishlistLink = page
    .locator("header")
    .getByRole("link", { name: /Wishlist \(/i });

  await clickPdpWishlist(page);
  await expect(wishlistLink).toHaveAttribute(
    "aria-label",
    /Wishlist \(1 items?\)/i,
  );

  // After saving the button label switches to "Saved" / Remove from wishlist
  await clickPdpUnsave(page);
  await expect(wishlistLink).toHaveAttribute(
    "aria-label",
    /Wishlist \(0 items\)/i,
  );
});

test("Wishlist persists across page reload", async ({ page }) => {
  await go(page, "/product/heart-locket-necklace");
  await clickPdpWishlist(page);

  await page.reload();
  await go(page, "/account/wishlist");
  // The saved piece should be listed (use .first() to avoid strict-mode
  // conflicts with multiple "View …" links per card)
  await expect(
    page.getByRole("link", { name: /Heart Locket Necklace/i }).first(),
  ).toBeVisible();
});

test("Multi-tab sync via rushayat-wishlist-updated event", async ({
  page,
  context,
}) => {
  const teardown = trackConsoleErrors(page, "wishlist-multitab");
  await go(page, "/product/heart-locket-necklace");
  await clickPdpWishlist(page);

  // Open a second tab that points to the home page
  const page2 = await context.newPage();
  const teardown2 = trackConsoleErrors(page2, "wishlist-multitab-tab2");
  await go(page2, "/");

  const wishlistLink2 = page2
    .locator("header")
    .getByRole("link", { name: /Wishlist \(/i });
  // Header on the second tab must show 1 (storage events fire across tabs)
  await expect(wishlistLink2).toHaveAttribute(
    "aria-label",
    /Wishlist \(1 items?\)/i,
  );
  expect(teardown()).toEqual([]);
  expect(teardown2()).toEqual([]);
  await page2.close();
});

test("Empty-state shown when wishlist is cleared", async ({ page }) => {
  await go(page, "/account/wishlist");
  await expect(
    page.getByRole("heading", { name: /Nothing saved yet/i }),
  ).toBeVisible();
});