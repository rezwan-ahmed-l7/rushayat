import { test, expect } from "@playwright/test";
import {
  clearStorage,
  go,
  expectNoHorizontalOverflow,
  trackConsoleErrors,
} from "./_helpers";

/**
 * Responsive regression — runs across the three viewports
 * configured in playwright.config.ts:
 *
 *   desktop   — 1440 × 900
 *   mobile-390 — Pixel 7 (390 wide)
 *   mobile-320 — 320 wide, isMobile, hasTouch
 *
 * Each route must render without horizontal overflow. The
 * 320 viewport additionally must show the mobile drawer
 * collapsed by default and toggle it on tap.
 */

const ROUTES_NO_CART = [
  "/",
  "/shop",
  "/product/heart-locket-necklace",
  "/account",
  "/account/wishlist",
] as const;

const ROUTES_WITH_CART = ["/cart", "/checkout"] as const;

test.describe.configure({ mode: "parallel" });

test("route / fits", async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("route /shop fits", async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/shop");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("route /product/heart-locket-necklace fits", async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/product/heart-locket-necklace");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("route /account fits", async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/account");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("route /account/wishlist fits", async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await go(page, "/account/wishlist");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("route /cart fits with cart seeded", async ({ page }) => {
  await go(page, "/");
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/cart");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("route /checkout fits with cart seeded", async ({ page }) => {
  await go(page, "/");
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/checkout");
  await expect(page.locator("main h1").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test.describe("mobile-320 menu drawer", () => {
  test("drawer is collapsed by default; toggling it expands and collapses", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "mobile-320",
      "Drawer toggle only runs on the 320 viewport",
    );
    const teardown = trackConsoleErrors(page, "responsive-320-menu");
    await go(page, "/");
    await clearStorage(page);

    const toggle = page.getByRole("button", { name: /Open menu|Close menu/i });
    await expect(toggle).toBeVisible();

    // Closed initially
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#storefront-mobile-nav")).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    // Open it
    await toggle.scrollIntoViewIfNeeded();
    await toggle.click({ force: true });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#storefront-mobile-nav")).toHaveAttribute(
      "aria-hidden",
      "false",
    );

    // Close it. Once the drawer is open its z-indexed overlay covers
    // the header so a real pointer click on the toggle would hit the
    // overlay. Tap the same toggle again — its aria-label has flipped
    // to "Close menu" — using `.dispatchEvent("click")` so the React
    // onClick handler still fires regardless of pointer interception.
    await page
      .getByRole("button", { name: /Close menu/i })
      .dispatchEvent("click");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#storefront-mobile-nav")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(teardown()).toEqual([]);
  });
});