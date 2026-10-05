import Link from "next/link";
import { getAdminDashboardStats } from "@/lib/admin/dashboard";

export const dynamic = "force-dynamic";

function money(value: number | null) {
  return value === null ? "Unavailable" : "৳" + value.toLocaleString("en-BD", { maximumFractionDigits: 2 });
}

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();
  const metrics = [
    ["Today's sales", money(stats.todaySales)],
    ["This month's sales", money(stats.monthSales)],
    ["Total orders", stats.totalOrders],
    ["Pending payments", stats.pendingPayments],
    ["Processing", stats.processingOrders],
    ["Out for delivery", stats.outForDelivery],
    ["Delivered", stats.deliveredOrders],
    ["Pending bargains", stats.pendingBargains],
    ["Product requests", stats.productRequests],
    ["Unread notifications", stats.unreadNotifications],
  ];

  return (
    <section className="admin-dashboard" aria-labelledby="admin-dashboard-title">
      <header className="admin-dashboard__head">
        <div><p className="admin-dashboard__eyebrow">Operations</p><h2 id="admin-dashboard-title">Rushayat overview</h2><p>Live operational metrics from the database. No mock numbers are shown.</p></div>
        <Link href="/admin/settings" className="btn btn-secondary">Settings</Link>
      </header>
      <div className="admin-dashboard__grid">
        {metrics.map(([label, value]) => (
          <article key={label} className="admin-dashboard__card"><p>{label}</p><strong>{value}</strong></article>
        ))}
      </div>
    </section>
  );
}
