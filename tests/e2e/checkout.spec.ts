import { test, expect } from "@playwright/test";
import { clearStorage, go, trackConsoleErrors } from "./_helpers";

/**
 * Checkout end-to-end behaviour.
 *
 * The checkout page renders an empty-state when the cart is
 * empty. With a cart line, it walks the customer through:
 *   address (saved or manual) → payment arrangement →
 *   no-return acknowledgement → confirmation → /order-success
 *
 * Validation runs on confirm-click and the form-level errors
 * appear inline.
 */

async function seedCartWithOne(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "rushayat-cart",
      JSON.stringify([{ slug: "heart-locket-necklace", quantity: 1 }]),
    );
  });
}

test.beforeEach(async ({ page }) => {
  await go(page, "/");
  await clearStorage(page);
  await seedCartWithOne(page);
});

test("Empty checkout → empty-state CTA when cart is cleared", async ({
  page,
}) => {
  await clearStorage(page);
  await page.reload();
  await go(page, "/checkout");
  await expect(
    page.getByRole("heading", { name: /Nothing to check out/i }),
  ).toBeVisible();
});

test("Confirm with no payment / no ack → form errors appear", async ({
  page,
}) => {
  await go(page, "/checkout");
  const confirm = page.getByRole("button", { name: /Confirm order/i });
  await confirm.scrollIntoViewIfNeeded();
  await confirm.click({ force: true });
  await expect(
    page.getByText(/Please choose a payment arrangement\./i).first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Please acknowledge the no-return policy\./i).first(),
  ).toBeVisible();
});

test("Valid flow: saved address + FULL_BKASH + ack → /order-success", async ({
  page,
}) => {
  const teardown = trackConsoleErrors(page, "checkout-valid");
  await go(page, "/checkout");

  // The radio and checkbox inputs are visually hidden behind their
  // styled <label> wrappers; click the label text directly to toggle
  // them. For radio: `getByText` is scoped to the .ed-checkout-payment
  // label by matching the full "Full bKash" header text + a `Pay the
  // full amount by bKash now.` line that's only in the label.
  const paymentLabel = page
    .locator(".ed-checkout-payment", { hasText: "Full bKash" })
    .first();
  await paymentLabel.scrollIntoViewIfNeeded();
  await paymentLabel.click({ force: true });

  // Tick the no-return acknowledgement by clicking its visible label.
  const ackLabel = page
    .locator(".ed-checkout-ack", { hasText: /I understand/i })
    .first();
  await ackLabel.scrollIntoViewIfNeeded();
  await ackLabel.click({ force: true });

  const confirm = page.getByRole("button", { name: /Confirm order/i });
  await confirm.scrollIntoViewIfNeeded();
  await confirm.click({ force: true });

  await expect(page).toHaveURL(/\/order-success/);
  await expect(
    page.getByRole("heading", { name: /Thank you/i }),
  ).toBeVisible();
  expect(teardown()).toEqual([]);
});

test("Order-success page shows order number from sessionStorage", async ({
  page,
}) => {
  await go(page, "/checkout");

  const paymentLabel = page
    .locator(".ed-checkout-payment", { hasText: "Full bKash" })
    .first();
  await paymentLabel.scrollIntoViewIfNeeded();
  await paymentLabel.click({ force: true });
  const ackLabel = page
    .locator(".ed-checkout-ack", { hasText: /I understand/i })
    .first();
  await ackLabel.scrollIntoViewIfNeeded();
  await ackLabel.click({ force: true });
  const confirm = page.getByRole("button", { name: /Confirm order/i });
  await confirm.scrollIntoViewIfNeeded();
  await confirm.click({ force: true });

  await expect(page).toHaveURL(/\/order-success/);
  // Order number is in a span with class ed-success-hero-num
  await expect(page.locator(".ed-success-hero-num").first()).toBeVisible();
  // Should look like RSH-XXXX
  const txt = await page.locator(".ed-success-hero-num").first().textContent();
  expect(txt ?? "").toMatch(/RSH-\d+/);
});

test("Payment proof validation on /order-success: empty submit shows errors", async ({
  page,
}) => {
  // Seed a previous order so the success page renders the proof form
  await go(page, "/checkout");
  const paymentLabel = page
    .locator(".ed-checkout-payment", { hasText: "Full bKash" })
    .first();
  await paymentLabel.scrollIntoViewIfNeeded();
  await paymentLabel.click({ force: true });
  const ackLabel = page
    .locator(".ed-checkout-ack", { hasText: /I understand/i })
    .first();
  await ackLabel.scrollIntoViewIfNeeded();
  await ackLabel.click({ force: true });
  const confirm = page.getByRole("button", { name: /Confirm order/i });
  await confirm.scrollIntoViewIfNeeded();
  await confirm.click({ force: true });
  await expect(page).toHaveURL(/\/order-success/);

  // Submit empty payment proof form
  const submitProof = page.getByRole("button", {
    name: /Submit for verification/i,
  });
  await submitProof.scrollIntoViewIfNeeded();
  await submitProof.click({ force: true });

  await expect(
    page.getByText(/Sender bKash number is required\./i).first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Transaction ID is required\./i).first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Enter the amount you sent\./i).first(),
  ).toBeVisible();
  await expect(
    page.getByText(/payment proof screenshot is required\./i).first(),
  ).toBeVisible();
});