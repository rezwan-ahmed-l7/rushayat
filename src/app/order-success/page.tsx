import type { Metadata } from "next";
import OrderSuccessPageContent from "@/components/checkout/OrderSuccessPageContent";

export const metadata: Metadata = {
  title: "Order received",
  description:
    "Your order has been received. Rushayat will confirm payment and start processing.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OrderSuccessPage() {
  return <OrderSuccessPageContent />;
}