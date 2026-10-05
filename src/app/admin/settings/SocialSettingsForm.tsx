"use client";

import { useState, useTransition } from "react";
import Icon from "@/components/shared/Icon";
import type { SocialSettingsRecord } from "@/lib/services/social-settings";
import type { UpdateSocialSettingsResult } from "@/lib/social/actions";
import { saveSocialSettingsAction } from "@/lib/social/actions";
import {
  buildWhatsAppLink,
  validateHttpUrl,
  validateWhatsAppNumber,
} from "@/lib/social/normalize";

/**
 * Admin Settings — Social destinations.
 *
 * Client Component. Receives the initial values server-rendered
 * from `getSocialSettings()` and posts updates through the
 * `saveSocialSettingsAction` Server Action. The Server Action is
 * the single boundary that re-validates admin input.
 *
 * UI states required by the spec:
 *   - idle / dirty (unsaved changes)
 *   - saving (loading, controls disabled)
 *   - success (saved at <timestamp>)
 *   - validation error (per-field message + form-level error)
 *   - server/database error
 *
 * The form never lets a caller submit an `href="#"` for any social
 * icon — the storefront derives its links from the saved values,
 * not from this form, so the only responsibility of this form is
 * to capture clean admin input.
 */
export default function SocialSettingsForm({
  initial,
}: {
  initial: SocialSettingsRecord;
}) {
  const [facebookUrl, setFacebookUrl] = useState(initial.facebookUrl ?? "");
  const [instagramUrl, setInstagramUrl] = useState(initial.instagramUrl ?? "");
  const [whatsappPhone, setWhatsappPhone] = useState(initial.whatsappPhone ?? "");
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const [savedAt, setSavedAt] = useState<string | null>(
    initial.updatedAt && initial.updatedAt !== new Date(0).toISOString()
      ? initial.updatedAt
      : null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"facebookUrl" | "instagramUrl" | "whatsappPhone", string>>
  >({});
  const [isPending, startTransition] = useTransition();

  const dirty =
    facebookUrl !== (initial.facebookUrl ?? "") ||
    instagramUrl !== (initial.instagramUrl ?? "") ||
    whatsappPhone !== (initial.whatsappPhone ?? "");

  function validateLocally() {
    const errors: Partial<typeof fieldErrors> = {};
    if (facebookUrl.trim().length > 0) {
      const r = validateHttpUrl(facebookUrl);
      if (!r.ok) errors.facebookUrl = r.reason;
    }
    if (instagramUrl.trim().length > 0) {
      const r = validateHttpUrl(instagramUrl);
      if (!r.ok) errors.instagramUrl = r.reason;
    }
    if (whatsappPhone.trim().length > 0) {
      const r = validateWhatsAppNumber(whatsappPhone);
      if (!r.ok || !r.normalized) {
        errors.whatsappPhone = r.reason ?? "Invalid phone number.";
      }
    }
    return errors;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const errors = validateLocally();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please correct the highlighted fields.");
      return;
    }

    startTransition(async () => {
      const result: UpdateSocialSettingsResult = await saveSocialSettingsAction({
        facebookUrl,
        instagramUrl,
        whatsappPhone,
      });
      if (result.ok) {
        setStatus("success");
        setSavedAt(result.record.updatedAt);
        // Re-sync local state with the canonical record so the form
        // becomes "clean" again.
        setFacebookUrl(result.record.facebookUrl ?? "");
        setInstagramUrl(result.record.instagramUrl ?? "");
        setWhatsappPhone(result.record.whatsappPhone ?? "");
        setFieldErrors({});
        setFormError(null);
      } else {
        setFormError(result.message);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      }
    });
  }

  const whatsappPreview =
    whatsappPhone.trim().length > 0 ? buildWhatsAppLink(whatsappPhone) : null;
  const facebookValidated =
    facebookUrl.trim().length > 0 ? validateHttpUrl(facebookUrl) : null;
  const instagramValidated =
    instagramUrl.trim().length > 0 ? validateHttpUrl(instagramUrl) : null;
  const facebookPreview =
    facebookValidated && facebookValidated.ok ? facebookValidated.value : null;
  const instagramPreview =
    instagramValidated && instagramValidated.ok ? instagramValidated.value : null;

  return (
    <form className="admin-settings-form" onSubmit={handleSubmit} noValidate>
      {/* Facebook */}
      <label className="admin-field">
        <span className="admin-field-label">Facebook URL</span>
        <input
          type="url"
          name="facebookUrl"
          className="admin-field-input"
          placeholder="https://www.facebook.com/your-page"
          autoComplete="off"
          spellCheck={false}
          value={facebookUrl}
          onChange={(e) => {
            setFacebookUrl(e.target.value);
            setStatus("idle");
          }}
          disabled={isPending}
          aria-invalid={Boolean(fieldErrors.facebookUrl)}
          aria-describedby={fieldErrors.facebookUrl ? "facebookUrl-error" : undefined}
        />
        {fieldErrors.facebookUrl ? (
          <span className="admin-field-error" id="facebookUrl-error" role="alert">
            {fieldErrors.facebookUrl}
          </span>
        ) : (
          <span className="admin-field-hint">
            Use the full https://www.facebook.com/… URL.
          </span>
        )}
      </label>

      {/* Instagram */}
      <label className="admin-field">
        <span className="admin-field-label">Instagram URL</span>
        <input
          type="url"
          name="instagramUrl"
          className="admin-field-input"
          placeholder="https://www.instagram.com/your-handle"
          autoComplete="off"
          spellCheck={false}
          value={instagramUrl}
          onChange={(e) => {
            setInstagramUrl(e.target.value);
            setStatus("idle");
          }}
          disabled={isPending}
          aria-invalid={Boolean(fieldErrors.instagramUrl)}
          aria-describedby={fieldErrors.instagramUrl ? "instagramUrl-error" : undefined}
        />
        {fieldErrors.instagramUrl ? (
          <span className="admin-field-error" id="instagramUrl-error" role="alert">
            {fieldErrors.instagramUrl}
          </span>
        ) : (
          <span className="admin-field-hint">
            Use the full https://www.instagram.com/… URL.
          </span>
        )}
      </label>

      {/* WhatsApp */}
      <label className="admin-field">
        <span className="admin-field-label">WhatsApp Number</span>
        <input
          type="tel"
          name="whatsappPhone"
          className="admin-field-input"
          placeholder="01712345678"
          autoComplete="off"
          inputMode="tel"
          value={whatsappPhone}
          onChange={(e) => {
            setWhatsappPhone(e.target.value);
            setStatus("idle");
          }}
          disabled={isPending}
          aria-invalid={Boolean(fieldErrors.whatsappPhone)}
          aria-describedby={fieldErrors.whatsappPhone ? "whatsappPhone-error" : undefined}
        />
        {fieldErrors.whatsappPhone ? (
          <span className="admin-field-error" id="whatsappPhone-error" role="alert">
            {fieldErrors.whatsappPhone}
          </span>
        ) : (
          <span className="admin-field-hint">
            Enter the Bangladesh WhatsApp number. The website will
            create the WhatsApp chat link automatically.
          </span>
        )}
      </label>

      {/* Live preview of what the storefront will use. */}
      <section className="admin-settings-preview" aria-label="Storefront preview">
        <h3>Storefront preview</h3>
        <ul>
          <li>
            <span className="admin-settings-preview-label">Facebook</span>
            <span className="admin-settings-preview-value">
              {facebookPreview ?? (
                <em className="admin-settings-preview-empty">
                  Not configured — footer renders the deferred state.
                </em>
              )}
            </span>
          </li>
          <li>
            <span className="admin-settings-preview-label">Instagram</span>
            <span className="admin-settings-preview-value">
              {instagramPreview ?? (
                <em className="admin-settings-preview-empty">
                  Not configured — footer renders the deferred state.
                </em>
              )}
            </span>
          </li>
          <li>
            <span className="admin-settings-preview-label">WhatsApp</span>
            <span className="admin-settings-preview-value">
              {whatsappPreview ? (
                <code>{whatsappPreview}</code>
              ) : (
                <em className="admin-settings-preview-empty">
                  Not configured — footer renders the deferred state.
                </em>
              )}
            </span>
          </li>
        </ul>
      </section>

      {/* Form-level feedback */}
      {formError ? (
        <div className="admin-settings-banner admin-settings-banner--error" role="alert">
          <Icon name="warning" size={16} aria-hidden={true} />
          <span>{formError}</span>
        </div>
      ) : null}

      {status === "success" && savedAt ? (
        <div
          className="admin-settings-banner admin-settings-banner--success"
          role="status"
          aria-live="polite"
        >
          <Icon name="check" size={16} aria-hidden={true} />
          <span>
            Saved. The storefront will pick up the new destinations
            on the next page load.
          </span>
        </div>
      ) : null}

      <div className="admin-settings-actions">
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isPending || !dirty}
          aria-busy={isPending}
        >
          {isPending ? "Saving…" : "Save social settings"}
        </button>
      </div>
    </form>
  );
}