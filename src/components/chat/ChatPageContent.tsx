"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import { BackToLink } from "@/components/shared/Brand";
import {
  BrandButterfly,
  BrandFlower,
  BrandLogo,
  BrandMonogram,
  BrandSignature,
  ChapterMark,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import { LoadingState, ErrorState } from "@/components/shared/States";
import { formatBDT } from "@/lib/catalog";
import { safeDate, safeFormatDate, safeFormatTime } from "@/lib/safe";
import {
  calculateCheckoutTotals,
  readCart,
  resolveCart,
  type ResolvedCartLine,
} from "@/lib/cart";
import {
  createSeedConversation,
  makeId,
  type MockConversation,
  type MockMessage,
  type MockOffer,
  type OfferStatus,
} from "@/lib/chat/conversation";
import {
  getBargainTooltip,
  isBargainActive,
  mockBargainSettings,
} from "@/lib/mock/bargain";
import { useHasMounted } from "@/hooks/useHasMounted";

const POLLING_INTERVAL_MS = 7000;
const ADMIN_TYPING_DURATION_MS = 2200;
const CHAT_ACCESS_DAYS = 30;

type ConnectionState = "loading" | "live" | "reconnecting" | "error";

const QUICK_REPLIES: ReadonlyArray<{ label: string; text: string }> = [
  {
    label: "Confirm availability",
    text: "Hi — could you confirm availability of all pieces in my bag?",
  },
  {
    label: "Request ETA",
    text: "What's the expected delivery time to my address?",
  },
  {
    label: "Size question",
    text: "I'd like to know more about sizing before I confirm.",
  },
  {
    label: "Gift wrap?",
    text: "Could you gift-wrap one of the pieces?",
  },
];

function formatTime(iso: string): string {
  return safeFormatTime(iso, undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayLabel(iso: string): string {
  const date = safeDate(iso);
  if (!date) return "";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  if (sameDay(date, today)) return "Today";
  if (sameDay(date, yesterday)) return "Yesterday";
  const weekday = date.toLocaleDateString(undefined, { weekday: "long" });
  const dateLabel = safeFormatDate(iso, undefined, {
    month: "short",
    day: "numeric",
  });
  return `${weekday} · ${dateLabel}`;
}

function offerStatusLabel(status: OfferStatus): string {
  switch (status) {
    case "PENDING":
      return "Awaiting Rushayat";
    case "COUNTERED":
      return "Countered by Rushayat";
    case "ACCEPTED":
      return "Accepted";
    case "REJECTED":
      return "Rejected";
    case "EXPIRED":
      return "Expired";
    case "CANCELLED":
      return "Cancelled";
  }
}

function statusPillClass(status: OfferStatus): string {
  if (status === "ACCEPTED") return "is-paid";
  if (status === "REJECTED") return "is-rejected";
  if (status === "COUNTERED") return "is-processing";
  if (status === "EXPIRED") return "is-rejected";
  return "is-pending";
}

function isChatExpired(iso: string | null): boolean {
  if (!iso) return false;
  const t = safeDate(iso)?.getTime();
  return typeof t === "number" && t < Date.now();
}

function daysUntil(iso: string): number {
  const t = safeDate(iso)?.getTime();
  if (typeof t !== "number") return 0;
  const ms = t - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60_000)));
}

export default function ChatPageContent() {
  const hydrated = useHasMounted();
  const [connection, setConnection] = useState<ConnectionState>("live");
  const [conversation, setConversation] = useState<MockConversation | null>(
    () => (typeof window === "undefined" ? null : createSeedConversation()),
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
  const threadRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [stickToBottom, setStickToBottom] = useState(true);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  useEffect(() => {
    if (!conversation || !messagesEndRef.current) return;
    if (stickToBottom) {
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    conversation?.orderContext.messages.length,
    conversation?.orderContext.offers.length,
    adminTyping,
    stickToBottom,
  ]);

  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    const onScroll = () => {
      const distance =
        node.scrollHeight - node.scrollTop - node.clientHeight;
      const isAtBottom = distance < 80;
      setStickToBottom(isAtBottom);
      setShowJumpToLatest(!isAtBottom);
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => node.removeEventListener("scroll", onScroll);
  }, [hydrated]);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 160)}px`;
  }, [draft]);

  function jumpToLatest() {
    const node = threadRef.current;
    if (!node) return;
    node.scrollTo({
      top: node.scrollHeight,
      behavior: "smooth",
    });
    setStickToBottom(true);
    setShowJumpToLatest(false);
  }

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
              message.senderType === "CUSTOMER"
                ? message
                : { ...message, isRead: true },
            ),
          },
        };
      });
    }, POLLING_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [connection, conversation]);

  const bargainActive = isBargainActive(mockBargainSettings);
  const bargainTooltip = getBargainTooltip(mockBargainSettings);

  const subtotal = useMemo(
    () => cart.reduce((s, l) => s + l.lineSubtotal, 0),
    [cart],
  );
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

  function applyQuickReply(text: string) {
    setDraft(text);
    const node = textareaRef.current;
    if (node) {
      node.focus();
    }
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
          const lastOffer =
            prev.orderContext.offers[prev.orderContext.offers.length - 1];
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
        existing.id === offerId
          ? { ...existing, status: response as OfferStatus }
          : existing,
      );
      const agreedDiscount =
        response === "ACCEPTED"
          ? offer.offeredAmount
          : prev.orderContext.agreedDiscount;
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
      <div className="page-shell">
        <StorefrontHeader activeNav="chat" />
        <main>
          <LoadingState label="Loading conversation…" />
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const hasCart = cart.length > 0;
  const lastOffer =
    conversation.orderContext.offers[
      conversation.orderContext.offers.length - 1
    ];
  const chatExpired = isChatExpired(conversation.customerAccessExpiresAt);
  const accessDaysLeft = conversation.customerAccessExpiresAt
    ? daysUntil(conversation.customerAccessExpiresAt)
    : null;
  const showQuickReplies =
    !chatExpired &&
    draft.trim() === "" &&
    !attachmentLabel &&
    !bargainOpen;

  return (
    <div className="page-shell chat-page">
      <StorefrontHeader activeNav="chat" />
      <main>
        {/* ============================================================
            EDITORIAL HERO — "Talk to us" — modern chat-first principle
           ============================================================ */}
        <section className="ed-chat-hero" aria-labelledby="chat-heading">
          <div className="ed-chat-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="ed-chat-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={88} />
          </div>
          <div className="site-shell ed-chat-hero-grid">
            <div className="ed-chat-hero-meta">
              <ChapterMark number="02" label="Talk to Rushayat" />
              <p>
                One conversation per order context — we&apos;ll
                revalidate availability, price and delivery before any
                payment is finalised.
              </p>
              <ul className="ed-chat-hero-points" aria-label="What happens next">
                <li>
                  <span className="ed-chat-hero-points-num">01</span>
                  <span>Confirm availability of every piece in your bag.</span>
                </li>
                <li>
                  <span className="ed-chat-hero-points-num">02</span>
                  <span>Propose a bargain if it&apos;s enabled.</span>
                </li>
                <li>
                  <span className="ed-chat-hero-points-num">03</span>
                  <span>Finalise delivery and the agreed amount.</span>
                </li>
              </ul>
            </div>
            <div className="ed-chat-hero-title">
              <div className="ed-chat-hero-clusters" aria-hidden="true">
                <div className="ed-chat-hero-bubble is-admin">
                  <span>Yes, the pearl bracelet is in stock and we can ship today.</span>
                </div>
                <div className="ed-chat-hero-bubble is-customer">
                  <span>Could you do a small discount on the subtotal?</span>
                </div>
                <div className="ed-chat-hero-bubble is-admin">
                  <span>How about ৳120?</span>
                </div>
              </div>
              <h1 id="chat-heading">
                <em>Talk</em> to us
              </h1>
              <p className="ed-chat-hero-meta-row">
                Real conversation, no bots. We&apos;re here to help
                you find the right piece and finalise the order.
              </p>
            </div>
          </div>
        </section>

        <section className="ed-chat-section">
          <div className="site-shell">
            <BackToLink href="/cart" align="right">
              Back to your bag
            </BackToLink>

            <div className="ed-chat-shell">
              <aside
                className="ed-chat-sidebar"
                aria-label="Order context"
              >
                <header className="ed-chat-sidebar-head">
                  <span className="ed-chat-sidebar-num">01</span>
                  <div>
                    <span className="ed-chat-sidebar-eyebrow">
                      What we&apos;re discussing
                    </span>
                    <h2>
                      Order <em>context</em>
                    </h2>
                  </div>
                </header>
                <p className="ed-chat-sidebar-lede">{bargainTooltip}</p>

                <div
                  className="ed-chat-context"
                  aria-label="Items in this conversation"
                >
                  <span className="ed-chat-context-label">
                    Items in this conversation
                  </span>
                  {hasCart ? (
                    <ul className="ed-chat-context-list">
                      {cart.map((line, idx) => (
                        <li className="ed-chat-context-item" key={line.slug}>
                          <span className="ed-chat-context-item-rule" aria-hidden="true" />
                          <span className="ed-chat-context-item-num">
                            0{idx + 1}
                          </span>
                          <img
                            src={line.product.image}
                            alt={line.displayName}
                            loading="lazy"
                          />
                          <div className="ed-chat-context-item-info">
                            <strong>{line.displayName}</strong>
                            <span>× {line.quantity} in conversation</span>
                          </div>
                          <span className="ed-chat-context-item-amount">
                            ৳{formatBDT(line.lineSubtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ed-chat-context-empty">
                      Your bag is empty. Add pieces from the shop to
                      start a context.
                    </p>
                  )}
                  <ul className="ed-chat-context-totals">
                    <li>
                      <span>Subtotal</span>
                      <span>৳{formatBDT(subtotal)}</span>
                    </li>
                    {conversation.orderContext.agreedDiscount > 0 ? (
                      <li className="discount">
                        <span>Discount</span>
                        <span>
                          −৳
                          {formatBDT(
                            conversation.orderContext.agreedDiscount,
                          )}
                        </span>
                      </li>
                    ) : null}
                    <li>
                      <span>Delivery</span>
                      <span>৳{formatBDT(totals.deliveryCharge)}</span>
                    </li>
                    <li className="total">
                      <span>Total</span>
                      <span>৳{formatBDT(totals.finalAmount)}</span>
                    </li>
                  </ul>
                </div>

                <div className="ed-chat-notice">
                  <Icon name="info" size={14} />
                  <div>
                    <strong>What you can do here</strong>
                    <span>
                      Ask questions, request an unavailable piece,
                      propose a bargain if enabled, and prepare your
                      final confirmation.
                    </span>
                  </div>
                </div>

                {bargainActive ? (
                  bargainOpen ? (
                    <div className="ed-checkout-bargain">
                      <div>
                        <strong>Propose a discount</strong>
                        <span>
                          Enter the total discount in BDT on your
                          product subtotal. Delivery is not discounted.
                        </span>
                      </div>
                      <div className="ed-checkout-bargain-row">
                        <label className="ed-checkout-bargain-input">
                          <span>Discount in ৳</span>
                          <input
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={bargainDraft}
                            onChange={(event) =>
                              setBargainDraft(
                                event.target.value.replace(/[^0-9]/g, ""),
                              )
                            }
                            aria-label="Proposed discount in BDT"
                          />
                        </label>
                        <div className="ed-checkout-bargain-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={submitBargain}
                          >
                            Propose
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => setBargainOpen(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={openBargain}
                      disabled={chatExpired}
                    >
                      <Icon name="info" size={12} /> Propose a bargain
                    </button>
                  )
                ) : null}

                <Link
                  className="btn btn-primary"
                  href="/checkout"
                >
                  Continue to Checkout
                  <Icon name="arrow" size={12} />
                </Link>

                {accessDaysLeft !== null && accessDaysLeft <= 7 ? (
                  <span
                    className="ed-chat-access"
                    role="status"
                    aria-live="polite"
                  >
                    <Icon name="info" size={11} />
                    <span>
                      <strong>{accessDaysLeft}</strong> day
                      {accessDaysLeft === 1 ? "" : "s"} left to revisit
                    </span>
                  </span>
                ) : null}
              </aside>

              <section
                className="ed-chat-main"
                aria-label="Conversation"
              >
                <header className="ed-chat-toolbar">
                  <div className="ed-chat-toolbar-meta">
                    <span
                      className={
                        "ed-chat-toolbar-avatar" +
                        (connection === "reconnecting" ? " is-reconnecting" : "")
                      }
                      aria-hidden="true"
                    >
                      <BrandLogo size={36} />
                    </span>
                    <div className="ed-chat-toolbar-meta-text">
                      <span className="ed-chat-toolbar-eyebrow">
                        Live conversation
                      </span>
                      <strong>Rushayat</strong>
                      <span
                        className={
                          "chat-status-pill" +
                          (connection === "live" ? " is-live" : "") +
                          (connection === "reconnecting" ? " is-reconnecting" : "") +
                          (connection === "error" ? " is-error" : "")
                        }
                        role="status"
                        aria-live="polite"
                      >
                        <span className="chat-status-pill-dot" aria-hidden="true" />
                        {connection === "loading" && "Connecting…"}
                        {connection === "live" && "Live · chat open"}
                        {connection === "reconnecting" && "Reconnecting…"}
                        {connection === "error" && "Connection error"}
                      </span>
                    </div>
                  </div>
                  <span className="ed-chat-toolbar-note">
                    One conversation per order context · Reconnect on
                    failure.
                  </span>
                </header>

                {chatExpired ? (
                  <article className="ed-chat-expired" role="status">
                    <span className="ed-chat-expired-stamp" aria-hidden="true">
                      <BrandMonogram size={72} withShimmer />
                    </span>
                    <h3>Conversation no longer accessible</h3>
                    <p>
                      This conversation is older than {CHAT_ACCESS_DAYS}{" "}
                      days. Your order and payment records are still
                      preserved by Rushayat. To continue, please start a
                      new conversation from your bag.
                    </p>
                    <Link
                      className="btn btn-primary"
                      href="/shop"
                    >
                      Browse the shop <Icon name="arrow" size={12} />
                    </Link>
                  </article>
                ) : connection === "loading" ? (
                  <LoadingState label="Loading conversation…" />
                ) : connection === "error" ? (
                  <ErrorState
                    title="We could not load the conversation"
                    description="Check your connection and try again."
                    action={
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={simulateRealtimeFailure}
                      >
                        Retry
                      </button>
                    }
                  />
                ) : (
                  <>
                    <div
                      className="ed-chat-thread"
                      ref={(node) => {
                        threadRef.current = node;
                        if (node) messagesEndRef.current = node;
                      }}
                      role="log"
                      aria-live="polite"
                      aria-relevant="additions"
                      aria-label="Conversation messages"
                    >
                      <div className="ed-chat-thread-inner">
                        {conversation.orderContext.messages.length === 0 &&
                        !adminTyping ? (
                          <div className="ed-chat-empty">
                            <BrandMonogram size={64} withShimmer />
                            <h3>Start the conversation</h3>
                            <p>
                              Say hello to Rushayat. Tap a suggestion
                              below or write your own.
                            </p>
                            <div className="ed-chat-empty-suggestions">
                              {QUICK_REPLIES.slice(0, 3).map((q) => (
                                <button
                                  key={q.label}
                                  type="button"
                                  className="ed-chat-empty-suggestion"
                                  onClick={() => applyQuickReply(q.text)}
                                >
                                  <Icon name="arrow" size={11} />
                                  {q.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <Thread
                            messages={conversation.orderContext.messages}
                            offers={conversation.orderContext.offers}
                            adminTyping={adminTyping}
                            lastOfferId={lastOffer?.id ?? null}
                            respondToOffer={respondToOffer}
                          />
                        )}
                      </div>
                    </div>
                    {showJumpToLatest ? (
                      <button
                        type="button"
                        className="ed-chat-jump"
                        onClick={jumpToLatest}
                        aria-label="Jump to latest message"
                      >
                        <Icon name="chevron" size={14} />
                      </button>
                    ) : null}
                  </>
                )}

                {!chatExpired ? (
                  <form
                    className="ed-chat-input"
                    onSubmit={(event) => {
                      event.preventDefault();
                      sendMessage();
                    }}
                    aria-label="Send a message"
                  >
                    {showQuickReplies ? (
                      <div
                        className="ed-chat-quick-replies"
                        aria-label="Suggested replies"
                      >
                        {QUICK_REPLIES.map((q) => (
                          <button
                            key={q.label}
                            type="button"
                            className="ed-chat-quick-reply"
                            onClick={() => applyQuickReply(q.text)}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {attachmentLabel ? (
                      <div className="ed-chat-input-attachment">
                        <Icon name="paperclip" size={12} />
                        <span>{attachmentLabel}</span>
                        <button
                          type="button"
                          onClick={() => setAttachmentLabel(null)}
                          aria-label="Remove attachment"
                          className="ed-chat-input-attachment-x"
                        >
                          <Icon name="x" size={11} />
                        </button>
                      </div>
                    ) : null}

                    <div className="ed-chat-composer">
                      <button
                        type="button"
                        className="ed-chat-composer-attach"
                        onClick={attachMockFile}
                        aria-label="Attach an image"
                      >
                        <Icon name="paperclip" size={16} />
                      </button>
                      <label
                        htmlFor="chat-message-input"
                        className="visually-hidden"
                      >
                        Message
                      </label>
                      <textarea
                        id="chat-message-input"
                        ref={textareaRef}
                        className="ed-chat-composer-textarea"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Write a message to Rushayat…"
                        rows={1}
                        aria-describedby="chat-message-hint"
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" &&
                            !event.shiftKey
                          ) {
                            event.preventDefault();
                            sendMessage();
                          }
                        }}
                      />
                      <button
                        type="submit"
                        className={
                          "ed-chat-composer-send" +
                          (draft.trim() || attachmentLabel
                            ? " is-enabled"
                            : "")
                        }
                        disabled={!draft.trim() && !attachmentLabel}
                        aria-label="Send message"
                      >
                        <Icon
                          name={
                            draft.trim() || attachmentLabel
                              ? "send"
                              : "arrow"
                          }
                          size={15}
                        />
                      </button>
                    </div>
                    <div id="chat-message-hint" className="ed-chat-input-hint">
                      <span className="ed-chat-input-hint-keys">
                        <kbd>Enter</kbd> to send · <kbd>Shift</kbd>+<kbd>Enter</kbd> for new line
                      </span>
                      <BrandSignature text="We answer as ourselves" />
                    </div>
                  </form>
                ) : null}
              </section>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}

// -----------------------------------------------------------------
//  Thread — renders messages with day-separators, bubbles, offers,
//  and the typing indicator. Bubbles cluster when consecutive from
//  the same sender.
// -----------------------------------------------------------------

function Thread({
  messages,
  offers,
  adminTyping,
  lastOfferId,
  respondToOffer,
}: {
  messages: MockMessage[];
  offers: MockOffer[];
  adminTyping: boolean;
  lastOfferId: string | null;
  respondToOffer: (offerId: string, response: "ACCEPTED" | "REJECTED") => void;
}) {
  const items: Array<
    | { kind: "day"; label: string; key: string }
    | { kind: "message"; message: MockMessage; key: string; cluster: { prev: boolean; next: boolean } }
    | { kind: "offer"; offer: MockOffer; key: string }
    | { kind: "typing"; key: string }
  > = [];

  let lastDayLabel = "";
  messages.forEach((message, idx) => {
    const dayLabel = formatDayLabel(message.createdAt);
    if (dayLabel !== lastDayLabel) {
      items.push({ kind: "day", label: dayLabel, key: `day-${message.id}` });
      lastDayLabel = dayLabel;
    }
    const prev = idx > 0 ? messages[idx - 1] : null;
    const next = idx < messages.length - 1 ? messages[idx + 1] : null;
    const cluster = {
      prev: Boolean(
        prev &&
          prev.senderType === message.senderType &&
          formatDayLabel(prev.createdAt) === dayLabel,
      ),
      next: Boolean(
        next &&
          next.senderType === message.senderType &&
          formatDayLabel(next.createdAt) === dayLabel,
      ),
    };
    items.push({ kind: "message", message, key: message.id, cluster });
  });

  if (adminTyping) {
    const todayLabel = formatDayLabel(new Date().toISOString());
    if (lastDayLabel !== todayLabel) {
      items.push({ kind: "day", label: todayLabel, key: "day-typing" });
      lastDayLabel = todayLabel;
    }
    items.push({ kind: "typing", key: "typing" });
  }

  offers.forEach((offer) => {
    items.push({ kind: "offer", offer, key: offer.id });
  });

  return (
    <ol className="ed-chat-thread-list" aria-label="Messages and offers">
      {items.map((item) => {
        if (item.kind === "day") {
          return (
            <li className="ed-chat-day-sep" key={item.key}>
              <span className="ed-chat-day-sep-rule" />
              <span className="ed-chat-day-sep-chip">
                {item.label}
              </span>
              <span className="ed-chat-day-sep-rule" />
            </li>
          );
        }
        if (item.kind === "message") {
          const cls = [
            "ed-chat-thread-row",
              `is-${item.cluster.prev ? "cluster-prev" : "cluster-start"}`,
              `is-${item.cluster.next ? "cluster-next" : "cluster-end"}`,
            ];
          return (
            <li className={cls.join(" ")} key={item.key}>
              <Bubble message={item.message} />
            </li>
          );
        }
        if (item.kind === "offer") {
          const isLatest = lastOfferId === item.offer.id;
          const canRespond =
            item.offer.status === "PENDING" &&
            item.offer.offeredBy === "ADMIN" &&
            isLatest;
          return (
            <li className="ed-chat-thread-row cluster-start cluster-end" key={item.key}>
              <OfferCard
                offer={item.offer}
                canRespond={canRespond}
                onAccept={() => respondToOffer(item.offer.id, "ACCEPTED")}
                onDecline={() => respondToOffer(item.offer.id, "REJECTED")}
              />
            </li>
          );
        }
        return (
          <li className="ed-chat-thread-row cluster-start cluster-end" key={item.key}>
            <div
              className="ed-chat-typing"
              role="status"
              aria-label="Rushayat is typing"
            >
              <span className="ed-chat-typing-avatar" aria-hidden="true">
                <BrandLogo size={20} variant="outline" />
              </span>
              <span className="ed-chat-typing-dots">
                <span /> <span /> <span />
              </span>
              <span className="ed-chat-typing-text">Rushayat is typing…</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// -----------------------------------------------------------------
//  Bubble — renders an admin/customer/system message with avatar,
//  timestamp, read-receipt for customer messages, and proper a11y
// -----------------------------------------------------------------

function Bubble({ message }: { message: MockMessage }) {
  const isCustomer = message.senderType === "CUSTOMER";
  const isSystem = message.senderType === "SYSTEM";
  const isAdmin = message.senderType === "ADMIN";

  const cls =
    "ed-chat-bubble " +
    (isCustomer ? "is-customer" : isSystem ? "is-system" : "is-admin");

  if (isSystem) {
    return (
      <article className={cls} aria-label="System event">
        <span className="ed-chat-bubble-content">{message.content}</span>
      </article>
    );
  }

  return (
    <article
      className={cls}
      aria-label={
        isCustomer ? "Your message" : "Message from Rushayat"
      }
    >
      {isAdmin ? (
        <span className="ed-chat-bubble-avatar" aria-hidden="true">
          <BrandLogo size={32} />
        </span>
      ) : null}
      <div className="ed-chat-bubble-stack">
        {message.messageType === "IMAGE" ? (
          <div className="ed-chat-bubble-attachment">
            <span className="ed-chat-bubble-image" aria-hidden="true">
              <Icon name="image" size={18} />
            </span>
            <span>{message.attachmentName ?? "Image attachment"}</span>
          </div>
        ) : null}
        <p className="ed-chat-bubble-content">{message.content}</p>
        <small className="ed-chat-bubble-meta">
          <time dateTime={message.createdAt}>
            {formatTime(message.createdAt)}
          </time>
          {isCustomer ? (
            <ReadReceipt read={message.isRead} />
          ) : !message.isRead ? (
            <span className="ed-chat-bubble-new">new</span>
          ) : null}
        </small>
      </div>
    </article>
  );
}

// -----------------------------------------------------------------
//  ReadReceipt — visual double-tick to show customer message status
// -----------------------------------------------------------------

function ReadReceipt({ read }: { read: boolean }) {
  return (
    <span
      className={"ed-chat-receipt" + (read ? " is-read" : "")}
      aria-label={read ? "Read by Rushayat" : "Sent"}
    >
      <svg viewBox="0 0 18 12" aria-hidden="true">
        <path
          d="M1 6.5 L4.5 10 L10 3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 6.5 L10.5 10 L16 3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

// -----------------------------------------------------------------
//  OfferCard — the bargain proposal / counter-offer card
// -----------------------------------------------------------------

function OfferCard({
  offer,
  canRespond,
  onAccept,
  onDecline,
}: {
  offer: MockOffer;
  canRespond: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const isCustomer = offer.offeredBy === "CUSTOMER";
  return (
    <article
      className={
        "ed-chat-offer" + (isCustomer ? " is-customer" : " is-admin")
      }
      aria-label={`Bargain offer ${offerStatusLabel(offer.status)}`}
    >
      <header className="ed-chat-offer-head">
        <div className="ed-chat-offer-head-meta">
          <span className="ed-chat-offer-eyebrow">
            {isCustomer ? "You proposed" : "Rushayat proposed"}
          </span>
          <span className="ed-chat-offer-amount">
            ৳{formatBDT(offer.offeredAmount)}
            <span className="ed-chat-offer-amount-label">
              discount
            </span>
          </span>
        </div>
        <span
          className={"status-pill " + statusPillClass(offer.status)}
        >
          {offerStatusLabel(offer.status)}
        </span>
      </header>
      <p className="ed-chat-offer-lede">
        {isCustomer
          ? "Awaiting a response from Rushayat on this discount."
          : "Review the offer and respond — accepted amounts are locked into your total."}
      </p>
      {canRespond ? (
        <div className="ed-chat-offer-actions" role="group" aria-label="Respond to offer">
          <button
            type="button"
            className="ed-chat-offer-action is-accept"
            onClick={onAccept}
          >
            <Icon name="check" size={13} /> Accept
          </button>
          <button
            type="button"
            className="ed-chat-offer-action is-decline"
            onClick={onDecline}
          >
            <Icon name="x" size={13} /> Decline
          </button>
        </div>
      ) : null}
    </article>
  );
}