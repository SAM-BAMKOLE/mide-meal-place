import { Suspense } from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MenuContent } from "./MenuContent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Menu - Mide's Meal Place",
  description: "Browse our authentic Nigerian menu featuring Jollof Rice, Egusi Soup, Pounded Yam, and more.",
};

export default function MenuPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<MenuSkeleton />}>
          <MenuContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function MenuSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="h-8 w-48 bg-muted animate-pulse rounded mb-8 mx-auto" />
      <div className="h-12 bg-muted animate-pulse rounded mb-6" style={{ width: "80%" }} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-video bg-muted animate-pulse rounded-xl" />
            <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
            <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
            <div className="h-10 w-full bg-muted animate-pulse rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}