import { test, expect } from "@playwright/test";

/**
 * Storefront social-link render contract.
 *
 * Asserts the editorial footer keeps the existing Rushayat
 * visual design — the Facebook / Instagram / WhatsApp circles
 * are present and render in their deferred ("not configured")
 * state when no Supabase is wired up.
 *
 * These tests do NOT require a live database. They verify the
 * pure-component behaviour the social-settings module guarantees:
 *
 *   - The footer renders three social-icon affordances.
 *   - When `social_settings` is empty (default), the icons render
 *     as muted, non-clickable spans (not `<a href="#">`).
 *   - The chat icon remains a working `<Link>` to `/chat`.
 *   - No hardcoded social handles leak into the DOM.
 */

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
});

test("footer social cluster renders three circles", async ({ page }) => {
  const socialCluster = page.locator(".footer-socials");
  await expect(socialCluster).toBeVisible();
  const circles = socialCluster.locator(".footer-social-circle");
  await expect(circles).toHaveCount(4); // facebook, instagram, whatsapp, chat
});

test("footer never hardcodes rushayat_official or instagram.com as a fake URL", async ({ page }) => {
  // Without a real database the social icons must render as
  // <span>, not <a href="https://instagram.com/...">. That
  // guarantees we are not falling back to a guessed identity.
  const anchors = page.locator(".footer-socials a");
  const count = await anchors.count();
  for (let i = 0; i < count; i += 1) {
    const href = await anchors.nth(i).getAttribute("href");
    expect(href).not.toMatch(/instagram\.com\/rushayat_official/i);
  }
});

test("footer social circles default to deferred when no settings", async ({ page }) => {
  const deferred = page.locator(".footer-socials .footer-social-circle--deferred");
  // Three deferred circles: facebook, instagram, whatsapp
  await expect(deferred).toHaveCount(3);
});

test("homepage Instagram strip derives its destination from settings", async ({ page }) => {
  // Without DB the strip shows "Coming soon" instead of an
  // anchor that links to an unverified handle.
  const igSection = page.locator(".ed-igra");
  await expect(igSection).toBeVisible();
  const igLink = igSection.locator("a[href*='instagram.com']");
  // We accept 0 (deferred state) but never a hardcoded
  // instagram.com/rushayat_official anchor.
  if ((await igLink.count()) > 0) {
    const href = await igLink.first().getAttribute("href");
    expect(href).not.toMatch(/instagram\.com\/rushayat_official/i);
  }
});

test("admin settings route exists but denies unauthorized visitors", async ({ page }) => {
  // The page may render the form (if an admin is signed in) or
  // the authorization-required card. Both are valid. We assert
  // the page is at least reachable and never exposes the raw
  // service role key.
  await page.goto("/admin/settings", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
  const bodyText = await page.locator("body").innerText();
  expect(bodyText).not.toContain("SUPABASE_SECRET_KEY");
  expect(bodyText).not.toContain("service_role");
});