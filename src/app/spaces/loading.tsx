export default function Loading() {
  return (
    <div className="container-page py-8" role="status" aria-label="Loading spaces">
      <div className="mb-5 h-9 w-56 animate-pulse rounded-lg bg-slate-100" />
      <div className="mb-8 h-16 animate-pulse rounded-2xl bg-slate-100" />
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div className="hidden h-96 animate-pulse rounded-2xl bg-slate-100 lg:block" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-[4/3] animate-pulse bg-slate-100" />
              <div className="space-y-2 p-4"><div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" /><div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" /><div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" /></div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading spaces…</span>
    </div>
  );
}
