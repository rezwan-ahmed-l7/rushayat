import type { Metadata } from "next";
import AccountDashboardContent from "@/components/account/AccountDashboardContent";

export const metadata: Metadata = {
  title: "My account",
  description: "Manage your orders, addresses and wishlist at Rushayat.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountPage() {
  return <AccountDashboardContent />;
}