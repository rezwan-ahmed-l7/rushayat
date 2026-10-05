export type BargainStatus = "PENDING" | "COUNTERED" | "ACCEPTED" | "REJECTED" | "EXPIRED";

export interface BargainOffer {
  id: string;
  conversation_id: string;
  customer_id: string;
  status: BargainStatus;
  offered_total: number;
  counter_total: number | null;
  final_total: number | null;
  currency: string;
  created_at: string;
  updated_at: string;
  expires_at: string | null;
}
