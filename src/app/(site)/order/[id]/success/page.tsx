import type { Metadata } from "next";
import { OrderSuccessClient } from "./OrderSuccessClient";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

interface OrderSuccessPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { id } = await params;
  return <OrderSuccessClient orderId={id} />;
}
