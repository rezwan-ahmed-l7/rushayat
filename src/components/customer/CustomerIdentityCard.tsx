"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/shared/Icon";
import { ensureCustomerProfileAction, type CustomerProfile } from "@/lib/customer/actions";

export default function CustomerIdentityCard() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    ensureCustomerProfileAction()
      .then((result) => {
        if (active && result.ok) setProfile(result.profile);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const name = profile?.full_name || "Rushayat customer";

  return (
    <article className="ed-account-profile" id="account-overview">
      <div className="ed-account-profile-avatar" aria-hidden="true">
        <span className="ed-account-profile-avatar-fallback">
          {name.slice(0, 1).toUpperCase()}
        </span>
      </div>
      <div className="ed-account-profile-body">
        <span className="ed-account-profile-eyebrow">Signed in</span>
        <h2>{loading ? "Loading…" : <>{name.split(" ")[0]} <em>{name.split(" ").slice(1).join(" ")}</em></>}</h2>
        <ul className="ed-account-profile-meta">
          {profile?.email ? (
            <li><Icon name="info" size={11} aria-hidden /><span>{profile.email}</span></li>
          ) : null}
          {profile?.phone ? (
            <li><Icon name="user" size={11} aria-hidden /><span>{profile.phone}</span></li>
          ) : null}
          {profile ? (
            <li><Icon name="shield" size={11} aria-hidden /><span>Google account connected</span></li>
          ) : null}
        </ul>
      </div>
      <div className="ed-account-profile-cta">
        <Link href="/auth/logout?next=/" className="btn btn-secondary">
          <Icon name="arrow" size={12} /> Sign out
        </Link>
      </div>
    </article>
  );
}
