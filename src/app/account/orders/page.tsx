import type { Metadata } from "next";
import OrderHistoryContent from "@/components/account/OrderHistoryContent";

export const metadata: Metadata = {
  title: "Order history",
  description: "View your Rushayat order history.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OrderHistoryPage() {
  return <OrderHistoryContent />;
}