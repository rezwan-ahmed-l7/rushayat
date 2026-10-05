import type { Metadata } from "next";
import CartPageContent from "@/components/cart/CartPageContent";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { getOrCreateActiveCart } from "@/lib/cart/server";

export const metadata: Metadata = {
  title: "Your bag",
  description:
    "Review the pieces in your Rushayat bag before you start a conversation or head to checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CartPage() {
  const user = await getAuthenticatedUser();
  const initialCart = user ? await getOrCreateActiveCart() : null;
  return <CartPageContent initialCart={initialCart} />;
}
