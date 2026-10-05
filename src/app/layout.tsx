import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSocialLinks } from "@/lib/social/links";
import { SocialLinksProvider } from "@/components/shared/SocialLinksProvider";
import CustomerDataSync from "@/components/customer/CustomerDataSync";

/**
 * The site origin used to resolve relative URLs in metadata
 * (Open Graph images, twitter images, etc.). Replace the
 * production hostname before launch.
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://rushayat.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rushayat — Fashion, Beauty & Accessories",
    template: "%s | Rushayat",
  },
  description:
    "Discover jewelry, beauty and accessories from Rushayat. Browse, chat with us, agree clearly, then pay directly by bKash.",
  keywords: [
    "Rushayat",
    "jewelry",
    "beauty",
    "accessories",
    "bKash",
    "Bangladesh",
  ],
  applicationName: "Rushayat",
  authors: [{ name: "Rushayat" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Rushayat — Fashion, Beauty & Accessories",
    description: "Jewelry, beauty and accessories chosen with intention.",
    type: "website",
    locale: "en_BD",
    siteName: "Rushayat",
    images: [
      {
        url: "/og-image-1200x630.png",
        width: 1200,
        height: 630,
        alt: "Rushayat — Fashion, Beauty & Accessories",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rushayat — Fashion, Beauty & Accessories",
    description: "Jewelry, beauty and accessories chosen with intention.",
    images: ["/og-image-1200x630.png"],
  },
  other: {
    "theme-color": "#FFFDF9",
    "msapplication-config": "/browserconfig.xml",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFDF9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Fetch the admin-configured social destinations once at the
  // root layout so every page renders the same values and the
  // server-side Supabase client stays out of the client bundle.
  // The provider hands the values to client components via a
  // React Context — see `SocialLinksProvider`.
  const socialLinks = await getSocialLinks();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SocialLinksProvider value={socialLinks}>\n          <CustomerDataSync />\n          {children}\n        </SocialLinksProvider>
      </body>
    </html>
  );
}