import type { Metadata } from "next";
import CartPageContent from "@/components/cart/CartPageContent";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { getOrCreateActiveCart } from "@/lib/cart/server";
import { getStorefrontCatalog } from "@/lib/catalog/storefront";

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
  const catalog = user ? await getStorefrontCatalog() : null;
  return <CartPageContent initialCart={initialCart} initialProducts={catalog?.products ?? []} />;
}
