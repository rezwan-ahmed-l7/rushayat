import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

const sections = ["Products","Categories","Orders","Customers","Conversations","Payments","Shipments","Bargains","Notifications","Analytics"] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireAdmin();
  if (!access.ok) redirect("/");

  return (
    <div className="admin-shell">
      <header className="admin-shell__header">
        <div><p className="admin-shell__eyebrow">Rushayat</p><h1 className="admin-shell__title">Admin</h1></div>
        <Link href="/" className="btn btn-secondary">Storefront</Link>
      </header>
      <nav className="admin-shell__nav" aria-label="Admin navigation">
        <Link href="/admin" className="admin-shell__nav-link">Overview</Link>
        {sections.map((label) => (
          <span key={label} className="admin-shell__nav-link admin-shell__nav-link--disabled" aria-disabled="true">{label}</span>
        ))}
        <Link href="/admin/settings" className="admin-shell__nav-link">Settings</Link>
      </nav>
      <main className="admin-shell__content">{children}</main>
    </div>
  );
}
