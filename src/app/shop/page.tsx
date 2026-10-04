import type { Metadata } from "next";
import ShopPageContent from "@/components/shop/ShopPageContent";

export const metadata: Metadata = {
  title: "Shop the collection",
  description:
    "Browse the Rushayat edit of jewelry, beauty and accessories. Filter by category, price and sort by newest, most loved or featured.",
  alternates: {
    canonical: "/shop",
  },
};

export default function ShopPage() {
  return <ShopPageContent />;
}
