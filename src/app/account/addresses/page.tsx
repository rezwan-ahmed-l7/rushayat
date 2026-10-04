import type { Metadata } from "next";
import AddressesContent from "@/components/account/AddressesContent";

export const metadata: Metadata = {
  title: "Addresses",
  description: "Manage your saved Rushayat delivery addresses.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AddressesPage() {
  return <AddressesContent />;
}