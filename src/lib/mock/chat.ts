/**
 * Mock conversation, order context, messages and offers.
 *
 * Business rules preserved from the planning documents:
 *   - One active conversation per customer.
 *   - One active order context per conversation.
 *   - Messages are append-only business records.
 *   - Offers are separate from messages.
 *   - Bargain discounts apply only to product subtotal.
 *   - Delivery charge is never discounted.
 *
 * This file is a stand-in until the Supabase schema and
 * realtime are connected. All UI here uses this mock layer
 * only — no order is ever persisted to Supabase.
 */

export type SenderType = "CUSTOMER" | "ADMIN" | "SYSTEM";

export type MessageType = "TEXT" | "IMAGE" | "SYSTEM_EVENT";

export type OrderContextStatus = "ACTIVE" | "FINALIZED" | "CANCELLED";

export type OfferStatus = "PENDING" | "COUNTERED" | "ACCEPTED" | "REJECTED" | "EXPIRED" | "CANCELLED";

export type MockMessage = {
  id: string;
  senderType: SenderType;
  messageType: MessageType;
  content: string;
  attachmentName?: string;
  createdAt: string;
  isRead: boolean;
};

export type MockOffer = {
  id: string;
  offeredBy: SenderType;
  offeredAmount: number;
  status: OfferStatus;
  parentOfferId?: string;
  createdAt: string;
};

export type MockOrderContext = {
  id: string;
  status: OrderContextStatus;
  agreedSubtotal: number | null;
  agreedDiscount: number;
  finalAmount: number | null;
  deliveryCharge: number | null;
  deliveryArea: string | null;
  paymentArrangement: string | null;
  messages: MockMessage[];
  offers: MockOffer[];
  updatedAt: string;
};

export type MockConversation = {
  id: string;
  customerName: string;
  isActive: boolean;
  customerAccessExpiresAt: string | null;
  orderContext: MockOrderContext;
};

function nowMinusMinutes(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

export const initialConversation: MockConversation = {
  id: "conv-mock-1",
  customerName: "You",
  isActive: true,
  customerAccessExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60_000).toISOString(),
  orderContext: {
    id: "oc-mock-1",
    status: "ACTIVE",
    agreedSubtotal: null,
    agreedDiscount: 0,
    finalAmount: null,
    deliveryCharge: null,
    deliveryArea: null,
    paymentArrangement: null,
    updatedAt: nowMinusMinutes(2),
    messages: [
      {
        id: "m-1",
        senderType: "SYSTEM",
        messageType: "SYSTEM_EVENT",
        content: "Order context started from your cart.",
        createdAt: nowMinusMinutes(45),
        isRead: true,
      },
      {
        id: "m-2",
        senderType: "ADMIN",
        messageType: "TEXT",
        content: "Assalamu alaikum! Thank you for choosing Rushayat. Let me confirm availability for the pieces you added.",
        createdAt: nowMinusMinutes(40),
        isRead: true,
      },
      {
        id: "m-3",
        senderType: "ADMIN",
        messageType: "TEXT",
        content: "Both items are currently available in your quantity. Would you like to discuss the order, ask questions, or proceed to confirmation?",
        createdAt: nowMinusMinutes(38),
        isRead: true,
      },
      {
        id: "m-4",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Could you tell me if the necklace length is adjustable?",
        createdAt: nowMinusMinutes(20),
        isRead: true,
      },
      {
        id: "m-5",
        senderType: "ADMIN",
        messageType: "TEXT",
        content: "Yes — the chain is adjustable between 40cm and 50cm. The locket itself is the gold-tone finish shown in the photo.",
        createdAt: nowMinusMinutes(18),
        isRead: true,
      },
      {
        id: "m-6",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Great, thank you. I am ready to confirm.",
        createdAt: nowMinusMinutes(2),
        isRead: false,
      },
    ],
    offers: [],
  },
};

export const emptyConversation: MockConversation = {
  id: "conv-empty",
  customerName: "You",
  isActive: false,
  customerAccessExpiresAt: null,
  orderContext: {
    id: "oc-empty",
    status: "CANCELLED",
    agreedSubtotal: null,
    agreedDiscount: 0,
    finalAmount: null,
    deliveryCharge: null,
    deliveryArea: null,
    paymentArrangement: null,
    updatedAt: nowMinusMinutes(60 * 24),
    messages: [],
    offers: [],
  },
};

export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}