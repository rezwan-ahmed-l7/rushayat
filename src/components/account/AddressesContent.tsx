"use client";

import { useState, type FormEvent } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import {
  BrandButterfly,
  BrandFlower,
  ChapterMark,
  BackToLink,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import { EmptyState } from "@/components/shared/States";
import { bangladeshDivisions, mockAddresses } from "@/lib/mock/addresses";

export default function AddressesContent() {
  const [addresses, setAddresses] = useState(mockAddresses);
  const [showAdd, setShowAdd] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [label, setLabel] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  function setDefault(id: string) {
    setAddresses((prev) =>
      prev.map((address) => ({
        ...address,
        isDefault: address.id === id,
      })),
    );
  }

  function removeAddress(id: string) {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!recipientName.trim())
      next.recipient = "Recipient name is required.";
    if (!phone.trim()) next.phone = "Phone is required.";
    if (!division.trim()) next.division = "Division is required.";
    if (!district.trim()) next.district = "District is required.";
    if (!area.trim()) next.area = "Area is required.";
    if (!fullAddress.trim()) next.fullAddress = "Full address is required.";
    return next;
  }

  function addAddress(event: FormEvent) {
    event.preventDefault();
    setSubmitAttempted(true);
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const id = `addr-${Date.now()}`;
    setAddresses((prev) => [
      ...prev,
      {
        id,
        label: label || `Address ${prev.length + 1}`,
        recipientName,
        phone,
        division,
        district,
        area,
        fullAddress,
        landmark: landmark || undefined,
        isDefault: prev.length === 0,
      },
    ]);
    setRecipientName("");
    setPhone("");
    setDivision("");
    setDistrict("");
    setArea("");
    setFullAddress("");
    setLandmark("");
    setLabel("");
    setErrors({});
    setSubmitAttempted(false);
    setShowAdd(false);
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section className="ed-addresses-hero" aria-labelledby="addresses-heading">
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

            {addresses.length === 0 ? (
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
                  <p className="ed-addresses-count">
                    <span className="ed-addresses-count-num">
                      {String(addresses.length).padStart(2, "0")}
                    </span>{" "}
                    saved address{addresses.length === 1 ? "" : "es"}
                  </p>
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
                <div className="ed-addresses-list">
                  {addresses.map((address, idx) => (
                    <article
                      key={address.id}
                      className={
                        "ed-address-card" +
                        (address.isDefault ? " is-default" : "")
                      }
                    >
                      <span className="ed-address-card-num">
                        0{idx + 1}
                      </span>
                      <div className="ed-address-card-body">
                        <header className="ed-address-card-header">
                          <h3>{address.label}</h3>
                          {address.isDefault ? (
                            <span className="status-pill is-paid">
                              Default
                            </span>
                          ) : null}
                        </header>
                        <p className="ed-address-card-meta">
                          <strong>{address.recipientName}</strong> ·{" "}
                          {address.phone}
                          <br />
                          {address.fullAddress}, {address.area},{" "}
                          {address.district}, {address.division}
                          {address.landmark ? (
                            <>
                              <br />· {address.landmark}
                            </>
                          ) : null}
                        </p>
                        <div className="ed-address-card-actions">
                          {!address.isDefault ? (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              onClick={() => setDefault(address.id)}
                            >
                              Make default
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="ed-address-card-remove"
                            onClick={() => removeAddress(address.id)}
                            aria-label={`Remove ${address.label}`}
                          >
                            <Icon name="x" size={11} /> Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {showAdd ? (
              <form
                onSubmit={addAddress}
                className="ed-checkout-card"
                style={{ marginTop: 22 }}
                aria-labelledby="add-address-heading"
                noValidate
              >
                <header className="ed-checkout-card-head">
                  <span className="ed-checkout-card-num">+</span>
                  <div>
                    <span className="ed-checkout-card-eyebrow">
                      New address
                    </span>
                    <h2 id="add-address-heading">
                      Add <em>an address</em>
                    </h2>
                  </div>
                </header>
                <p className="ed-checkout-card-lede">
                  Required: recipient name, phone, division, district,
                  area, full address. Optional: landmark, label.
                </p>
                <div className="ed-checkout-fields">
                  <div
                    className={
                      "ed-checkout-field" +
                      (submitAttempted && errors.recipient ? " invalid" : "")
                    }
                  >
                    <span className="ed-checkout-field-label">
                      Recipient name
                    </span>
                    <input
                      className="ed-checkout-input"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Full name"
                      aria-invalid={Boolean(
                        submitAttempted && errors.recipient,
                      )}
                    />
                    {submitAttempted && errors.recipient ? (
                      <span className="ed-checkout-field-error">
                        {errors.recipient}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-checkout-field" +
                      (submitAttempted && errors.phone ? " invalid" : "")
                    }
                  >
                    <span className="ed-checkout-field-label">Phone</span>
                    <input
                      className="ed-checkout-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      aria-invalid={Boolean(
                        submitAttempted && errors.phone,
                      )}
                    />
                    {submitAttempted && errors.phone ? (
                      <span className="ed-checkout-field-error">
                        {errors.phone}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-checkout-field" +
                      (submitAttempted && errors.division ? " invalid" : "")
                    }
                  >
                    <span className="ed-checkout-field-label">
                      Division
                    </span>
                    <select
                      className="ed-checkout-input"
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                      aria-invalid={Boolean(
                        submitAttempted && errors.division,
                      )}
                    >
                      <option value="">Select division</option>
                      {bangladeshDivisions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    {submitAttempted && errors.division ? (
                      <span className="ed-checkout-field-error">
                        {errors.division}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-checkout-field" +
                      (submitAttempted && errors.district ? " invalid" : "")
                    }
                  >
                    <span className="ed-checkout-field-label">
                      District / city
                    </span>
                    <input
                      className="ed-checkout-input"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      aria-invalid={Boolean(
                        submitAttempted && errors.district,
                      )}
                    />
                    {submitAttempted && errors.district ? (
                      <span className="ed-checkout-field-error">
                        {errors.district}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "ed-checkout-field" +
                      (submitAttempted && errors.area ? " invalid" : "")
                    }
                  >
                    <span className="ed-checkout-field-label">
                      Area / thana
                    </span>
                    <input
                      className="ed-checkout-input"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      aria-invalid={Boolean(submitAttempted && errors.area)}
                    />
                    {submitAttempted && errors.area ? (
                      <span className="ed-checkout-field-error">
                        {errors.area}
                      </span>
                    ) : null}
                  </div>
                  <div className="ed-checkout-field">
                    <span className="ed-checkout-field-label">
                      Label (optional)
                    </span>
                    <input
                      className="ed-checkout-input"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Home, Office, Family…"
                    />
                  </div>
                  <div
                    className={
                      "ed-checkout-field ed-checkout-field-wide" +
                      (submitAttempted && errors.fullAddress ? " invalid" : "")
                    }
                  >
                    <span className="ed-checkout-field-label">
                      Full address
                    </span>
                    <textarea
                      className="ed-checkout-input ed-checkout-input-area"
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="House, road, neighborhood"
                      aria-invalid={Boolean(
                        submitAttempted && errors.fullAddress,
                      )}
                    />
                    {submitAttempted && errors.fullAddress ? (
                      <span className="ed-checkout-field-error">
                        {errors.fullAddress}
                      </span>
                    ) : null}
                  </div>
                  <div className="ed-checkout-field ed-checkout-field-wide">
                    <span className="ed-checkout-field-label">
                      Landmark (optional)
                    </span>
                    <input
                      className="ed-checkout-input"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near City Hospital"
                    />
                  </div>
                </div>
                <div className="ed-checkout-summary-actions" style={{ marginTop: 18 }}>
                  <button type="submit" className="btn btn-primary">
                    <Icon name="check" size={13} /> Save address
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setShowAdd(false);
                      setErrors({});
                      setSubmitAttempted(false);
                    }}
                  >
                    Cancel
                  </button>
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