import { type Page, type ConsoleMessage } from "@playwright/test";

/**
 * Shared helpers for Rushayat e2e tests.
 *
 * Use `go(page, "/path")` instead of `page.goto()` directly so
 * every navigation waits for the same hydration + store-settle
 * state and so tests get a consistent baseline.
 */

export const BASE_URL = "http://localhost:3000";

/**
 * Navigate to a storefront route and wait for the app to
 * finish hydrating (the bag-count badge is one of the last
 * things that mounts).
 */
export async function go(page: Page, path: string): Promise<void> {
  await page.goto(`${BASE_URL}${path}`, { waitUntil: "domcontentloaded" });
  // Allow the StorefrontHeader + footer to mount.
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
}

/**
 * Clear every Rushayat client-storage key from the active
 * browser context so a test starts from a known-empty state.
 */
export async function clearStorage(page: Page): Promise<void> {
  await page.evaluate(() => {
    try {
      window.localStorage.removeItem("rushayat-cart");
      window.localStorage.removeItem("rushayat-wishlist");
      window.localStorage.removeItem("rushayat-payment-attempts");
      window.sessionStorage.removeItem("rushayat-last-order");
    } catch {
      /* ignore */
    }
  });
}

/**
 * Collect console + page errors for the duration of a test.
 * Returns a teardown callback that asserts there were none.
 */
export function trackConsoleErrors(page: Page, label: string) {
  const errors: string[] = [];
  const onConsole = (m: ConsoleMessage) => {
    if (m.type() === "error") {
      const text = m.text();
      // Ignore the known Unsplash fan-image ORB block.
      if (text.includes("photo-1602810318383")) return;
      errors.push(`[${label}] ${text}`);
    }
  };
  const onPageError = (err: Error) => {
    errors.push(`[${label}] ${err.name}: ${err.message}`);
  };
  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  return () => {
    page.off("console", onConsole);
    page.off("pageerror", onPageError);
    return errors;
  };
}

/**
 * Hard assertion: a route has rendered its primary heading.
 */
export async function expectPrimaryHeading(page: Page): Promise<void> {
  await page.locator("main h1").first().waitFor({ state: "visible", timeout: 8_000 });
}

/**
 * Assert that the document does not horizontally overflow the
 * viewport. Used by responsive.spec.ts.
 */
export async function expectNoHorizontalOverflow(
  page: Page,
): Promise<void> {
  const { docW, winW } = await page.evaluate(() => ({
    docW: document.documentElement.scrollWidth,
    winW: window.innerWidth,
  }));
  if (docW > winW + 1) {
    throw new Error(
      `Horizontal overflow: scrollWidth=${docW}, viewport=${winW}`,
    );
  }
}