import { Suspense } from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrderTrackingClient } from "./OrderTrackingClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Order #${id.slice(0, 8)} - Mide's Meal Place`,
    description: `Track your order #${id.slice(0, 8)}`,
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<OrderSkeleton />}>
          <OrderTrackingClient orderId={id} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function OrderSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="h-8 w-64 bg-muted animate-pulse rounded mb-8" />
      <div className="space-y-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="w-12 h-12 bg-muted animate-pulse rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}