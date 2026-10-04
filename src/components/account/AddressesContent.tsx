"use client";

import { useState, type FormEvent } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import {
  BrandButterfly,
  BrandFlower,
  BrandLogo,
  ChapterMark,
  BackToLink,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import { EmptyState } from "@/components/shared/States";
import { bangladeshDivisions, mockAddresses } from "@/lib/mock/addresses";

interface AddressFormState {
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  fullAddress: string;
  landmark: string;
  label: string;
}

const INITIAL_FORM: AddressFormState = {
  recipientName: "",
  phone: "",
  division: "",
  district: "",
  area: "",
  fullAddress: "",
  landmark: "",
  label: "",
};

function phoneLooksValid(phone: string): boolean {
  const cleaned = phone.replace(/[^0-9]/g, "");
  return cleaned.length >= 11 && cleaned.startsWith("01");
}

function formatPhoneDisplay(phone: string): string {
  const cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.length <= 4) return cleaned;
  if (cleaned.length <= 7) return `${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
  return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7, 11)}`;
}

export default function AddressesContent() {
  const [addresses, setAddresses] = useState(mockAddresses);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<AddressFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof AddressFormState, string>>>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof AddressFormState, boolean>>
  >({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  function updateField<K extends keyof AddressFormState>(
    key: K,
    value: AddressFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (touched[key] || submitAttempted) {
      const err = validateField(key, value);
      setErrors((prev) => {
        const next = { ...prev };
        if (err) next[key] = err;
        else delete next[key];
        return next;
      });
    }
  }

  function markTouched(key: keyof AddressFormState) {
    setTouched((prev) => ({ ...prev, [key]: true }));
    const err = validateField(key, form[key]);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[key] = err;
      else delete next[key];
      return next;
    });
  }

  function setDefault(id: string) {
    setAddresses((prev) =>
      prev.map((address) => ({
        ...address,
        isDefault: address.id === id,
      })),
    );
  }

  function removeAddress(id: string) {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0].isDefault = true;
      }
      return next;
    });
  }

  function validateField(
    key: keyof AddressFormState,
    value: string,
  ): string | undefined {
    const v = value.trim();
    switch (key) {
      case "recipientName":
        if (!v) return "Recipient name is required.";
        if (v.length < 2) return "Please enter the full name.";
        return undefined;
      case "phone":
        if (!v) return "Phone is required.";
        if (!phoneLooksValid(v))
          return "Phone must start with 01 and be 11 digits.";
        return undefined;
      case "division":
        return v ? undefined : "Division is required.";
      case "district":
        return v ? undefined : "District is required.";
      case "area":
        return v ? undefined : "Area is required.";
      case "fullAddress":
        if (!v) return "Full address is required.";
        if (v.length < 8) return "Please write a more complete address.";
        return undefined;
      case "landmark":
      case "label":
        return undefined;
      default:
        return undefined;
    }
  }

  function validateAll(snapshot: AddressFormState) {
    const next: Partial<Record<keyof AddressFormState, string>> = {};
    (
      Object.keys(snapshot) as Array<keyof AddressFormState>
    ).forEach((key) => {
      const err = validateField(key, snapshot[key]);
      if (err) next[key] = err;
    });
    return next;
  }

  function addAddress(event: FormEvent) {
    event.preventDefault();
    setSubmitAttempted(true);
    const next = validateAll(form);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      // focus first invalid field
      const firstInvalid = Object.keys(next)[0];
      if (firstInvalid) {
        const el = document.getElementById(`addr-field-${firstInvalid}`);
        if (el) (el as HTMLElement).focus();
      }
      return;
    }
    const id = `addr-${Date.now()}`;
    setAddresses((prev) => [
      ...prev,
      {
        id,
        label: form.label || `Address ${prev.length + 1}`,
        recipientName: form.recipientName.trim(),
        phone: form.phone.trim(),
        division: form.division,
        district: form.district.trim(),
        area: form.area.trim(),
        fullAddress: form.fullAddress.trim(),
        landmark: form.landmark.trim() || undefined,
        isDefault: prev.length === 0,
      },
    ]);
    setForm(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSubmitAttempted(false);
    setShowAdd(false);
  }

  function cancelAdd() {
    setShowAdd(false);
    setErrors({});
    setTouched({});
    setSubmitAttempted(false);
  }

  const insideDhakaCount = addresses.filter(
    (a) => a.division === "Dhaka",
  ).length;
  const outsideDhakaCount = addresses.length - insideDhakaCount;

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section
          className="ed-addresses-hero"
          aria-labelledby="addresses-heading"
        >
          <div className="ed-addresses-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={460} />
          </div>
          <div className="ed-addresses-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={72} />
          </div>
          <div className="site-shell ed-addresses-hero-grid">
            <div className="ed-addresses-hero-meta">
              <ChapterMark number="04" label="Saved places" />
              <p>
                Save addresses for faster checkout. We do not require
                NID, postal code or country. You can deliver to a
                different address during checkout.
              </p>
              {addresses.length > 0 ? (
                <ul className="ed-addresses-hero-stats" aria-label="Address summary">
                  <li>
                    <span className="ed-addresses-hero-stat-num">
                      {String(addresses.length).padStart(2, "0")}
                    </span>
                    <span className="ed-addresses-hero-stat-label">
                      saved
                    </span>
                  </li>
                  <li>
                    <span className="ed-addresses-hero-stat-num">
                      {String(insideDhakaCount).padStart(2, "0")}
                    </span>
                    <span className="ed-addresses-hero-stat-label">
                      inside Dhaka
                    </span>
                  </li>
                  <li>
                    <span className="ed-addresses-hero-stat-num">
                      {String(outsideDhakaCount).padStart(2, "0")}
                    </span>
                    <span className="ed-addresses-hero-stat-label">
                      outside Dhaka
                    </span>
                  </li>
                </ul>
              ) : null}
            </div>
            <div className="ed-addresses-hero-title">
              <h1 id="addresses-heading">
                Delivery <em>addresses.</em>
              </h1>
              <p className="ed-addresses-hero-meta-row">
                A short list of places we&apos;ll know how to find.
              </p>
            </div>
          </div>
        </section>

        <section className="ed-addresses-section">
          <div className="site-shell">
            <BackToLink href="/account" align="right">
              Back to account
            </BackToLink>

            {addresses.length === 0 && !showAdd ? (
              <EmptyState
                icon="location"
                title="No saved addresses"
                description="Add a delivery address to speed up future checkouts."
                action={
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowAdd(true)}
                  >
                    <Icon name="plus" size={13} /> Add address
                  </button>
                }
              />
            ) : (
              <>
                <header className="ed-addresses-head">
                  <div className="ed-addresses-head-meta">
                    <span className="ed-addresses-count-num">
                      {String(addresses.length).padStart(2, "0")}
                    </span>
                    <p className="ed-addresses-count">
                      saved address
                      {addresses.length === 1 ? "" : "es"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAdd(!showAdd)}
                  >
                    <Icon
                      name={showAdd ? "close" : "plus"}
                      size={12}
                    />
                    {showAdd ? "Close" : "Add address"}
                  </button>
                </header>
                {addresses.length > 0 ? (
                  <ol className="ed-addresses-list" aria-label="Saved addresses">
                    {addresses.map((address, idx) => (
                      <li
                        key={address.id}
                        className={
                          "ed-address-card" +
                          (address.isDefault ? " is-default" : "")
                        }
                      >
                        <span
                          className="ed-address-card-num"
                          aria-hidden="true"
                        >
                          0{idx + 1}
                        </span>
                        <div className="ed-address-card-body">
                          <header className="ed-address-card-header">
                            <h3>{address.label}</h3>
                            <div className="ed-address-card-header-tags">
                              <span
                                className={
                                  "status-pill" +
                                  (address.isDefault
                                    ? " is-paid"
                                    : " is-pending")
                                }
                              >
                                {address.isDefault ? "Default" : "Saved"}
                              </span>
                              <span
                                className={
                                  "ed-address-card-area-pill" +
                                  (address.division === "Dhaka"
                                    ? " is-inside"
                                    : " is-outside")
                                }
                              >
                                <Icon name="location" size={9} />{" "}
                                {address.division === "Dhaka"
                                  ? "Inside Dhaka"
                                  : "Outside Dhaka"}
                              </span>
                            </div>
                          </header>
                          <address className="ed-address-card-meta">
                            <strong>
                              {address.recipientName}
                              <span className="ed-address-card-phone">
                                <Icon name="info" size={10} />{" "}
                                {formatPhoneDisplay(address.phone)}
                              </span>
                            </strong>
                            <span>
                              {address.fullAddress}, {address.area}
                            </span>
                            <span>
                              {address.district}, {address.division}
                            </span>
                            {address.landmark ? (
                              <span className="ed-address-card-landmark">
                                <Icon name="location" size={10} />{" "}
                                {address.landmark}
                              </span>
                            ) : null}
                          </address>
                          <div className="ed-address-card-actions">
                            {!address.isDefault ? (
                              <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={() => address.id && setDefault(address.id)}
                              >
                                <Icon name="check" size={11} /> Make
                                default
                              </button>
                            ) : (
                              <span className="ed-address-card-default-tag">
                                <Icon name="check" size={11} /> Default
                                for checkout
                              </span>
                            )}
                            <button
                              type="button"
                              className="ed-address-card-remove"
                              onClick={() => address.id && removeAddress(address.id)}
                              aria-label={`Remove ${address.label}`}
                            >
                              <Icon name="x" size={11} /> Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </>
            )}

            {showAdd ? (
              <form
                onSubmit={addAddress}
                className="ed-address-form"
                aria-labelledby="add-address-heading"
                noValidate
              >
                <header className="ed-address-form-head">
                  <span className="ed-address-form-stamp" aria-hidden="true">
                    <BrandLogo size={56} variant="soft" />
                  </span>
                  <div>
                    <span className="ed-address-form-eyebrow">
                      New address
                    </span>
                    <h2 id="add-address-heading">
                      Add <em>an address</em>
                    </h2>
                    <p className="ed-address-form-lede">
                      Required: recipient name, phone, division, district,
                      area, full address. Optional: landmark, label.
                    </p>
                  </div>
                </header>
                <div className="ed-address-fields">
                  <div
                    className={
                      "ed-address-field" +
                      (errors.recipientName ? " invalid" : "")
                    }
                  >
                    <label htmlFor="addr-field-recipientName">
                      Recipient name{" "}
                      <span className="ed-address-field-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="addr-field-recipientName"
                      className="ed-address-input"
                      value={form.recipientName}
                      onChange={(e) =>
                        updateField("recipientName", e.target.value)
                      }
                      onBlur={() => markTouched("recipientName")}
                      placeholder="Full name"
                      aria-invalid={Boolean(errors.recipientName)}
                      aria-describedby={
                        errors.recipientName
                          ? "addr-err-recipientName"
                          : "addr-help-recipientName"
                      }
                    />
                    <span
                      id="addr-help-recipientName"
                      className="ed-address-field-help"
                    >
                      The person who will receive the delivery.
                    </span>
                    {errors.recipientName ? (
                      <span
                        id="addr-err-recipientName"
                        className="ed-address-field-error"
                      >
                        <Icon name="warning" size={10} />{" "}
                        {errors.recipientName}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-address-field" +
                      (errors.phone ? " invalid" : "")
                    }
                  >
                    <label htmlFor="addr-field-phone">
                      Phone{" "}
                      <span className="ed-address-field-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="addr-field-phone"
                      className="ed-address-input is-tabular"
                      value={form.phone}
                      onChange={(e) =>
                        updateField("phone", e.target.value)
                      }
                      onBlur={() => markTouched("phone")}
                      placeholder="01XXXXXXXXX"
                      inputMode="numeric"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "addr-err-phone" : "addr-help-phone"
                      }
                    />
                    <span
                      id="addr-help-phone"
                      className="ed-address-field-help"
                    >
                      11-digit bKash / personal number, e.g. 01712 345 678.
                    </span>
                    {errors.phone ? (
                      <span
                        id="addr-err-phone"
                        className="ed-address-field-error"
                      >
                        <Icon name="warning" size={10} /> {errors.phone}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-address-field" +
                      (errors.division ? " invalid" : "")
                    }
                  >
                    <label htmlFor="addr-field-division">
                      Division{" "}
                      <span className="ed-address-field-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <select
                      id="addr-field-division"
                      className="ed-address-input"
                      value={form.division}
                      onChange={(e) =>
                        updateField("division", e.target.value)
                      }
                      onBlur={() => markTouched("division")}
                      aria-invalid={Boolean(errors.division)}
                    >
                      <option value="">Select division</option>
                      {bangladeshDivisions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    {errors.division ? (
                      <span className="ed-address-field-error">
                        <Icon name="warning" size={10} /> {errors.division}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-address-field" +
                      (errors.district ? " invalid" : "")
                    }
                  >
                    <label htmlFor="addr-field-district">
                      District / city{" "}
                      <span className="ed-address-field-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="addr-field-district"
                      className="ed-address-input"
                      value={form.district}
                      onChange={(e) =>
                        updateField("district", e.target.value)
                      }
                      onBlur={() => markTouched("district")}
                      placeholder="e.g. Dhaka"
                      aria-invalid={Boolean(errors.district)}
                    />
                    {errors.district ? (
                      <span className="ed-address-field-error">
                        <Icon name="warning" size={10} /> {errors.district}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-address-field" +
                      (errors.area ? " invalid" : "")
                    }
                  >
                    <label htmlFor="addr-field-area">
                      Area / thana{" "}
                      <span className="ed-address-field-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="addr-field-area"
                      className="ed-address-input"
                      value={form.area}
                      onChange={(e) => updateField("area", e.target.value)}
                      onBlur={() => markTouched("area")}
                      placeholder="e.g. Dhanmondi"
                      aria-invalid={Boolean(errors.area)}
                    />
                    {errors.area ? (
                      <span className="ed-address-field-error">
                        <Icon name="warning" size={10} /> {errors.area}
                      </span>
                    ) : null}
                  </div>
                  <div className="ed-address-field">
                    <label htmlFor="addr-field-label">
                      Label{" "}
                      <span className="ed-address-field-optional">
                        optional
                      </span>
                    </label>
                    <input
                      id="addr-field-label"
                      className="ed-address-input"
                      value={form.label}
                      onChange={(e) => updateField("label", e.target.value)}
                      placeholder="Home, Office, Family…"
                    />
                  </div>
                  <div
                    className={
                      "ed-address-field ed-address-field-wide" +
                      (errors.fullAddress ? " invalid" : "")
                    }
                  >
                    <label htmlFor="addr-field-fullAddress">
                      Full address{" "}
                      <span className="ed-address-field-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <textarea
                      id="addr-field-fullAddress"
                      className="ed-address-input ed-address-input-area"
                      value={form.fullAddress}
                      onChange={(e) =>
                        updateField("fullAddress", e.target.value)
                      }
                      onBlur={() => markTouched("fullAddress")}
                      placeholder="House, road, neighborhood"
                      rows={3}
                      aria-invalid={Boolean(errors.fullAddress)}
                    />
                    {errors.fullAddress ? (
                      <span className="ed-address-field-error">
                        <Icon name="warning" size={10} />{" "}
                        {errors.fullAddress}
                      </span>
                    ) : null}
                  </div>
                  <div className="ed-address-field ed-address-field-wide">
                    <label htmlFor="addr-field-landmark">
                      Landmark{" "}
                      <span className="ed-address-field-optional">
                        optional
                      </span>
                    </label>
                    <input
                      id="addr-field-landmark"
                      className="ed-address-input"
                      value={form.landmark}
                      onChange={(e) =>
                        updateField("landmark", e.target.value)
                      }
                      placeholder="Near City Hospital"
                    />
                    <span className="ed-address-field-help">
                      Helps the courier find the place faster.
                    </span>
                  </div>
                </div>
                <div className="ed-address-form-actions">
                  <button type="submit" className="btn btn-primary">
                    <Icon name="check" size={13} /> Save address
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={cancelAdd}
                  >
                    Cancel
                  </button>
                  <span className="ed-address-form-required-note">
                    <span aria-hidden="true">*</span> required field
                  </span>
                </div>
              </form>
            ) : null}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}