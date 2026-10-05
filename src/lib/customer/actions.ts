"use server";

import { getAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type CustomerProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
};

export async function ensureCustomerProfileAction(input?: {
  fullName?: string | null;
  phone?: string | null;
}) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("customer_profiles")
    .select("id,full_name,phone,email,created_at,updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (readError) throw new Error("Unable to load customer profile.");

  if (!existing) {
    const { data, error } = await supabase
      .from("customer_profiles")
      .insert({
        id: user.id,
        full_name: input?.fullName?.trim() || user.user_metadata?.full_name || user.user_metadata?.name || null,
        phone: input?.phone?.trim() || null,
        email: user.email ?? null,
      })
      .select("id,full_name,phone,email,created_at,updated_at")
      .single();
    if (error) throw new Error("Unable to create customer profile.");
    return { ok: true as const, profile: data as CustomerProfile };
  }

  const updates: Record<string, string> = {};
  if (!existing.email && user.email) updates.email = user.email;
  if (!existing.full_name && input?.fullName?.trim()) updates.full_name = input.fullName.trim();

  if (Object.keys(updates).length === 0) {
    return { ok: true as const, profile: existing as CustomerProfile };
  }

  const { data, error } = await supabase
    .from("customer_profiles")
    .update(updates)
    .eq("id", user.id)
    .select("id,full_name,phone,email,created_at,updated_at")
    .single();

  if (error) throw new Error("Unable to update customer profile.");
  return { ok: true as const, profile: data as CustomerProfile };
}

export async function getCustomerProfileAction() {
  return ensureCustomerProfileAction();
}

export async function updateCustomerProfileAction(input: { fullName?: string; phone?: string }) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customer_profiles")
    .update({
      full_name: input.fullName?.trim() || null,
      phone: input.phone?.trim() || null,
    })
    .eq("id", user.id)
    .select("id,full_name,phone,email,created_at,updated_at")
    .single();

  if (error) throw new Error("Unable to update customer profile.");
  return { ok: true as const, profile: data as CustomerProfile };
}
