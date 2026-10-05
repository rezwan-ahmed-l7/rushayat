import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";

export interface AdminDashboardStats {
  todaySales: number | null;
  monthSales: number | null;
  totalOrders: number | null;
  pendingPayments: number | null;
  processingOrders: number | null;
  outForDelivery: number | null;
  deliveredOrders: number | null;
  pendingBargains: number | null;
  productRequests: number | null;
  unreadNotifications: number | null;
}

async function count(supabase: Awaited<ReturnType<typeof createClient>>, table: string, filters: Array<[string, string]> = []) {
  let query = supabase.from(table).select("id", { count: "exact", head: true });
  for (const [column, value] of filters) query = query.eq(column, value);
  const { count: total, error } = await query;
  return error ? null : (total ?? 0);
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const access = await requireAdmin();
  if (!access.ok) throw new Error("Admin access required.");

  const supabase = await createClient();
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const sales = async (from: string) => {
    const { data, error } = await supabase.from("orders").select("final_amount").gte("created_at", from).neq("status", "CANCELLED");
    if (error) return null;
    return (data ?? []).reduce((sum, row) => sum + Number(row.final_amount ?? 0), 0);
  };

  const [todaySales, monthSales, totalOrders, pendingPayments, processingOrders, outForDelivery, deliveredOrders, pendingBargains, productRequests, unreadNotifications] =
    await Promise.all([
      sales(startOfDay),
      sales(startOfMonth),
      count(supabase, "orders"),
      count(supabase, "payments", [["payment_status", "SUBMITTED"]]),
      count(supabase, "orders", [["status", "PROCESSING"]]),
      count(supabase, "shipments", [["shipment_status", "OUT_FOR_DELIVERY"]]),
      count(supabase, "orders", [["status", "DELIVERED"]]),
      count(supabase, "offers", [["status", "PENDING"]]),
      count(supabase, "product_requests", [["status", "REQUESTED"]]),
      count(supabase, "notifications", [["recipient_type", "ADMIN"], ["is_read", "false"]]),
    ]);

  return { todaySales, monthSales, totalOrders, pendingPayments, processingOrders, outForDelivery, deliveredOrders, pendingBargains, productRequests, unreadNotifications };
}
