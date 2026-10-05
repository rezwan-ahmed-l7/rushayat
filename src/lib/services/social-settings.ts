/**
 * Server-side social-settings data access.
 *
 * The actual authorization (RLS) lives in the database — this
 * module simply uses the server-side Supabase client. The RLS
 * policies on `public.social_settings` (see migration
 * `0005_social_settings.sql`) are the security boundary:
 *
 *   - anyone (anon, authenticated) can SELECT,
 *   - only `is_admin()` can UPDATE / INSERT,
 *   - only `is_owner()` can DELETE.
 *
 * Callers MUST still validate inputs in TypeScript before they get
 * here (database validation catches only well-formed bad values,
 * not an admin pasting in `javascript:...`). Validation lives in
 * `src/lib/social/normalize.ts` and the Server Action layer.
 */

import { createClient } from "@/lib/supabase/server";
import {
  buildWhatsAppLink,
  sanitizeStoredUrl,
  validateHttpUrl,
} from "@/lib/social/normalize";

export interface SocialSettingsRecord {
  facebookUrl: string | null;
  instagramUrl: string | null;
  whatsappPhone: string | null;
  updatedAt: string;
}

export interface SocialSettingsUpdateInput {
  /** Trimmed/validated full URL or `null` to clear the channel. */
  facebookUrl: string | null;
  /** Trimmed/validated full URL or `null` to clear the channel. */
  instagramUrl: string | null;
  /** Normalised Bangladesh phone number (digits only) or `null`. */
  whatsappPhone: string | null;
}

/**
 * Read the current social-settings row. Returns a complete shape
 * with `null` values when the singleton is missing (the migration
 * seeds it but the call is defensive against future changes).
 *
 * Always returns a populated `SocialSettingsRecord`; never throws.
 */
export async function getSocialSettings(): Promise<SocialSettingsRecord> {
  const fallback: SocialSettingsRecord = {
    facebookUrl: null,
    instagramUrl: null,
    whatsappPhone: null,
    updatedAt: new Date(0).toISOString(),
  };
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return fallback;

  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[social-settings] failed to create supabase client", error);
    }
    return fallback;
  }

  try {
    const { data, error } = await supabase
      .from("social_settings")
      .select("facebook_url, instagram_url, whatsapp_phone, updated_at")
      .eq("id", 1)
      .maybeSingle();
    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          "[social-settings] read failed",
          error.message,
        );
      }
      return fallback;
    }
    if (!data) return fallback;
    const phoneRaw =
      typeof (data as { whatsapp_phone?: unknown }).whatsapp_phone === "string"
        ? ((data as { whatsapp_phone: string }).whatsapp_phone as string)
        : null;
    return {
      facebookUrl: sanitizeStoredUrl(
        (data as { facebook_url?: unknown }).facebook_url,
      ),
      instagramUrl: sanitizeStoredUrl(
        (data as { instagram_url?: unknown }).instagram_url,
      ),
      // Store the raw admin-typed value as the canonical form.
      // The display layer normalises it on the fly when building
      // the `wa.me` link — that way the admin sees what they typed.
      whatsappPhone: phoneRaw,
      updatedAt:
        typeof (data as { updated_at?: unknown }).updated_at === "string"
          ? ((data as { updated_at: string }).updated_at as string)
          : fallback.updatedAt,
    };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[social-settings] read threw", error);
    }
    return fallback;
  }
}

export interface UpdateSocialSettingsError {
  ok: false;
  code: "UNAUTHORIZED" | "DATABASE" | "VALIDATION";
  message: string;
  /**
   * Per-field validation errors keyed by field name. Only present
   * when `code === "VALIDATION"`. Keys: `facebookUrl`,
   * `instagramUrl`, `whatsappPhone`.
   */
  fieldErrors?: Partial<Record<keyof SocialSettingsUpdateInput, string>>;
}

export interface UpdateSocialSettingsSuccess {
  ok: true;
  record: SocialSettingsRecord;
}

export type UpdateSocialSettingsResult =
  | UpdateSocialSettingsSuccess
  | UpdateSocialSettingsError;

/**
 * Update the singleton social-settings row.
 *
 * Inputs MUST already be validated by the caller (use
 * `validateHttpUrl` / `validateWhatsAppNumber` from
 * `@/lib/social/normalize`). This function trusts the input shape
 * but re-checks authorization via the existing RLS policies.
 *
 * - `null` clears the channel (storing NULL in the database).
 * - Non-empty strings are written verbatim after being trimmed.
 *
 * Returns the refreshed record on success. On failure returns an
 * error envelope with a machine-readable code so the form can
 * surface the right message.
 */
export async function updateSocialSettings(
  input: SocialSettingsUpdateInput,
): Promise<UpdateSocialSettingsResult> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return {
      ok: false,
      code: "DATABASE",
      message:
        "Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL to enable admin settings.",
    };
  }

  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch (error) {
    return {
      ok: false,
      code: "DATABASE",
      message:
        error instanceof Error
          ? error.message
          : "Failed to connect to Supabase.",
    };
  }

  // Compute the canonical WhatsApp URL to confirm the input would
  // produce a real wa.me destination even if the database doesn't store
  // it. The database stores the typed phone so the admin sees their
  // input; the storefront derives the wa.me URL from it.
  const whatsappDigits = input.whatsappPhone;
  if (whatsappDigits !== null && !buildWhatsAppLink(whatsappDigits)) {
    return {
      ok: false,
      code: "VALIDATION",
      fieldErrors: { whatsappPhone: "Invalid WhatsApp phone number." },
      message: "One or more fields failed validation.",
    };
  }
  // Re-check URLs because the helper accepts a string-or-null.
  if (input.facebookUrl !== null) {
    const result = validateHttpUrl(input.facebookUrl);
    if (!result.ok) {
      return {
        ok: false,
        code: "VALIDATION",
        fieldErrors: { facebookUrl: result.reason },
        message: "One or more fields failed validation.",
      };
    }
  }
  if (input.instagramUrl !== null) {
    const result = validateHttpUrl(input.instagramUrl);
    if (!result.ok) {
      return {
        ok: false,
        code: "VALIDATION",
        fieldErrors: { instagramUrl: result.reason },
        message: "One or more fields failed validation.",
      };
    }
  }

  try {
    const { data, error } = await supabase
      .from("social_settings")
      .update({
        facebook_url: input.facebookUrl,
        instagram_url: input.instagramUrl,
        whatsapp_phone: input.whatsappPhone,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1)
      .select("facebook_url, instagram_url, whatsapp_phone, updated_at")
      .maybeSingle();

    if (error) {
      // RLS violations bubble up as 42501 ("new row violates
      // row-level security policy") — surface a friendly auth
      // error so the form can redirect the user to sign in.
      const isAuth =
        /row-level security|permission denied|not authorized/i.test(
          error.message,
        );
      return {
        ok: false,
        code: isAuth ? "UNAUTHORIZED" : "DATABASE",
        message: isAuth
          ? "You are not authorized to update social settings."
          : error.message,
      };
    }
    if (!data) {
      return {
        ok: false,
        code: "DATABASE",
        message: "Social settings row could not be updated.",
      };
    }
    const phoneRaw =
      typeof (data as { whatsapp_phone?: unknown }).whatsapp_phone === "string"
        ? ((data as { whatsapp_phone: string }).whatsapp_phone as string)
        : null;
    return {
      ok: true,
      record: {
        facebookUrl: sanitizeStoredUrl(
          (data as { facebook_url?: unknown }).facebook_url,
        ),
        instagramUrl: sanitizeStoredUrl(
          (data as { instagram_url?: unknown }).instagram_url,
        ),
        whatsappPhone: phoneRaw,
        updatedAt:
          typeof (data as { updated_at?: unknown }).updated_at === "string"
            ? ((data as { updated_at: string }).updated_at as string)
            : new Date().toISOString(),
      },
    };
  } catch (error) {
    return {
      ok: false,
      code: "DATABASE",
      message:
        error instanceof Error
          ? error.message
          : "Unexpected error while saving social settings.",
    };
  }
}

/**
 * Convenience: is the current authenticated user an authorized
 * Rushayat admin? Uses the `public.is_admin()` Postgres
 * security-definer function. Returns `false` when:
 *   - Supabase is not configured;
 *   - no session is present;
 *   - the auth row is not present in `public.admin_users`.
 */
export async function isCurrentUserAdmin(): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return false;
  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch {
    return false;
  }
  try {
    const { data, error } = await supabase.rpc("is_admin");
    if (error) return false;
    return data === true;
  } catch {
    return false;
  }
}