import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rushayat — Jewelry, Beauty & Accessories",
  description: "Discover jewelry, beauty and accessories from Rushayat. Chat with us before you pay.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/rushayat-butterfly-favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/brand/rushayat-butterfly-favicon.svg",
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
