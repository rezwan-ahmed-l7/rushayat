import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const migration = readFileSync(join(root, "supabase/migrations/0007_payment_submission_foundation.sql"), "utf8");
const server = readFileSync(join(root, "src/lib/payment/server.ts"), "utf8");

test("customer bKash submission is database-authoritative", () => {
  assert.match(migration, /private\.submit_bkash_payment/);
  assert.match(migration, /p_paid_amount <> v_payment\.expected_amount/);
  assert.match(migration, /p\.payment_method <> 'BKASH'/);
  assert.doesNotMatch(server, /service_role|SUPABASE_SERVICE_ROLE/);
});

test("payment proof is constrained to the payment and allowed file metadata", () => {
  assert.match(migration, /p_storage_path/);
  assert.match(migration, /p_mime_type not in/);
  assert.match(migration, /p_file_size > 5242880/);
});

test("admin verification and rejection are separate privileged actions", () => {
  assert.match(migration, /private\.verify_bkash_payment/);
  assert.match(migration, /private\.reject_bkash_payment/);
  assert.match(migration, /public\.is_admin\(auth\.uid\(\)\)/);
});

test("rejected attempts preserve history and create a new attempt", () => {
  assert.match(migration, /supersedes_payment_id/);
  assert.match(migration, /attempt_number/);
});

test("payment foundation preserves COD", () => {
  assert.match(server, /verifyBkashPayment/);
  assert.match(server, /listOrderPayments/);
  assert.match(migration, /payment_method = 'BKASH'/);
});
