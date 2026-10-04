"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import { BackToLink } from "@/components/shared/Brand";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  BrandSignature,
  ChapterMark,
} from "@/components/shared/Brand";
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

function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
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
  return new Date(iso).getTime() < Date.now();
}

function daysUntil(iso: string): number {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60_000)));
}

export default function ChatPageContent() {
  const hydrated = useHasMounted();
  const [connection, setConnection] = useState<ConnectionState>("live");
  const [conversation, setConversation] = useState<MockConversation | null>(
    () => (typeof window === "undefined" ? null : initialConversation),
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
    node.style.height = `${Math.min(node.scrollHeight, 180)}px`;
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

  return (
    <div className="page-shell chat-page">
      <StorefrontHeader activeNav="chat" />
      <main>
        {/* Editorial chat hero */}
        <section className="ed-chat-hero" aria-labelledby="chat-heading">
          <div className="ed-chat-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={480} />
          </div>
          <div className="ed-chat-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={80} />
          </div>
          <div className="site-shell ed-chat-hero-grid">
            <div className="ed-chat-hero-meta">
              <ChapterMark number="02" label="Talk to Rushayat" />
              <p>
                One conversation per order context — we&apos;ll
                revalidate availability, price and delivery before any
                payment is finalised.
              </p>
              <span
                className={
                  "chat-status-pill" +
                  (connection === "live" ? " is-live" : "") +
                  (connection === "reconnecting" ? " is-reconnecting" : "")
                }
                role="status"
                aria-live="polite"
              >
                {connection === "loading" && "Connecting…"}
                {connection === "live" && "Live · chat open"}
                {connection === "reconnecting" && "Reconnecting…"}
                {connection === "error" && "Connection error"}
              </span>
            </div>
            <div className="ed-chat-hero-title">
              <span className="ed-chat-hero-stamp" aria-hidden="true">
                <BrandMonogram size={64} withShimmer />
              </span>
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
                    cart.map((line, idx) => (
                      <article className="ed-chat-context-item" key={line.slug}>
                        <span className="ed-chat-context-item-num">
                          0{idx + 1}
                        </span>
                        <img
                          src={line.product.image}
                          alt={line.product.name}
                        />
                        <div className="ed-chat-context-item-info">
                          <strong>{line.product.name}</strong>
                          <span>× {line.quantity}</span>
                        </div>
                        <span className="ed-chat-context-item-amount">
                          ৳{formatBDT(line.lineSubtotal)}
                        </span>
                      </article>
                    ))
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
                  <p className="ed-chat-access">
                    <Icon name="info" size={11} /> This conversation
                    remains available for about {accessDaysLeft} more
                    day{accessDaysLeft === 1 ? "" : "s"}.
                  </p>
                ) : null}
              </aside>

              <section
                className="ed-chat-main"
                aria-label="Conversation"
              >
                <header className="ed-chat-toolbar">
                  <div className="ed-chat-toolbar-meta">
                    <span className="ed-chat-toolbar-num">02</span>
                    <div>
                      <span className="ed-chat-toolbar-eyebrow">
                        Live conversation
                      </span>
                      <strong>Rushayat</strong>
                    </div>
                  </div>
                  <span className="ed-chat-toolbar-note">
                    One conversation per order context. Reconnect on
                    failure.
                  </span>
                </header>

                {chatExpired ? (
                  <div className="ed-chat-expired" role="status">
                    <BrandMonogram size={72} withShimmer />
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
                  </div>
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
                      aria-live="polite"
                      aria-relevant="additions"
                    >
                      <div className="ed-chat-thread-inner">
                        {conversation.orderContext.messages.length === 0 &&
                        !adminTyping ? (
                          <div className="ed-chat-empty">
                            <span className="ed-chat-empty-rule" aria-hidden="true" />
                            <p>
                              No messages yet. Say hello to start the
                              conversation.
                            </p>
                          </div>
                        ) : (
                          <>
                            {conversation.orderContext.messages.map(
                              (message) => (
                                <Bubble key={message.id} message={message} />
                              ),
                            )}
                            {adminTyping ? (
                              <div
                                className="ed-chat-typing"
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
                            offer.status === "PENDING" &&
                            offer.offeredBy === "ADMIN" &&
                            isLatest;
                          return (
                            <article
                              className="ed-chat-offer"
                              key={offer.id}
                            >
                              <span className="ed-chat-offer-meta">
                                {offer.offeredBy === "CUSTOMER"
                                  ? "You proposed"
                                  : "Rushayat proposed"}
                              </span>
                              <span className="ed-chat-offer-amount">
                                ৳{formatBDT(offer.offeredAmount)}
                              </span>
                              <span
                                className={
                                  "status-pill " +
                                  statusPillClass(offer.status)
                                }
                              >
                                {offerStatusLabel(offer.status)}
                              </span>
                              {canRespond ? (
                                <div className="ed-chat-offer-actions">
                                  <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() =>
                                      respondToOffer(offer.id, "ACCEPTED")
                                    }
                                  >
                                    Accept
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() =>
                                      respondToOffer(offer.id, "REJECTED")
                                    }
                                  >
                                    Decline
                                  </button>
                                </div>
                              ) : null}
                            </article>
                          );
                        })}
                      </div>
                    </div>
                    {showJumpToLatest ? (
                      <button
                        type="button"
                        className="ed-chat-jump"
                        onClick={jumpToLatest}
                        aria-label="Jump to latest message"
                      >
                        <Icon name="chevron" size={11} /> Jump to latest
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
                  >
                    <div className="ed-chat-input-attachments">
                      <button
                        type="button"
                        className="ed-chat-input-chip"
                        onClick={attachMockFile}
                      >
                        <Icon name="paperclip" size={11} /> Attach image
                      </button>
                      <button
                        type="button"
                        className="ed-chat-input-chip"
                        onClick={attachMockFile}
                      >
                        <Icon name="image" size={11} /> Payment proof
                      </button>
                      {attachmentLabel ? (
                        <span className="ed-chat-input-chip is-active">
                          <Icon name="paperclip" size={11} />{" "}
                          {attachmentLabel}
                          <button
                            type="button"
                            onClick={() => setAttachmentLabel(null)}
                            aria-label="Remove attachment"
                            className="ed-chat-input-chip-x"
                          >
                            <Icon name="x" size={10} />
                          </button>
                        </span>
                      ) : null}
                    </div>
                    <div className="ed-chat-input-row">
                      <label
                        htmlFor="chat-message-input"
                        className="visually-hidden"
                      >
                        Message
                      </label>
                      <textarea
                        id="chat-message-input"
                        ref={textareaRef}
                        className="ed-chat-input-textarea"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Write a message to Rushayat…"
                        rows={1}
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
                        className="ed-chat-input-send"
                      >
                        <span
                          className="ed-chat-input-send-rule"
                          aria-hidden="true"
                        />
                        <span className="ed-chat-input-send-text">
                          <Icon name="send" size={13} /> Send
                        </span>
                        <span
                          className="ed-chat-input-send-rule"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <BrandSignature text="We answer as ourselves" />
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

function Bubble({ message }: { message: MockMessage }) {
  const cls =
    "ed-chat-bubble " +
    (message.senderType === "CUSTOMER"
      ? "is-customer"
      : message.senderType === "SYSTEM"
        ? "is-system"
        : "is-admin") +
    (message.messageType === "IMAGE" ? " is-image" : "");
  return (
    <div className={cls}>
      {message.messageType === "IMAGE" ? (
        <div className="ed-chat-bubble-attachment">
          <span className="ed-chat-bubble-image" aria-hidden="true">
            <Icon name="image" size={18} />
          </span>
          <span>{message.attachmentName ?? "Image attachment"}</span>
        </div>
      ) : null}
      <span className="ed-chat-bubble-content">{message.content}</span>
      <small className="ed-chat-bubble-meta">
        {formatTime(message.createdAt)}
        {message.senderType !== "CUSTOMER" && !message.isRead
          ? " · new"
          : ""}
      </small>
    </div>
  );
}
