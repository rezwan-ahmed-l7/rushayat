import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import type { Conversation, Message } from "./types";

const CONVERSATION_COLUMNS = "id,customer_id,order_id,kind,status,created_at,updated_at,expires_at";
const MESSAGE_COLUMNS = "id,conversation_id,sender_type,sender_id,body,created_at";

export async function getCustomerConversation(conversationId: string): Promise<Conversation | null> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  const supabase = await createClient();
  const { data, error } = await supabase.from("conversations").select(CONVERSATION_COLUMNS)
    .eq("id", conversationId).eq("customer_id", user.id).maybeSingle();
  if (error) throw new Error("Unable to load conversation.");
  return data as Conversation | null;
}

export async function getConversationMessages(conversationId: string): Promise<Message[]> {
  const conversation = await getCustomerConversation(conversationId);
  if (!conversation) throw new Error("Conversation not found.");
  const supabase = await createClient();
  const { data, error } = await supabase.from("messages").select(MESSAGE_COLUMNS)
    .eq("conversation_id", conversation.id).order("created_at", { ascending: true });
  if (error) throw new Error("Unable to load messages.");
  return (data ?? []) as Message[];
}

export async function createCustomerMessage(input: { conversationId: string; body: string }) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  const body = input.body.trim();
  if (!body) throw new Error("Message cannot be empty.");
  if (body.length > 4000) throw new Error("Message is too long.");

  const supabase = await createClient();
  const { data: conversation, error } = await supabase.from("conversations")
    .select("id,status,expires_at").eq("id", input.conversationId)
    .eq("customer_id", user.id).maybeSingle();
  if (error || !conversation) throw new Error("Conversation not found.");
  if (conversation.status !== "OPEN") throw new Error("This conversation is no longer active.");
  if (conversation.expires_at && new Date(conversation.expires_at).getTime() <= Date.now()) {
    throw new Error("This conversation has expired.");
  }

  const result = await supabase.from("messages").insert({
    conversation_id: conversation.id, sender_type: "CUSTOMER", sender_id: user.id, body,
  });
  if (result.error) throw new Error("Unable to send message.");
}

export function buildConversationRealtimeFilter(conversationId: string) {
  return "conversation_id=eq." + conversationId;
}
