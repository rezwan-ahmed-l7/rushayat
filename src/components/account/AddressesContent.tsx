"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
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
        <section className="page-section">
          <div className="site-shell">
            <Link href="/account" className="back-link">
              <Icon
                name="arrow"
                size={12}
                style={{ transform: "rotate(180deg)" }}
              />{" "}
              Back to account
            </Link>
            <section className="account-hero" style={{ padding: "12px 0" }}>
              <p className="eyebrow">Saved places</p>
              <h1>
                Delivery <span className="text-italic">addresses</span>
              </h1>
              <p>
                Save addresses for faster checkout. We do not require NID,
                postal code or country. You can deliver to a different
                address during checkout.
              </p>
            </section>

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
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12,
                      color: "var(--brown-mute)",
                    }}
                  >
                    {addresses.length} saved address
                    {addresses.length === 1 ? "" : "es"}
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
                </div>
                <div className="address-list">
                  {addresses.map((address) => (
                    <article
                      key={address.id}
                      className={
                        "address-card" +
                        (address.isDefault ? " is-default" : "")
                      }
                    >
                      <div className="head">
                        <h3>{address.label}</h3>
                        {address.isDefault ? (
                          <span className="status-pill is-paid">
                            Default
                          </span>
                        ) : null}
                      </div>
                      <p className="body">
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
                      <div className="actions">
                        {!address.isDefault ? (
                          <button
                            type="button"
                            className="btn-link"
                            onClick={() => setDefault(address.id)}
                          >
                            Make default
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() => removeAddress(address.id)}
                          aria-label={`Remove ${address.label}`}
                          style={{ color: "#7a4a22" }}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {showAdd ? (
              <form
                onSubmit={addAddress}
                className="checkout-card"
                style={{ marginTop: 22 }}
                aria-labelledby="add-address-heading"
                noValidate
              >
                <h2 id="add-address-heading">New address</h2>
                <p className="lede">
                  Required: recipient name, phone, division, district,
                  area, full address. Optional: landmark, label.
                </p>
                <div className="field-grid">
                  <div
                    className={
                      "field" +
                      (submitAttempted && errors.recipient ? " invalid" : "")
                    }
                  >
                    <span className="field-label">Recipient name</span>
                    <input
                      className="input"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Full name"
                      aria-invalid={Boolean(
                        submitAttempted && errors.recipient,
                      )}
                    />
                    {submitAttempted && errors.recipient ? (
                      <span className="field-error">
                        {errors.recipient}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "field" +
                      (submitAttempted && errors.phone ? " invalid" : "")
                    }
                  >
                    <span className="field-label">Phone</span>
                    <input
                      className="input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      aria-invalid={Boolean(
                        submitAttempted && errors.phone,
                      )}
                    />
                    {submitAttempted && errors.phone ? (
                      <span className="field-error">{errors.phone}</span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "field" +
                      (submitAttempted && errors.division ? " invalid" : "")
                    }
                  >
                    <span className="field-label">Division</span>
                    <select
                      className="input"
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
                      <span className="field-error">
                        {errors.division}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "field" +
                      (submitAttempted && errors.district ? " invalid" : "")
                    }
                  >
                    <span className="field-label">District / city</span>
                    <input
                      className="input"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      aria-invalid={Boolean(
                        submitAttempted && errors.district,
                      )}
                    />
                    {submitAttempted && errors.district ? (
                      <span className="field-error">
                        {errors.district}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={
                      "field" +
                      (submitAttempted && errors.area ? " invalid" : "")
                    }
                  >
                    <span className="field-label">Area / thana</span>
                    <input
                      className="input"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      aria-invalid={Boolean(submitAttempted && errors.area)}
                    />
                    {submitAttempted && errors.area ? (
                      <span className="field-error">{errors.area}</span>
                    ) : null}
                  </div>
                  <div className="field">
                    <span className="field-label">Label (optional)</span>
                    <input
                      className="input"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Home, Office, Family…"
                    />
                  </div>
                  <div
                    className={
                      "field" +
                      (submitAttempted && errors.fullAddress ? " invalid" : "")
                    }
                    style={{ gridColumn: "1 / -1" }}
                  >
                    <span className="field-label">Full address</span>
                    <textarea
                      className="input"
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="House, road, neighborhood"
                      aria-invalid={Boolean(
                        submitAttempted && errors.fullAddress,
                      )}
                    />
                    {submitAttempted && errors.fullAddress ? (
                      <span className="field-error">
                        {errors.fullAddress}
                      </span>
                    ) : null}
                  </div>
                  <div className="field" style={{ gridColumn: "1 / -1" }}>
                    <span className="field-label">Landmark (optional)</span>
                    <input
                      className="input"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near City Hospital"
                    />
                  </div>
                </div>
                <div
                  style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}
                >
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