import { test, expect } from "@playwright/test";
import { clearStorage, go, trackConsoleErrors } from "./_helpers";

/**
 * Product-availability CTAs.
 *
 * The brief explicitly requires:
 *   "Verify requestable products do not accidentally become
 *    normal cart purchases."
 *
 * The catalog has:
 *   - AVAILABLE    — heart-locket-necklace       (expects Add to bag)
 *   - REQUESTABLE  — satin-hand-fan              (expects Request CTA, never cart)
 *   - UNAVAILABLE  — none in catalog (documented as a gap)
 */

test.beforeEach(async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await page.reload();
});

test("AVAILABLE product shows 'Add to bag' and adds to cart", async ({
  page,
}) => {
  await go(page, "/product/heart-locket-necklace");
  const addBtn = page.getByTestId("pdp-add-to-bag");
  await addBtn.scrollIntoViewIfNeeded();
  await expect(addBtn).toBeVisible();
  await expect(addBtn).toBeEnabled();

  await addBtn.click({ force: true });

  // After click, bag badge in header should be > 0
  const bagLink = page
    .locator("header")
    .getByRole("link", { name: /View your bag \(/i });
  await expect(bagLink).toHaveAttribute(
    "aria-label",
    /View your bag \([1-9]/i,
  );
});

test("REQUESTABLE product shows Request CTA and never adds to cart", async ({
  page,
}) => {
  const teardown = trackConsoleErrors(page, "requestable-cta");
  await go(page, "/product/satin-hand-fan");

  // The Request CTA must be present
  const requestCta = page.getByTestId("pdp-request-cta");
  await requestCta.scrollIntoViewIfNeeded();
  await expect(requestCta).toBeVisible();
  await expect(requestCta).toHaveAttribute("href", "/chat");
  await expect(requestCta).toContainText(/Request this piece/i);

  // The Add-to-bag button MUST NOT exist on a requestable piece
  await expect(page.getByTestId("pdp-add-to-bag")).toHaveCount(0);

  // Wishlist toggle is still allowed (saving is separate from buying)
  // — verify the wishlist save button is present
  await expect(
    page.getByRole("button", { name: /Save to wishlist/i }),
  ).toBeVisible();

  // The bag badge must stay at zero — no accidental purchase
  await go(page, "/");
  const bagLink = page
    .locator("header")
    .getByRole("link", { name: /View your bag \(/i });
  await expect(bagLink).toHaveAttribute(
    "aria-label",
    /View your bag \(0 items\)/i,
  );

  // Visit cart — empty state
  await go(page, "/cart");
  await expect(
    page.getByRole("heading", { name: /Your bag is empty/i }),
  ).toBeVisible();

  expect(teardown()).toEqual([]);
});

test("Clicking Request CTA on REQUESTABLE product routes to /chat", async ({
  page,
}) => {
  await go(page, "/product/satin-hand-fan");
  const cta = page.getByTestId("pdp-request-cta");
  await cta.scrollIntoViewIfNeeded();
  await cta.click({ force: true });
  await expect(page).toHaveURL(/\/chat/);
  await expect(page.locator("main h1")).toBeVisible();
});

test("UNAVAILABLE state is not represented in the current catalog (documented gap)", async ({
  page,
}) => {
  // No product in the catalog has availability === "UNAVAILABLE".
  // This test is a sentinel: if a future product IS marked UNAVAILABLE,
  // verify the disabled-state branch. Until then we just assert the
  // CTA logic is well-defined by checking the product detail page
  // renders without a request CTA for an AVAILABLE piece.
  await go(page, "/product/heart-locket-necklace");
  await expect(page.getByTestId("pdp-add-to-bag")).toBeVisible();
  await expect(page.getByTestId("pdp-request-cta")).toHaveCount(0);
});