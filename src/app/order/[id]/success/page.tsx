import { Suspense } from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrderSuccessClient } from "./OrderSuccessClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface OrderSuccessPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OrderSuccessPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Order Confirmed - Mide's Meal Place`,
    description: `Your order #${id.slice(0, 8)} has been confirmed`,
  };
}

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<SuccessSkeleton />}>
          <OrderSuccessClient orderId={id} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function SuccessSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 w-20 h-20 bg-muted animate-pulse rounded-full" />
        <div className="h-8 w-64 bg-muted animate-pulse rounded mx-auto mb-2" />
        <div className="h-4 w-80 bg-muted animate-pulse rounded mx-auto" />
      </div>
      <div className="grid gap-6">
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
      </div>
    </div>
  );
}