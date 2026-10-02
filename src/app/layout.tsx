import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Rushayat — Fashion, Beauty & Accessories",
    template: "%s | Rushayat",
  },
  description: "Discover jewelry, beauty and accessories from Rushayat. Browse, chat with us, agree clearly, then pay directly by bKash.",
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
    description: "Beautiful things, chosen with intention.",
    type: "website",
    images: [{ url: "/og-image-1200x630.png", width: 1200, height: 630, alt: "Rushayat" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rushayat — Fashion, Beauty & Accessories",
    description: "Beautiful things, chosen with intention.",
    images: ["/og-image-1200x630.png"],
  },
  other: {
    "theme-color": "#FFFDF9",
    "msapplication-config": "/browserconfig.xml",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
