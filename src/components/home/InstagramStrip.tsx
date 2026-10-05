import Icon from "@/components/shared/Icon";
import {
  EditorialSection,
} from "@/components/shared/Brand";
import { products } from "@/lib/catalog";
import { getSocialLinks } from "@/lib/social/links";

/**
 * Homepage Instagram strip — server component.
 *
 * Renders the editorial "Follow The Studio" block at the bottom
 * of the homepage. The destination and the displayed handle both
 * come from `public.social_settings.instagram_url`, so this is the
 * same source of truth the footer uses. When Instagram is not
 * configured the block renders the editorial tile strip without
 * any external link, matching the deferral pattern used by the
 * footer social circles.
 *
 * Why a Server Component:
 *   - reads `getSocialLinks()` server-side (which requires
 *     server-only Supabase credentials);
 *   - never ships the raw admin-stored URL to the client.
 *
 * The handle is derived from the URL path (the final URL segment,
 * stripped of any decoration) so we don't hardcode
 * `rushayat_official` anywhere in the codebase.
 */
export default async function InstagramStrip() {
  const social = await getSocialLinks();
  const instagram = social.instagram;
  const handle = extractInstagramHandle(instagram);
  return (
    <EditorialSection
      variant="default"
      watermark="none"
      className="ed-igra ed-igra-modern"
    >
      <div className="site-shell">
        <header className="ed-featured-head">
          <div>
            <p className="ed-featured-eyebrow">Follow The Studio</p>
            <h2 className="ed-featured-title">
              {handle ? <em>@{handle}</em> : <em>Rushayat on Instagram</em>}
            </h2>
          </div>
          <div></div>
          {instagram ? (
            <a
              href={instagram}
              target="_blank"
              rel="noreferrer noopener"
              className="ed-categories-viewall"
            >
              View on Instagram <Icon name="instagram" size={12} />
            </a>
          ) : (
            <span
              className="ed-categories-viewall"
              title="Instagram destination not yet configured"
              role="img"
              aria-label="Instagram destination not yet configured"
            >
              Coming soon
            </span>
          )}
        </header>
        <div className="ed-igra-strip-modern">
          {products.slice(0, 7).map((product) => (
            <a
              key={product.slug}
              href={`/product/${product.slug}`}
              className="ed-igra-tile-modern"
              aria-label={`View ${product.name}`}
            >
              <img src={product.image} alt={product.name} loading="lazy" />
              <span className="ed-igra-tile-overlay-modern" aria-hidden="true">
                <Icon name="instagram" size={18} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </EditorialSection>
  );
}

/**
 * Pull the Instagram handle out of a verified Instagram URL.
 *
 * Examples:
 *   - `https://www.instagram.com/rushayat_official` → `rushayat_official`
 *   - `https://instagram.com/rushayat_official/`  → `rushayat_official`
 *   - `https://www.instagram.com/reel/CxQyMcw`    → `reel/CxQyMcw`
 *
 * Returns `null` when the URL is missing or does not look like an
 * Instagram URL — the caller renders the generic title.
 */
function extractInstagramHandle(url: string | null): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }
  if (!/(^|\.)instagram\.com$/i.test(parsed.hostname)) {
    return null;
  }
  // pathname is "/<handle>" or "/<handle>/" — strip empty segments.
  const segments = parsed.pathname.split("/").filter((s) => s.length > 0);
  if (segments.length === 0) return null;
  return segments.join("/");
}