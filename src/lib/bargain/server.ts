import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/server";

const OFFER_COLUMNS = "id,order_context_id,campaign_id,offered_amount,countered_amount,status,created_at,updated_at";

export async function getConversationOffers(orderContextId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");

  const supabase = await createClient();
  const { data: context, error: contextError } = await supabase
    .from("order_contexts")
    .select("id,conversation_id")
    .eq("id", orderContextId)
    .maybeSingle();

  if (contextError || !context) throw new Error("Order context not found.");

  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", context.conversation_id)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (conversationError || !conversation) throw new Error("Order context not found.");

  const { data, error } = await supabase
    .from("offers")
    .select(OFFER_COLUMNS)
    .eq("order_context_id", orderContextId)
    .order("created_at", { ascending: true });

  if (error) throw new Error("Unable to load offers.");
  return data ?? [];
}

export async function createCustomerOffer(input: {
  orderContextId: string;
  offeredAmount: number;
}) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");

  if (!Number.isFinite(input.offeredAmount) || input.offeredAmount <= 0) {
    throw new Error("Offer amount must be greater than zero.");
  }

  const supabase = await createClient();

  const { data: context, error: contextError } = await supabase
    .from("order_contexts")
    .select("id,conversation_id,status")
    .eq("id", input.orderContextId)
    .maybeSingle();

  if (contextError || !context || context.status !== "ACTIVE") {
    throw new Error("Bargain context is not active.");
  }

  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select("id,is_active,customer_access_expires_at")
    .eq("id", context.conversation_id)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (conversationError || !conversation || !conversation.is_active) {
    throw new Error("Conversation not found.");
  }

  if (
    conversation.customer_access_expires_at &&
    new Date(conversation.customer_access_expires_at).getTime() <= Date.now()
  ) {
    throw new Error("This conversation has expired.");
  }

  const { data: settings, error: settingsError } = await supabase
    .from("bargain_settings")
    .select("is_enabled,minimum_cart_value,maximum_discount_amount,starts_at,ends_at")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (settingsError || !settings?.is_enabled) {
    throw new Error("Bargain is not currently available.");
  }

  const now = Date.now();
  if (settings.starts_at && new Date(settings.starts_at).getTime() > now) {
    throw new Error("Bargain is not currently available.");
  }
  if (settings.ends_at && new Date(settings.ends_at).getTime() <= now) {
    throw new Error("Bargain is not currently available.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("offers")
    .select("id,status")
    .eq("order_context_id", input.orderContextId)
    .in("status", ["PENDING", "COUNTERED"])
    .maybeSingle();

  if (existingError) throw new Error("Unable to validate current offer.");
  if (existing) throw new Error("There is already an active bargain offer.");

  const { data, error } = await supabase
    .from("offers")
    .insert({
      order_context_id: input.orderContextId,
      offered_amount: input.offeredAmount,
      status: "PENDING",
    })
    .select(OFFER_COLUMNS)
    .single();

  if (error) throw new Error("Unable to submit bargain offer.");
  return data;
}
