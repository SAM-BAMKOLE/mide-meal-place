import type { Metadata } from "next";
import { formatOrderNumber } from "@/lib/orders";
import { OrderTrackingClient } from "./OrderTrackingClient";

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Order ${formatOrderNumber(id)}`, robots: { index: false } };
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { id } = await params;
  return <OrderTrackingClient orderId={id} />;
}
