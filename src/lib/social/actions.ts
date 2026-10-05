"use server";

/**
 * Server Actions for the admin Social Settings form.
 *
 * These wrap the data-access layer in `@/lib/services/social-settings`
 * with one extra responsibility: re-validating the *raw* admin
 * input. The service layer trusts that the caller has already
 * validated, but the Server Action is the public-facing boundary
 * so it must defend against a hand-crafted request that submits an
 * arbitrary string (e.g. `javascript:…`) without using the form.
 */

import {
  updateSocialSettings,
  type SocialSettingsUpdateInput,
  type UpdateSocialSettingsResult,
} from "@/lib/services/social-settings";
import {
  validateHttpUrl,
  validateWhatsAppNumber,
} from "@/lib/social/normalize";

/**
 * Raw, untrusted strings as posted by the admin form. The form
 * always sends strings (never `null`); the Server Action converts
 * empty strings to `null` so the service layer can treat them as
 * "clear this channel".
 */
export interface SocialSettingsFormPayload {
  facebookUrl: string;
  instagramUrl: string;
  whatsappPhone: string;
}

export type { UpdateSocialSettingsResult };

function normaliseInput(
  payload: SocialSettingsFormPayload,
):
  | { ok: true; value: SocialSettingsUpdateInput }
  | {
      ok: false;
      fieldErrors: Partial<Record<keyof SocialSettingsFormPayload, string>>;
      message: string;
    } {
  const fieldErrors: Partial<Record<keyof SocialSettingsFormPayload, string>> = {};

  const facebookRaw = (payload.facebookUrl ?? "").trim();
  const instagramRaw = (payload.instagramUrl ?? "").trim();
  const whatsappRaw = (payload.whatsappPhone ?? "").trim();

  let facebookUrl: string | null = null;
  if (facebookRaw.length > 0) {
    const result = validateHttpUrl(facebookRaw);
    if (!result.ok) {
      fieldErrors.facebookUrl = result.reason;
    } else {
      facebookUrl = result.value;
    }
  }

  let instagramUrl: string | null = null;
  if (instagramRaw.length > 0) {
    const result = validateHttpUrl(instagramRaw);
    if (!result.ok) {
      fieldErrors.instagramUrl = result.reason;
    } else {
      instagramUrl = result.value;
    }
  }

  let whatsappPhone: string | null = null;
  if (whatsappRaw.length > 0) {
    const result = validateWhatsAppNumber(whatsappRaw);
    if (!result.ok || !result.normalized) {
      fieldErrors.whatsappPhone = result.reason ?? "Invalid phone number.";
    } else {
      whatsappPhone = result.normalized;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      fieldErrors,
      message: "Please correct the highlighted fields.",
    };
  }

  return {
    ok: true,
    value: { facebookUrl, instagramUrl, whatsappPhone },
  };
}

/**
 * Save the social-settings singleton. This is the Server Action
 * called by the admin form. It re-validates every field with the
 * strict helpers in `@/lib/social/normalize` before delegating to
 * the data-access layer.
 *
 * The function never throws — it returns a result envelope so the
 * client form can render the right error/success state without a
 * try/catch boundary.
 */
export async function saveSocialSettingsAction(
  payload: SocialSettingsFormPayload,
): Promise<UpdateSocialSettingsResult> {
  const normalised = normaliseInput(payload);
  if (!normalised.ok) {
    return {
      ok: false,
      code: "VALIDATION",
      fieldErrors: normalised.fieldErrors,
      message: normalised.message,
    };
  }
  return updateSocialSettings(normalised.value);
}