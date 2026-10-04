/**
 * Rushayat — social-link configuration.
 *
 * Today every destination is `null` because no verified Rushayat
 * Facebook page, Instagram handle, or WhatsApp number has been
 * provided yet. When the verified values are confirmed they will
 * be set here (and later, when the admin/settings backend lands,
 * read from there). The customer-facing social icons already render
 * structurally so the layout is in place — they simply disable the
 * anchor / change affordance when the destination is null.
 *
 * Do NOT hardcode guessed or unverified social identities anywhere
 * else in the codebase. All customer-facing social destinations must
 * come through this module.
 */

export interface SocialLinks {
  facebook: string | null;
  instagram: string | null;
  whatsapp: string | null;
}

/**
 * Returns the current social-link destinations. Until the verified
 * Rushayat social identities are provided, every value is `null`,
 * which the UI treats as "deferred — destination not yet configured".
 */
export function getSocialLinks(): SocialLinks {
  return {
    facebook: null,
    instagram: null,
    whatsapp: null,
  };
}