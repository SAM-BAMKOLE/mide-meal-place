import { Suspense } from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { CheckoutForm } from "./CheckoutForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout - Mide's Meal Place",
  description: "Complete your order with secure payment.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<CheckoutSkeleton />}>
          <CheckoutForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="h-8 w-48 bg-muted animate-pulse rounded mb-8" />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded" style={{ width: "80%" }} />
          ))}
        </div>
        <div className="lg:col-span-1">
          <div className="h-96 bg-muted animate-pulse rounded-lg sticky top-24" />
        </div>
      </div>
    </div>
  );
}