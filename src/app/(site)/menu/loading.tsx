export default function MenuLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-busy="true">
      <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="mt-8 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-muted" />
        ))}
      </div>
      <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
