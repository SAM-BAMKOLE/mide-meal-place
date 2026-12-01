import { Suspense } from "react"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { AdminLayout } from "@/app/admin/AdminLayout"
import { AdminCategoriesContent } from "./CategoriesContent"

export default function AdminCategoriesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <AdminLayout>
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-8">
                <div className="h-96 animate-pulse rounded-lg bg-muted" />
              </div>
            }
          >
            <AdminCategoriesContent />
          </Suspense>
        </AdminLayout>
      </main>
      <Footer />
    </div>
  )
}
