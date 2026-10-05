import { createClient } from "@/lib/supabase/server";

const BUCKET = "payment-proofs";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validatePaymentProof(file: File) {
  if (!ALLOWED_TYPES.has(file.type)) {
    return { ok: false as const, message: "Only JPG, PNG, or WebP images are allowed." };
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return { ok: false as const, message: "Payment proof must be between 1 byte and 5 MB." };
  }
  return { ok: true as const };
}

export function buildPaymentProofPath(paymentId: string, proofId: string, file: File) {
  const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
  return `${paymentId}/${proofId}.${extension}`;
}

export async function uploadPaymentProof(
  paymentId: string,
  proofId: string,
  file: File,
) {
  const validation = validatePaymentProof(file);
  if (!validation.ok) return validation;

  const path = buildPaymentProofPath(paymentId, proofId, file);
  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { ok: false as const, message: "Payment proof upload failed." };
  }

  return { ok: true as const, path: data.path };
}

export async function createPaymentProofSignedUrl(path: string, expiresInSeconds = 300) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, expiresInSeconds);

  if (error || !data.signedUrl) return null;
  return data.signedUrl;
}
