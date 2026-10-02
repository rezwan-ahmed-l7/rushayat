"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import BackLink from "@/components/shared/BackLink";
import Icon from "@/components/shared/Icon";
import { LoadingState, ErrorState } from "@/components/shared/States";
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
import { useHasMounted } from "@/hooks/useHasMounted";

const POLLING_INTERVAL_MS = 7000;
const ADMIN_TYPING_DURATION_MS = 2200;
const CHAT_ACCESS_DAYS = 30;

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
  if (status === "EXPIRED") return "rejected";
  return "pending";
}

function isChatExpired(iso: string | null): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < Date.now();
}

function daysUntil(iso: string): number {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60_000)));
}

export default function ChatPageContent() {
  const hydrated = useHasMounted();
  const [connection, setConnection] = useState<ConnectionState>("live");
  const [conversation, setConversation] = useState<MockConversation | null>(() =>
    typeof window === "undefined" ? null : initialConversation,
  );
  const [draft, setDraft] = useState("");
  const [attachmentLabel, setAttachmentLabel] = useState<string | null>(null);
  const [bargainOpen, setBargainOpen] = useState(false);
  const [bargainDraft, setBargainDraft] = useState("");
  const [adminTyping, setAdminTyping] = useState(false);
  const [cart] = useState<ResolvedCartLine[]>(() =>
    typeof window === "undefined" ? [] : resolveCart(readCart()),
  );
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (!conversation || !messagesEndRef.current) return;
    messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
  }, [conversation?.orderContext.messages.length, conversation?.orderContext.offers.length, adminTyping]);

  // Polling fallback
  useEffect(() => {
    if (connection !== "live" || !conversation) return;
    const id = window.setInterval(() => {
      setConversation((prev) => {
        if (!prev) return prev;
        const hasUnread = prev.orderContext.messages.some(
          (message) => !message.isRead && message.senderType !== "CUSTOMER",
        );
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
  }, [connection, conversation]);

  const bargainActive = isBargainActive(mockBargainSettings);
  const bargainTooltip = getBargainTooltip(mockBargainSettings);

  const subtotal = useMemo(() => cart.reduce((s, l) => s + l.lineSubtotal, 0), [cart]);
  const totals = useMemo(() => {
    if (!conversation) {
      return calculateCheckoutTotals(cart, null, 0, []);
    }
    return calculateCheckoutTotals(
      cart,
      conversation.orderContext.deliveryArea ? "Dhaka" : null,
      conversation.orderContext.agreedDiscount,
      [],
    );
  }, [cart, conversation]);

  function sendMessage() {
    if (!conversation) return;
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
    setConversation((prev) =>
      prev
        ? {
            ...prev,
            orderContext: {
              ...prev.orderContext,
              messages: [...prev.orderContext.messages, next],
              updatedAt: next.createdAt,
            },
          }
        : prev,
    );
    setDraft("");
    setAttachmentLabel(null);

    // Simulate admin typing + reply
    setAdminTyping(true);
    window.setTimeout(() => {
      setAdminTyping(false);
      setConversation((prev) => {
        if (!prev) return prev;
        const reply: MockMessage = {
          id: makeId("m"),
          senderType: "ADMIN",
          messageType: "TEXT",
          content:
            "Thanks for the message. Let me check on availability and get back to you in a moment.",
          createdAt: new Date().toISOString(),
          isRead: false,
        };
        return {
          ...prev,
          orderContext: {
            ...prev.orderContext,
            messages: [...prev.orderContext.messages, reply],
            updatedAt: reply.createdAt,
          },
        };
      });
    }, ADMIN_TYPING_DURATION_MS);
  }

  function attachMockFile() {
    setAttachmentLabel("payment-screenshot.png");
  }

  function openBargain() {
    setBargainOpen(true);
    setBargainDraft(String(Math.min(50, Math.round(subtotal * 0.05))));
  }

  function submitBargain() {
    if (!conversation) return;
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
    setConversation((prev) =>
      prev
        ? {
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
          }
        : prev,
    );
    setBargainOpen(false);

    window.setTimeout(() => {
      const counterAmount = Math.max(1, Math.round(capped * 0.85));
      setAdminTyping(true);
      window.setTimeout(() => {
        setAdminTyping(false);
        setConversation((prev) => {
          if (!prev) return prev;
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
              offers: prev.orderContext.offers
                .map((existing) =>
                  existing.id === lastOffer.id
                    ? { ...existing, status: "COUNTERED" as OfferStatus }
                    : existing,
                )
                .concat(counterOffer),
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
      }, ADMIN_TYPING_DURATION_MS);
    }, 700);
  }

  function respondToOffer(offerId: string, response: "ACCEPTED" | "REJECTED") {
    setConversation((prev) => {
      if (!prev) return prev;
      const offer = prev.orderContext.offers.find((o) => o.id === offerId);
      if (!offer) return prev;
      const updates = prev.orderContext.offers.map((existing) =>
        existing.id === offerId ? { ...existing, status: response as OfferStatus } : existing,
      );
      const agreedDiscount =
        response === "ACCEPTED" ? offer.offeredAmount : prev.orderContext.agreedDiscount;
      const eventMessage: MockMessage = {
        id: makeId("m"),
        senderType: "SYSTEM",
        messageType: "SYSTEM_EVENT",
        content:
          response === "ACCEPTED"
            ? `You accepted the ৳${formatBDT(offer.offeredAmount)} discount.`
            : "You declined the offer.",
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

  if (!hydrated || !conversation) {
    return (
      <>
        <StorefrontHeader activeNav="chat" />
        <main className="chat-page">
          <LoadingState label="Loading conversation…" />
        </main>
        <StorefrontFooter />
      </>
    );
  }

  const hasCart = cart.length > 0;
  const lastOffer =
    conversation.orderContext.offers[conversation.orderContext.offers.length - 1];
  const chatExpired = isChatExpired(conversation.customerAccessExpiresAt);
  const accessDaysLeft = conversation.customerAccessExpiresAt
    ? daysUntil(conversation.customerAccessExpiresAt)
    : null;

  return (
    <div className="chat-page">
      <StorefrontHeader activeNav="chat" />
      <section className="site-shell" style={{ paddingTop: 24 }}>
        <BackLink href="/cart" label="Cart" />
      </section>

      <div
        className="chat-shell site-shell"
        style={{ paddingInline: 0, marginInline: "auto" }}
      >
        <aside className="chat-sidebar" aria-label="Order context">
          <div>
            <h2>Order context</h2>
            <p className="subtle">{bargainTooltip}</p>
          </div>

          <div className="order-summary-card" aria-label="Items in this conversation">
            <strong>Items in this conversation</strong>
            {hasCart ? (
              cart.map((line) => (
                <div className="line" key={line.slug}>
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {line.product.name} × {line.quantity}
                  </span>
                  <span>৳{formatBDT(line.lineSubtotal)}</span>
                </div>
              ))
            ) : (
              <span style={{ fontSize: 10 }}>
                Your bag is empty. Add pieces from the shop to start a context.
              </span>
            )}
            <div
              className="line"
              style={{
                justifyContent: "space-between",
                borderTop: "1px solid var(--line)",
                paddingTop: 8,
                marginTop: 4,
              }}
            >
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
            <div
              className="line"
              style={{
                justifyContent: "space-between",
                borderTop: "1px solid var(--line)",
                paddingTop: 8,
                marginTop: 4,
              }}
            >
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
                <span>
                  Enter the total discount in BDT on your product subtotal.
                  Delivery charge is not discounted.
                </span>
                <div className="button-row">
                  <input
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={bargainDraft}
                    onChange={(event) =>
                      setBargainDraft(event.target.value.replace(/[^0-9]/g, ""))
                    }
                    aria-label="Proposed discount in BDT"
                    placeholder="Discount in ৳"
                  />
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={submitBargain}
                  >
                    Propose
                  </button>
                  <button
                    type="button"
                    className="button"
                    onClick={() => setBargainOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="button"
                onClick={openBargain}
                disabled={chatExpired}
              >
                Propose a bargain
              </button>
            )
          ) : null}

          <Link
            className="text-link"
            href="/checkout"
            style={{ alignSelf: "flex-start" }}
          >
            Continue to Checkout →
          </Link>

          {accessDaysLeft !== null && accessDaysLeft <= 7 ? (
            <p style={{ fontSize: 10, color: "var(--brown-soft)" }}>
              <Icon name="info" size={11} /> This conversation remains available for
              about {accessDaysLeft} more day{accessDaysLeft === 1 ? "" : "s"}.
            </p>
          ) : null}
        </aside>

        <section className="chat-main" aria-label="Conversation">
          <header className="chat-toolbar">
            <div className="context">
              <strong>Rushayat</strong>
              <span>One conversation per order context. Reconnect on failure.</span>
            </div>
            <span
              className={
                "chat-status-pill" +
                (connection === "live" ? " active" : "") +
                (connection === "reconnecting" ? " expired" : "")
              }
              role="status"
              aria-live="polite"
            >
              {connection === "loading" && "Connecting…"}
              {connection === "live" && "Live · chat open"}
              {connection === "reconnecting" && "Reconnecting…"}
              {connection === "error" && "Connection error"}
            </span>
          </header>

          {chatExpired ? (
            <div className="chat-expired-notice" role="status">
              <h3>Conversation no longer accessible</h3>
              <p>
                This conversation is older than {CHAT_ACCESS_DAYS} days. Your order
                and payment records are still preserved by Rushayat. To continue
                this discussion please start a new conversation from your bag.
              </p>
              <Link className="button button-primary" href="/shop" style={{ marginTop: 14 }}>
                Browse the shop
              </Link>
            </div>
          ) : connection === "loading" ? (
            <LoadingState label="Loading conversation…" />
          ) : connection === "error" ? (
            <ErrorState
              title="We could not load the conversation"
              description="Check your connection and try again."
              action={
                <button type="button" className="button" onClick={simulateRealtimeFailure}>
                  Retry
                </button>
              }
            />
          ) : (
            <div
              className="chat-messages"
              ref={messagesEndRef}
              aria-live="polite"
              aria-relevant="additions"
            >
              {conversation.orderContext.messages.length === 0 && !adminTyping ? (
                <div className="chat-empty">
                  <p>No messages yet. Say hello to start the conversation.</p>
                </div>
              ) : (
                <>
                  {conversation.orderContext.messages.map((message) => (
                    <Bubble key={message.id} message={message} />
                  ))}
                  {adminTyping ? (
                    <div
                      className="typing-indicator"
                      role="status"
                      aria-label="Rushayat is typing"
                    >
                      <span /> <span /> <span />
                    </div>
                  ) : null}
                </>
              )}

              {conversation.orderContext.offers.map((offer) => {
                const isLatest = lastOffer?.id === offer.id;
                const canRespond =
                  offer.status === "PENDING" && offer.offeredBy === "ADMIN" && isLatest;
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
                        <button
                          type="button"
                          className="primary"
                          onClick={() => respondToOffer(offer.id, "ACCEPTED")}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => respondToOffer(offer.id, "REJECTED")}
                        >
                          Decline
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          {!chatExpired ? (
            <form
              className="chat-input-area"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
            >
              <div className="chat-attachments">
                <button type="button" onClick={attachMockFile}>
                  <Icon name="paperclip" size={12} /> Attach image
                </button>
                <button type="button" onClick={attachMockFile}>
                  <Icon name="image" size={12} /> Attach payment proof
                </button>
                {attachmentLabel ? (
                  <span>
                    <Icon name="paperclip" size={11} /> Attached: {attachmentLabel}
                    <button
                      type="button"
                      onClick={() => setAttachmentLabel(null)}
                      aria-label="Remove attachment"
                      style={{
                        marginLeft: 6,
                        border: 0,
                        background: "transparent",
                        cursor: "pointer",
                      }}
                    >
                      <Icon name="x" size={11} />
                    </button>
                  </span>
                ) : null}
              </div>
              <div className="chat-input-row">
                <label htmlFor="chat-message-input" className="visually-hidden">
                  Message
                </label>
                <textarea
                  id="chat-message-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Write a message to Rushayat…"
                  rows={2}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <button type="submit" className="button button-primary send">
                  Send
                </button>
              </div>
            </form>
          ) : null}
        </section>
      </div>
      <StorefrontFooter />
    </div>
  );
}

function Bubble({ message }: { message: MockMessage }) {
  const cls =
    "chat-bubble " +
    (message.senderType === "CUSTOMER"
      ? "customer"
      : message.senderType === "SYSTEM"
        ? "system"
        : "admin") +
    (message.messageType === "IMAGE" ? " image" : "");
  return (
    <div className={cls}>
      {message.messageType === "IMAGE" ? (
        <div className="attachment">
          <span aria-hidden="true">🖼️</span>
          <span>{message.attachmentName ?? "Image attachment"}</span>
        </div>
      ) : null}
      {message.content}
      <small>
        {formatTime(message.createdAt)}
        {message.senderType !== "CUSTOMER" && !message.isRead ? " · new" : ""}
      </small>
    </div>
  );
}