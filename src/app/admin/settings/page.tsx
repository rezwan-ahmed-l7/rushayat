import Link from "next/link";
import { getSocialSettings, isCurrentUserAdmin } from "@/lib/services/social-settings";
import SocialSettingsForm from "./SocialSettingsForm";
import Icon from "@/components/shared/Icon";

/**
 * Admin Settings — Social section.
 *
 * Server Component. Performs the authorization check before
 * rendering the form. The DB-level RLS policy is the final
 * security boundary (the service layer still re-validates), but
 * the page also redirects unauthorized visitors to the storefront
 * so they never see the form.
 *
 * If the database isn't connected yet, the page still renders the
 * form so the admin can verify the UI works against the local
 * Supabase. The service layer surfaces a friendly error if the
 * underlying API call fails.
 */
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Settings — Rushayat",
};

export default async function AdminSettingsPage() {
  const authorized = await isCurrentUserAdmin();
  if (!authorized) {
    return (
      <main className="admin-settings admin-settings--denied" aria-label="Admin settings">
        <div className="site-shell admin-settings-shell">
          <header className="admin-settings-head">
            <p className="admin-settings-eyebrow">Admin Settings</p>
            <h1 className="admin-settings-title">Social destinations</h1>
          </header>
          <section className="admin-settings-card">
            <Icon name="shield" size={28} aria-hidden={true} />
            <h2>Authorized admins only</h2>
            <p>
              Sign in with an authorized Rushayat admin account to
              update the social destinations.
            </p>
            <Link href="/" className="btn btn-secondary">
              Back to storefront
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const settings = await getSocialSettings();

  return (
    <main className="admin-settings" aria-label="Admin settings">
      <div className="site-shell admin-settings-shell">
        <header className="admin-settings-head">
          <p className="admin-settings-eyebrow">Admin Settings</p>
          <h1 className="admin-settings-title">Social destinations</h1>
          <p className="admin-settings-lede">
            Configure the destinations the public Rushayat footer and
            homepage Instagram strip use. Each channel can be left
            empty if it is not yet verified.
          </p>
        </header>

        <SocialSettingsForm initial={settings} />
      </div>
    </main>
  );
}