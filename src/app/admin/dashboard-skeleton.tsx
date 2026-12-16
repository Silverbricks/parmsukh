/** Placeholder while the dashboard counts its figures (CMS Phase 0 verification: loading state). Kept inside the dashboard
 * page: a segment-wide loading.tsx held admin form buttons on "Saving…" after server actions. */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" data-testid="admin-loading">
      <div className="h-9 w-72 animate-pulse rounded bg-ivory-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="card h-24 animate-pulse bg-ivory-100" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card h-48 animate-pulse bg-ivory-100" />
        <div className="card h-48 animate-pulse bg-ivory-100" />
      </div>
    </div>
  );
}
