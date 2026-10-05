import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";

const BUCKET = "product-images";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateProductImage(file: File) {
  if (!ALLOWED_TYPES.has(file.type)) return { ok: false as const, message: "Only JPG, PNG, or WebP images are allowed." };
  if (file.size <= 0 || file.size > MAX_BYTES) return { ok: false as const, message: "Product image must be between 1 byte and 5 MB." };
  return { ok: true as const };
}

function extension(type: string) {
  return type === "image/jpeg" ? "jpg" : type === "image/png" ? "png" : "webp";
}

export function buildProductImagePath(productId: string, imageId: string, file: File) {
  return productId + "/" + imageId + "." + extension(file.type);
}

export async function uploadProductImage(input: {
  productId: string; imageId: string; file: File; variationId?: string | null;
  sortOrder?: number; isPrimary?: boolean; altText?: string;
}) {
  await requireAdmin();
  const validation = validateProductImage(input.file);
  if (!validation.ok) return validation;

  const path = buildProductImagePath(input.productId, input.imageId, input.file);
  const supabase = await createClient();
  const upload = await supabase.storage.from(BUCKET).upload(path, input.file, {
    contentType: input.file.type, upsert: false,
  });
  if (upload.error) return { ok: false as const, message: "Product image upload failed." };

  const { data, error } = await supabase.rpc("admin_add_product_image", {
    p_product_id: input.productId, p_variation_id: input.variationId ?? null,
    p_storage_path: path, p_sort_order: input.sortOrder ?? 0,
    p_is_primary: input.isPrimary ?? false, p_alt_text: input.altText?.trim() || "Product image",
  });

  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { ok: false as const, message: "Product image record could not be created." };
  }

  const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { ok: true as const, id: data as string, path, publicUrl: publicUrl.publicUrl };
}

export async function deleteProductImage(imageId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: path, error } = await supabase.rpc("admin_delete_product_image", { p_image_id: imageId });
  if (error) throw new Error(error.message || "Unable to delete product image.");

  const removal = await supabase.storage.from(BUCKET).remove([path as string]);
  return { ok: true as const, storageCleanupPending: Boolean(removal.error) };
}
