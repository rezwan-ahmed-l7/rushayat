import type { Metadata } from "next";
import OrderDetailContent from "@/components/account/OrderDetailContent";

export const metadata: Metadata = {
  title: "Order detail",
  description: "View the progress and details of your Rushayat order.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return <OrderDetailContent orderNumber={orderNumber} />;
}