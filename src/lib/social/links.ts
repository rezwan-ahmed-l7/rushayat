/**
 * Rushayat — social-link configuration.
 *
 * The customer-facing social icons (Facebook, Instagram, WhatsApp)
 * all read from this module so there is exactly one source of
 * truth for the storefront. Today that source is the
 * `public.social_settings` Supabase singleton (see migration
 * `0005_social_settings.sql`).
 *
 * Server-side only:
 *
 * `getSocialLinks` MUST be called from a Server Component, Server
 * Action, or route handler. The root layout fetches the values
 * once per request and hands them to the client tree via the
 * `<SocialLinksProvider>` context, so the raw admin input never
 * reaches the browser through a second channel.
 *
 * Failure model:
 *
 * `getSocialLinks` always returns a complete shape (`{ facebook,
 * instagram, whatsapp }`) — every value is either the validated
 * destination string or `null`. The storefront treats `null` as
 * "destination not yet configured" and renders a muted, non-
 * clickable affordance with an explanatory title (the existing
 * `footer-social-circle--deferred` style).
 *
 * Hardcoded social identities are NOT permitted anywhere else in
 * the codebase; this is the only module allowed to know what the
 * destinations are.
 */

import { createClient } from "@/lib/supabase/server";
import {
  buildWhatsAppLink,
  sanitizeStoredUrl,
  validateHttpUrl,
} from "./normalize";

export interface SocialLinks {
  facebook: string | null;
  instagram: string | null;
  whatsapp: string | null;
}

interface SocialSettingsRow {
  facebook_url: string | null;
  instagram_url: string | null;
  whatsapp_phone: string | null;
}

const EMPTY: SocialLinks = {
  facebook: null,
  instagram: null,
  whatsapp: null,
};

/**
 * Read the configured social destinations from
 * `public.social_settings` and normalise them into the shape the
 * storefront expects.
 *
 * Returns `{ facebook: null, instagram: null, whatsapp: null }`
 * when:
 *
 *   - the table is empty (the seed row has not been created yet);
 *   - Supabase credentials are not present (no live backend yet);
 *   - the stored value fails the strict http/https or Bangladesh
 *     WhatsApp checks (defensive — the admin form also blocks
 *     these, but the database is the final authority).
 *
 * The function never throws. Errors are swallowed and logged via
 * `console.warn` so they show up in the server logs without
 * breaking the page render.
 */
export async function getSocialLinks(): Promise<SocialLinks> {
  // No live Supabase credentials yet → render the deferred state
  // rather than fabricating a destination. This is the only place
  // where the storefront falls back to `null`.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return EMPTY;
  }

  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[social] failed to create supabase client", error);
    }
    return EMPTY;
  }

  let row: SocialSettingsRow | null = null;
  try {
    const { data, error } = await supabase
      .from("social_settings")
      .select("facebook_url, instagram_url, whatsapp_phone")
      .eq("id", 1)
      .maybeSingle();
    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[social] social_settings read failed", error.message);
      }
      return EMPTY;
    }
    row = (data ?? null) as SocialSettingsRow | null;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[social] social_settings read threw", error);
    }
    return EMPTY;
  }

  if (!row) return EMPTY;

  // Treat stored values as untrusted: re-validate them with the
  // same helpers the admin form uses so a future database write
  // cannot inject a dangerous scheme.
  const facebookRaw = sanitizeStoredUrl(row.facebook_url);
  const instagramRaw = sanitizeStoredUrl(row.instagram_url);
  const whatsappRaw =
    typeof row.whatsapp_phone === "string" ? row.whatsapp_phone : null;

  const facebook =
    facebookRaw && validateHttpUrl(facebookRaw).ok ? facebookRaw : null;
  const instagram =
    instagramRaw && validateHttpUrl(instagramRaw).ok ? instagramRaw : null;
  const whatsapp = whatsappRaw ? buildWhatsAppLink(whatsappRaw) : null;

  return { facebook, instagram, whatsapp };
}