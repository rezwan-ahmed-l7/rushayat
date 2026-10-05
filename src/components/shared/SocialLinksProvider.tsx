"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SocialLinks } from "@/lib/social/links";

/**
 * Client-side accessor for the storefront social destinations.
 *
 * The actual values are produced by the server-side
 * `getSocialLinks()` helper (which reads `public.social_settings`)
 * and handed to the provider in the root server layout. Components
 * inside Client Components can then subscribe via `useSocialLinks`
 * without bundling any server-only modules.
 */

const SocialLinksContext = createContext<SocialLinks | null>(null);

export function SocialLinksProvider({
  value,
  children,
}: {
  value: SocialLinks;
  children: ReactNode;
}) {
  return (
    <SocialLinksContext.Provider value={value}>
      {children}
    </SocialLinksContext.Provider>
  );
}

export function useSocialLinks(): SocialLinks {
  return (
    useContext(SocialLinksContext) ?? {
      facebook: null,
      instagram: null,
      whatsapp: null,
    }
  );
}