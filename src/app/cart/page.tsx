import { Suspense } from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { CartPageContent } from "./CartPageContent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cart - Mide's Meal Place",
  description: "Review your order and proceed to checkout.",
};

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<CartSkeleton />}>
          <CartPageContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="h-8 w-48 bg-muted animate-pulse rounded mb-8" />
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex gap-4 p-4 bg-muted animate-pulse rounded-lg">
            <div className="w-16 h-16 rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded" />
              <div className="h-4 w-1/2 rounded" />
              <div className="h-10 w-24 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 h-64 bg-muted animate-pulse rounded-lg" />
    </div>
  );
}