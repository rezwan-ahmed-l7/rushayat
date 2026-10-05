import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { requireAdmin } from "@/lib/auth/admin";
import {
  buildPaymentProofPath,
  uploadPaymentProof,
  validatePaymentProof,
} from "@/lib/storage/payment-proof";
import type { BkashPaymentSubmission } from "./types";

export async function submitBkashPayment(input: BkashPaymentSubmission) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");

  const transactionId = input.transactionId.trim();
  const senderBkashNumber = input.senderBkashNumber.trim();

  if (!input.paymentId || !transactionId || !senderBkashNumber) {
    throw new Error("Payment details are incomplete.");
  }

  const validation = validatePaymentProof(input.proof);
  if (!validation.ok) throw new Error(validation.message);

  const proofId = randomUUID();
  const path = buildPaymentProofPath(input.paymentId, proofId, input.proof);
  const upload = await uploadPaymentProof(input.paymentId, proofId, input.proof);
  if (!upload.ok) throw new Error(upload.message);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_bkash_payment", {
    p_payment_id: input.paymentId,
    p_paid_amount: input.paidAmount,
    p_transaction_id: transactionId,
    p_sender_bkash_number: senderBkashNumber,
    p_proof_id: proofId,
    p_storage_path: path,
    p_file_name: input.proof.name,
    p_mime_type: input.proof.type,
    p_file_size: input.proof.size,
  });

  if (error) throw new Error(error.message || "Unable to submit bKash payment.");
  return data;
}

export async function verifyBkashPayment(paymentId: string) {
  await requireAdmin();
  if (!paymentId) throw new Error("Payment ID is required.");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_bkash_payment", {
    p_payment_id: paymentId,
  });

  if (error) throw new Error(error.message || "Unable to verify payment.");
  return data;
}

export async function rejectBkashPayment(paymentId: string, reason: string) {
  await requireAdmin();
  const trimmedReason = reason.trim();
  if (!paymentId || trimmedReason.length < 3) {
    throw new Error("Payment ID and rejection reason are required.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("reject_bkash_payment", {
    p_payment_id: paymentId,
    p_reason: trimmedReason,
  });

  if (error) throw new Error(error.message || "Unable to reject payment.");
  return data;
}

export async function listOrderPayments(orderId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  if (!orderId) throw new Error("Order ID is required.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("id,order_id,payment_method,payment_purpose,payment_status,expected_amount,paid_amount,transaction_id,sender_bkash_number,rejection_reason,attempt_number,created_at,updated_at")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message || "Unable to load payment records.");
  return data ?? [];
}
