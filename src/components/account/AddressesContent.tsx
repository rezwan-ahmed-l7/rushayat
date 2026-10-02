"use client";

import Link from "next/link";
import { useState } from "react";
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
      prev.map((address) => ({ ...address, isDefault: address.id === id })),
    );
  }

  function removeAddress(id: string) {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!recipientName.trim()) next.recipient = "Recipient name is required.";
    if (!phone.trim()) next.phone = "Phone is required.";
    if (!division.trim()) next.division = "Division is required.";
    if (!district.trim()) next.district = "District is required.";
    if (!area.trim()) next.area = "Area is required.";
    if (!fullAddress.trim()) next.fullAddress = "Full address is required.";
    return next;
  }

  function addAddress(event: React.FormEvent) {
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
              <span aria-hidden="true">←</span> Back to account
            </Link>
            <p className="eyebrow">Saved places</p>
            <h1>Delivery addresses</h1>
            <p className="page-intro">
              Save addresses for faster checkout. We do not require NID, postal
              code or country. You can deliver to a different address during
              checkout.
            </p>

            {addresses.length === 0 ? (
              <EmptyState
                icon="location"
                title="No saved addresses"
                description="Add a delivery address to speed up future checkouts."
                action={
                  <button
                    type="button"
                    className="button button-primary"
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
                  <p style={{ margin: 0, fontSize: 11, color: "var(--brown-soft)" }}>
                    {addresses.length} saved address
                    {addresses.length === 1 ? "" : "es"}
                  </p>
                  <button
                    type="button"
                    className="button"
                    onClick={() => setShowAdd(!showAdd)}
                  >
                    <Icon name={showAdd ? "close" : "plus"} size={13} />
                    {showAdd ? "Close" : "Add address"}
                  </button>
                </div>
                <div className="address-list">
                  {addresses.map((address) => (
                    <article
                      key={address.id}
                      className={"address-card" + (address.isDefault ? " is-default" : "")}
                    >
                      <div className="address-head">
                        <h3>{address.label}</h3>
                        {address.isDefault ? (
                          <span className="status-pill is-paid">Default</span>
                        ) : null}
                      </div>
                      <p className="address-line">
                        <strong>{address.recipientName}</strong> · {address.phone}
                        <br />
                        {address.fullAddress}, {address.area}, {address.district},{" "}
                        {address.division}
                        {address.landmark ? (
                          <>
                            <br />· {address.landmark}
                          </>
                        ) : null}
                      </p>
                      <div className="address-actions">
                        {!address.isDefault ? (
                          <button type="button" onClick={() => setDefault(address.id)}>
                            Make default
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => removeAddress(address.id)}
                          aria-label={`Remove ${address.label}`}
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
                <h2 id="add-address-heading" style={{ fontSize: 20 }}>
                  New address
                </h2>
                <p className="section-lede">
                  Required: recipient name, phone, division, district, area, full
                  address. Optional: landmark, label.
                </p>
                <div className="field-grid">
                  <div className={`field ${submitAttempted && errors.recipient ? "invalid" : ""}`}>
                    <span>Recipient name</span>
                    <input
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Full name"
                      aria-invalid={Boolean(submitAttempted && errors.recipient)}
                    />
                    {submitAttempted && errors.recipient ? (
                      <span className="field-error">{errors.recipient}</span>
                    ) : null}
                  </div>
                  <div className={`field ${submitAttempted && errors.phone ? "invalid" : ""}`}>
                    <span>Phone</span>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      aria-invalid={Boolean(submitAttempted && errors.phone)}
                    />
                    {submitAttempted && errors.phone ? (
                      <span className="field-error">{errors.phone}</span>
                    ) : null}
                  </div>
                  <div className={`field ${submitAttempted && errors.division ? "invalid" : ""}`}>
                    <span>Division</span>
                    <select
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                      aria-invalid={Boolean(submitAttempted && errors.division)}
                    >
                      <option value="">Select division</option>
                      {bangladeshDivisions.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    {submitAttempted && errors.division ? (
                      <span className="field-error">{errors.division}</span>
                    ) : null}
                  </div>
                  <div className={`field ${submitAttempted && errors.district ? "invalid" : ""}`}>
                    <span>District / city</span>
                    <input
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      aria-invalid={Boolean(submitAttempted && errors.district)}
                    />
                    {submitAttempted && errors.district ? (
                      <span className="field-error">{errors.district}</span>
                    ) : null}
                  </div>
                  <div className={`field ${submitAttempted && errors.area ? "invalid" : ""}`}>
                    <span>Area / thana</span>
                    <input
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      aria-invalid={Boolean(submitAttempted && errors.area)}
                    />
                    {submitAttempted && errors.area ? (
                      <span className="field-error">{errors.area}</span>
                    ) : null}
                  </div>
                  <div className="field">
                    <span>Label (optional)</span>
                    <input
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Home, Office, Family…"
                    />
                  </div>
                  <div
                    className={`field ${submitAttempted && errors.fullAddress ? "invalid" : ""}`}
                    style={{ gridColumn: "1 / -1" }}
                  >
                    <span>Full address</span>
                    <textarea
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="House, road, neighborhood"
                      aria-invalid={Boolean(submitAttempted && errors.fullAddress)}
                    />
                    {submitAttempted && errors.fullAddress ? (
                      <span className="field-error">{errors.fullAddress}</span>
                    ) : null}
                  </div>
                  <div className="field" style={{ gridColumn: "1 / -1" }}>
                    <span>Landmark (optional)</span>
                    <input
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near City Hospital"
                    />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                  <button type="submit" className="button button-primary">
                    <Icon name="check" size={13} /> Save address
                  </button>
                  <button
                    type="button"
                    className="button"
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