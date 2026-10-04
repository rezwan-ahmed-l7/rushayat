/**
 * Chat conversation facade.
 *
 * The chat UI is currently driven by an in-memory mock.
 * This module is the single import surface for chat data;
 * the underlying mock file (`lib/mock/chat.ts`) is an
 * implementation detail and may be deleted once the UI has
 * migrated off it.
 *
 * Today the seed conversation is built lazily by
 * `createSeedConversation()` so `Date.now()` only runs at
 * call-time — not at module-load time on every render.
 */

import {
  initialConversation as seedInitial,
  emptyConversation as seedEmpty,
} from "../mock/chat";
import type { MockConversation } from "../mock/chat";

/**
 * Build the seed conversation fresh — safe to call from a
 * React initialiser or a hook. Returns a brand-new object
 * each call so the caller can mutate without affecting
 * anyone else.
 */
export function createSeedConversation(): MockConversation {
  return {
    ...seedInitial,
    orderContext: {
      ...seedInitial.orderContext,
      messages: [...seedInitial.orderContext.messages],
      offers: [...seedInitial.orderContext.offers],
    },
  };
}

/**
 * Build the empty conversation fresh.
 */
export function createEmptyConversation(): MockConversation {
  return {
    ...seedEmpty,
    orderContext: {
      ...seedEmpty.orderContext,
      messages: [...seedEmpty.orderContext.messages],
      offers: [...seedEmpty.orderContext.offers],
    },
  };
}

/**
 * Re-export the message / offer types so the rest of the
 * app imports them from this facade rather than from the
 * mock file.
 */
export type {
  SenderType,
  MessageType,
  OrderContextStatus,
  OfferStatus,
  MockMessage,
  MockOffer,
  MockOrderContext,
  MockConversation,
} from "../mock/chat";

/**
 * Re-export the `makeId` helper for the same reason.
 */
export { makeId } from "../mock/chat";