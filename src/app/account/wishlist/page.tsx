import type { Metadata } from "next";
import WishlistContent from "@/components/account/WishlistContent";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved Rushayat pieces.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WishlistPage() {
  return <WishlistContent />;
}