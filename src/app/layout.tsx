import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rushayat — Jewelry, Beauty & Accessories",
  description: "Discover jewelry, beauty and accessories from Rushayat. Chat with us before you pay.",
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
