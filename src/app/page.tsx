import HomePageContent from "@/components/home/HomePageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Made to Shine — Rushayat",
  description:
    "Rushayat is a curated edit of jewelry, beauty and accessories from Bangladesh. Browse, ask freely, then confirm before you pay.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return <HomePageContent />;
}
