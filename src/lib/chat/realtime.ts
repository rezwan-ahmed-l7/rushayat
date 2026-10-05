import type { SupabaseClient } from "@supabase/supabase-js";

export function subscribeToConversation(
  supabase: SupabaseClient, conversationId: string, onMessage: (message: unknown) => void,
) {
  const channel = supabase.channel("conversation:" + conversationId).on(
    "postgres_changes",
    { event: "INSERT", schema: "public", table: "messages",
      filter: "conversation_id=eq." + conversationId },
    (payload) => onMessage(payload.new),
  ).subscribe();

  return () => { void supabase.removeChannel(channel); };
}
