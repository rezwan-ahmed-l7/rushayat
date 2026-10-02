import OrderDetailContent from "@/components/account/OrderDetailContent";

export const metadata = {
  title: "Order detail — Rushayat",
  description: "View the progress and details of your Rushayat order.",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return <OrderDetailContent orderNumber={orderNumber} />;
}