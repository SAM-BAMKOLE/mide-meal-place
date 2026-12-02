import { Suspense } from "react";
import { AdminDashboardContent } from "./AdminDashboardContent";

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="mt-8 h-80 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
