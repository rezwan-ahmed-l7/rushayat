import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPaymentProofPath, validatePaymentProof } from "@/lib/storage/payment-proof";

function file(type: string, size: number) {
  return new File([new Uint8Array(size)], "proof", { type });
}

test("payment proof accepts supported image types under 5 MB", () => {
  assert.equal(validatePaymentProof(file("image/jpeg", 100)).ok, true);
  assert.equal(validatePaymentProof(file("image/png", 100)).ok, true);
  assert.equal(validatePaymentProof(file("image/webp", 100)).ok, true);
});

test("payment proof rejects unsupported types and oversized files", () => {
  assert.equal(validatePaymentProof(file("application/pdf", 100)).ok, false);
  assert.equal(validatePaymentProof(file("image/png", 5 * 1024 * 1024 + 1)).ok, false);
});

test("payment proof paths are deterministic and scoped to a payment", () => {
  assert.equal(
    buildPaymentProofPath("payment-1", "proof-1", file("image/png", 10)),
    "payment-1/proof-1.png",
  );
});
