import type { Metadata } from "next";
import "./globals.css";
import "./ui-polish.css";

export const metadata: Metadata = {
  title: {
    default: "Rushayat — Jewelry, Beauty & Accessories",
    template: "%s — Rushayat",
  },
  description:
    "Discover jewelry, beauty and accessories from Rushayat. Chat with us before you pay.",
  icons: {
    icon: "/brand/butterfly.svg",
    shortcut: "/brand/butterfly.svg",
    apple: "/brand/butterfly.svg",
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
