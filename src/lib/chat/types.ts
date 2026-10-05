export type ConversationStatus = "OPEN" | "CLOSED" | "EXPIRED";
export type ConversationKind = "PURCHASE" | "SUPPORT";
export type SenderType = "CUSTOMER" | "ADMIN";

export interface Conversation {
  id: string; customer_id: string; order_id: string | null; kind: ConversationKind;
  status: ConversationStatus; created_at: string; updated_at: string; expires_at: string | null;
}
export interface Message {
  id: string; conversation_id: string; sender_type: SenderType; sender_id: string;
  body: string; created_at: string;
}
