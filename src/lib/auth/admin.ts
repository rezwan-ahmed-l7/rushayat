import { createClient } from "@/lib/supabase/server";

export type AdminAccessResult =
  | { ok: true; userId: string }
  | { ok: false; reason: "NOT_AUTHENTICATED" | "NOT_ADMIN" | "DATABASE" };

export async function requireAdmin(): Promise<AdminAccessResult> {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) return { ok: false, reason: "NOT_AUTHENTICATED" };

  const { data, error } = await supabase.rpc("is_admin", { p_user_id: user.id });
  if (error) return { ok: false, reason: "DATABASE" };
  if (data !== true) return { ok: false, reason: "NOT_ADMIN" };

  return { ok: true, userId: user.id };
}

export async function requireOwner(): Promise<AdminAccessResult> {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) return { ok: false, reason: "NOT_AUTHENTICATED" };

  const { data, error } = await supabase.rpc("is_owner", { p_user_id: user.id });
  if (error) return { ok: false, reason: "DATABASE" };
  if (data !== true) return { ok: false, reason: "NOT_ADMIN" };

  return { ok: true, userId: user.id };
}
