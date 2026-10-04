import type { Metadata } from "next";
import CartPageContent from "@/components/cart/CartPageContent";

export const metadata: Metadata = {
  title: "Your bag",
  description:
    "Review the pieces in your Rushayat bag before you start a conversation or head to checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return <CartPageContent />;
}
