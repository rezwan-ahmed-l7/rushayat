import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rushayat",
  description: "Rushayat — Social Commerce Storefront & Admin System",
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
