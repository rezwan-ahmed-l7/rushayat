"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import BackLink from "@/components/shared/BackLink";
import { formatBDT } from "@/lib/catalog";
import {
  calculateCheckoutTotals,
  readCart,
  resolveCart,
  type ResolvedCartLine,
} from "@/lib/cart";
import {
  initialConversation,
  makeId,
  type MockConversation,
  type MockMessage,
  type MockOffer,
  type OfferStatus,
} from "@/lib/mock/chat";
import { getBargainTooltip, isBargainActive, mockBargainSettings } from "@/lib/mock/bargain";

const POLLING_INTERVAL_MS = 7000;

type ConnectionState = "loading" | "live" | "reconnecting" | "error";

function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function offerStatusLabel(status: OfferStatus): string {
  switch (status) {
    case "PENDING": return "Awaiting Rushayat";
    case "COUNTERED": return "Countered by Rushayat";
    case "ACCEPTED": return "Accepted";
    case "REJECTED": return "Rejected";
    case "EXPIRED": return "Expired";
    case "CANCELLED": return "Cancelled";
  }
}

function statusPillClass(status: OfferStatus): string {
  if (status === "ACCEPTED") return "accepted";
  if (status === "REJECTED") return "rejected";
  if (status === "COUNTERED") return "countered";
  return "pending";
}

export default function ChatPageContent() {
  const [connection, setConnection] = useState<ConnectionState>("live");
  const [conversation, setConversation] = useState<MockConversation>(() => initialConversation);
  const [draft, setDraft] = useState("");
  const [attachmentLabel, setAttachmentLabel] = useState<string | null>(null);
  const [bargainOpen, setBargainOpen] = useState(false);
  const [bargainDraft, setBargainDraft] = useState("");
  const [cart] = useState<ResolvedCartLine[]>(() => resolveCart(readCart()));
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the latest message when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
    }
  }, [conversation.orderContext.messages.length]);

  // Simulate the realtime / polling fallback described in the spec
  useEffect(() => {
    if (connection !== "live") return;
    const id = window.setInterval(() => {
      // In a real implementation we would refetch authoritative
      // server state here. For mock UI, we just keep the existing
      // messages marked as read after a short delay.
      setConversation((prev) => {
        const hasUnread = prev.orderContext.messages.some((message) => !message.isRead && message.senderType !== "CUSTOMER");
        if (!hasUnread) return prev;
        return {
          ...prev,
          orderContext: {
            ...prev.orderContext,
            messages: prev.orderContext.messages.map((message) =>
              message.senderType === "CUSTOMER" ? message : { ...message, isRead: true },
            ),
          },
        };
      });
    }, POLLING_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [connection]);

  const bargainActive = isBargainActive(mockBargainSettings);
  const bargainTooltip = getBargainTooltip(mockBargainSettings);

  const subtotal = useMemo(() => cart.reduce((sum, line) => sum + line.lineSubtotal, 0), [cart]);
  const totals = useMemo(
    () =>
      calculateCheckoutTotals(
        cart,
        conversation.orderContext.deliveryArea ? "Dhaka" : null,
        conversation.orderContext.agreedDiscount,
        [],
      ),
    [cart, conversation.orderContext.deliveryArea, conversation.orderContext.agreedDiscount],
  );

  function sendMessage() {
    const content = draft.trim();
    if (!content && !attachmentLabel) return;
    const next: MockMessage = {
      id: makeId("m"),
      senderType: "CUSTOMER",
      messageType: attachmentLabel ? "IMAGE" : "TEXT",
      content: content || (attachmentLabel ? "Sent an attachment" : ""),
      attachmentName: attachmentLabel ?? undefined,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setConversation((prev) => ({
      ...prev,
      orderContext: {
        ...prev.orderContext,
        messages: [...prev.orderContext.messages, next],
        updatedAt: next.createdAt,
      },
    }));
    setDraft("");
    setAttachmentLabel(null);
  }

  function attachMockFile() {
    setAttachmentLabel("payment-screenshot.png");
  }

  function openBargain() {
    setBargainOpen(true);
    setBargainDraft(String(Math.min(50, Math.round(subtotal * 0.05))));
  }

  function submitBargain() {
    const value = Number(bargainDraft);
    if (!Number.isFinite(value) || value <= 0) return;
    const capped = Math.min(value, subtotal);
    const offer: MockOffer = {
      id: makeId("offer"),
      offeredBy: "CUSTOMER",
      offeredAmount: capped,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };
    setConversation((prev) => ({
      ...prev,
      orderContext: {
        ...prev.orderContext,
        offers: [...prev.orderContext.offers, offer],
        messages: [
          ...prev.orderContext.messages,
          {
            id: makeId("m"),
            senderType: "SYSTEM",
            messageType: "SYSTEM_EVENT",
            content: `You proposed a ৳${formatBDT(capped)} discount on your product subtotal.`,
            createdAt: offer.createdAt,
            isRead: true,
          },
        ],
        updatedAt: offer.createdAt,
      },
    }));
    setBargainOpen(false);

    // Simulate the admin responding with a counter-offer after a short delay
    window.setTimeout(() => {
      const counterAmount = Math.round(capped * 0.85);
      setConversation((prev) => {
        const lastOffer = prev.orderContext.offers[prev.orderContext.offers.length - 1];
        if (!lastOffer) return prev;
        const counterOffer: MockOffer = {
          id: makeId("offer"),
          offeredBy: "ADMIN",
          offeredAmount: counterAmount,
          status: "PENDING",
          parentOfferId: lastOffer.id,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          orderContext: {
            ...prev.orderContext,
            offers: prev.orderContext.offers.map((existing) =>
              existing.id === lastOffer.id ? { ...existing, status: "COUNTERED" as OfferStatus } : existing,
            ).concat(counterOffer),
            messages: [
              ...prev.orderContext.messages,
              {
                id: makeId("m"),
                senderType: "SYSTEM",
                messageType: "SYSTEM_EVENT",
                content: `Rushayat countered with ৳${formatBDT(counterAmount)} discount.`,
                createdAt: counterOffer.createdAt,
                isRead: false,
              },
            ],
            updatedAt: counterOffer.createdAt,
          },
        };
      });
    }, 1200);
  }

  function respondToOffer(offerId: string, response: "ACCEPTED" | "REJECTED" | "COUNTERED") {
    setConversation((prev) => {
      const offer = prev.orderContext.offers.find((o) => o.id === offerId);
      if (!offer) return prev;
      const updates = prev.orderContext.offers.map((existing) =>
        existing.id === offerId ? { ...existing, status: response as OfferStatus } : existing,
      );
      let agreedDiscount = prev.orderContext.agreedDiscount;
      if (response === "ACCEPTED") {
        agreedDiscount = offer.offeredAmount;
      }
      const eventMessage: MockMessage = {
        id: makeId("m"),
        senderType: "SYSTEM",
        messageType: "SYSTEM_EVENT",
        content:
          response === "ACCEPTED"
            ? `You accepted the ৳${formatBDT(offer.offeredAmount)} discount.`
            : response === "REJECTED"
            ? "You declined the offer."
            : "You sent a counter offer.",
        createdAt: new Date().toISOString(),
        isRead: true,
      };
      return {
        ...prev,
        orderContext: {
          ...prev.orderContext,
          offers: updates,
          agreedDiscount,
          messages: [...prev.orderContext.messages, eventMessage],
          updatedAt: eventMessage.createdAt,
        },
      };
    });
  }

  function simulateRealtimeFailure() {
    setConnection("reconnecting");
    window.setTimeout(() => setConnection("live"), 2500);
  }

  const hasCart = cart.length > 0;
  const lastOffer = conversation.orderContext.offers[conversation.orderContext.offers.length - 1];

  return (
    <main className="chat-page">
      <StorefrontHeader activeNav="chat" />
      <section className="site-shell" style={{ paddingTop: 24 }}>
        <BackLink href="/cart" label="Cart" />
      </section>

      <div className="chat-shell site-shell" style={{ paddingInline: 0, marginInline: "auto" }}>
        <aside className="chat-sidebar" aria-label="Order context">
          <div>
            <h2>Order context</h2>
            <p className="subtle">{bargainTooltip}</p>
          </div>

          <div className="order-summary-card">
            <strong>Items in this conversation</strong>
            {hasCart ? (
              cart.map((line) => (
                <div className="line" key={line.slug} style={{ justifyContent: "space-between" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {line.product.name} × {line.quantity}
                  </span>
                  <span>৳{formatBDT(line.lineSubtotal)}</span>
                </div>
              ))
            ) : (
              <span style={{ fontSize: 10 }}>Your bag is empty. Add pieces from the shop to start a context.</span>
            )}
            <div className="line" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 8, marginTop: 4 }}>
              <strong>Subtotal</strong>
              <strong>৳{formatBDT(subtotal)}</strong>
            </div>
            {conversation.orderContext.agreedDiscount > 0 ? (
              <div className="line" style={{ justifyContent: "space-between" }}>
                <span>Discount</span>
                <span>−৳{formatBDT(conversation.orderContext.agreedDiscount)}</span>
              </div>
            ) : null}
            <div className="line" style={{ justifyContent: "space-between" }}>
              <span>Delivery</span>
              <span>৳{formatBDT(totals.deliveryCharge)}</span>
            </div>
            <div className="line" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 8, marginTop: 4 }}>
              <strong>Total</strong>
              <strong>৳{formatBDT(totals.finalAmount)}</strong>
            </div>
          </div>

          <div className="notice-panel">
            <strong>What you can do here</strong>
            <span>
              Ask questions, request an unavailable piece, propose a bargain if enabled, and prepare your final confirmation.
            </span>
          </div>

          {bargainActive ? (
            bargainOpen ? (
              <div className="bargain-card">
                <strong>Propose a discount</strong>
                <span>Enter the total discount in BDT on your product subtotal. Delivery charge is not discounted.</span>
                <div className="button-row">
                  <input
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={bargainDraft}
                    onChange={(event) => setBargainDraft(event.target.value.replace(/[^0-9]/g, ""))}
                    aria-label="Proposed discount in BDT"
                  />
                  <button type="button" className="button button-primary" onClick={submitBargain}>Propose</button>
                  <button type="button" className="button" onClick={() => setBargainOpen(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button type="button" className="button" onClick={openBargain}>
                Propose a bargain
              </button>
            )
          ) : null}

          <Link className="text-link" href="/checkout" style={{ alignSelf: "flex-start" }}>
            Continue to Checkout →
          </Link>
        </aside>

        <section className="chat-main" aria-label="Conversation">
          <header className="chat-toolbar">
            <div className="context">
              <strong>Rushayat</strong>
              <span>One conversation per order context. Reconnect on failure.</span>
            </div>
            <span className={"chat-status-pill" + (connection === "live" ? " active" : connection === "reconnecting" ? " expired" : "")}>
              {connection === "loading" && "Connecting…"}
              {connection === "live" && "Live · chat open"}
              {connection === "reconnecting" && "Reconnecting…"}
              {connection === "error" && "Connection error"}
            </span>
          </header>

          {connection === "loading" ? (
            <div className="chat-loading">Loading conversation…</div>
          ) : connection === "error" ? (
            <div className="chat-error">
              <h2>We could not load the conversation</h2>
              <p>Check your connection and try again.</p>
              <button type="button" className="button" onClick={simulateRealtimeFailure}>Retry</button>
            </div>
          ) : (
            <div className="chat-messages" ref={messagesEndRef} aria-live="polite">
              {conversation.orderContext.messages.length === 0 ? (
                <div className="chat-empty">
                  <p>No messages yet. Say hello to start the conversation.</p>
                </div>
              ) : (
                conversation.orderContext.messages.map((message) => (
                  <Bubble key={message.id} message={message} />
                ))
              )}

              {conversation.orderContext.offers.map((offer) => {
                const isLatest = lastOffer?.id === offer.id;
                const canRespond = offer.status === "PENDING" && offer.offeredBy === "ADMIN" && isLatest;
                return (
                  <div className="chat-offer-card" key={offer.id}>
                    <span className="meta">
                      {offer.offeredBy === "CUSTOMER" ? "You proposed" : "Rushayat proposed"}
                    </span>
                    <span className="amount">৳{formatBDT(offer.offeredAmount)}</span>
                    <span className={"status-pill " + statusPillClass(offer.status)}>
                      {offerStatusLabel(offer.status)}
                    </span>
                    {canRespond ? (
                      <div className="button-row">
                        <button type="button" className="primary" onClick={() => respondToOffer(offer.id, "ACCEPTED")}>
                          Accept
                        </button>
                        <button type="button" className="danger" onClick={() => respondToOffer(offer.id, "REJECTED")}>
                          Decline
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          <form
            className="chat-input-area"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <div className="chat-attachments">
              <button type="button" onClick={attachMockFile}>📎 Attach image</button>
              <button type="button" onClick={attachMockFile}>🧾 Attach payment proof</button>
              {attachmentLabel ? <span>Attached: {attachmentLabel}</span> : null}
            </div>
            <div className="chat-input-row">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message to Rushayat…"
                aria-label="Message"
                rows={2}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <button type="submit" className="button button-primary send">Send</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

function Bubble({ message }: { message: MockMessage }) {
  const cls = `chat-bubble ${message.senderType === "CUSTOMER" ? "customer" : message.senderType === "SYSTEM" ? "system" : "admin"}${message.messageType === "IMAGE" ? " image" : ""}`;
  return (
    <div className={cls}>
      {message.messageType === "IMAGE" ? (
        <div className="attachment">
          <span aria-hidden="true">🖼️</span>
          <span>{message.attachmentName ?? "Image attachment"}</span>
        </div>
      ) : null}
      {message.content}
      <small>{formatTime(message.createdAt)}{message.senderType !== "CUSTOMER" && !message.isRead ? " · new" : ""}</small>
    </div>
  );
}