import { Suspense } from "react"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { AdminLayout } from "./AdminLayout"
import { AdminDashboardContent } from "./AdminDashboardContent"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin Dashboard - Mide's Meal Place",
}

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <AdminLayout>
          <Suspense fallback={<AdminSkeleton />}>
            <AdminDashboardContent />
          </Suspense>
        </AdminLayout>
      </main>
      <Footer />
    </div>
  )
}

function AdminSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-4 w-64 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid gap-6 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-6">
            <div className="h-12 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-4 w-32 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="mt-8 h-64 animate-pulse rounded-lg bg-muted" />
    </div>
  )
}
