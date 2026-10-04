import { test, expect } from "@playwright/test";
import { clearStorage, go, trackConsoleErrors } from "./_helpers";

/**
 * Chat end-to-end behaviour.
 *
 * The chat page is mock-state only:
 *   - seeds a conversation on first load
 *   - customer sends → admin typing indicator → admin reply
 *   - quick reply chips pre-fill the draft textarea
 *   - bag context is rendered in the sidebar
 */

test.beforeEach(async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
});

test("Chat loads with seed messages and live connection badge", async ({
  page,
}) => {
  const teardown = trackConsoleErrors(page, "chat-load");
  await go(page, "/chat");
  await expect(page.locator("main h1")).toBeVisible();
  // Live pill must be visible
  await expect(
    page.getByText(/Live · chat open/i).first(),
  ).toBeVisible();
  expect(teardown()).toEqual([]);
});

test("Sending a message adds it to the thread", async ({ page }) => {
  const teardown = trackConsoleErrors(page, "chat-send");
  await go(page, "/chat");

  const textarea = page.locator("#chat-message-input");
  await textarea.fill("Hi Rushayat — is the pearl bracelet in stock?");

  const send = page.getByRole("button", { name: /^Send message$/i });
  await send.scrollIntoViewIfNeeded();
  await send.click({ force: true });

  // Customer message should be visible
  await expect(
    page.getByText("Hi Rushayat — is the pearl bracelet in stock?"),
  ).toBeVisible();
  expect(teardown()).toEqual([]);
});

test("Quick reply chip pre-fills the textarea", async ({ page }) => {
  await go(page, "/chat");
  // Click "Confirm availability" quick reply
  const chip = page
    .getByRole("button", { name: /^Confirm availability$/i })
    .first();
  await chip.scrollIntoViewIfNeeded();
  await chip.click({ force: true });
  const textarea = page.locator("#chat-message-input");
  await expect(textarea).toHaveValue(/confirm availability/i);
});

test("Empty bag — context sidebar shows empty message", async ({ page }) => {
  await go(page, "/chat");
  await expect(
    page.getByText(/Your bag is empty/i).first(),
  ).toBeVisible();
});

test("Bag with items — context sidebar lists cart items", async ({ page }) => {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
  await go(page, "/chat");
  // Sidebar should show the piece name
  await expect(page.getByText(/Heart Locket Necklace/i).first()).toBeVisible();
});