import { Skeleton } from '../ui/Skeleton'
/**
 * Shown while a code-split module loads. Rendered inside the shell's padded
 * content area, so it carries no page container of its own.
 */
export function RouteFallback() {
  return (
    <div className="w-full" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-8 w-64" />
      <Skeleton className="mt-2.5 h-3.5 w-96 max-w-full" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-3xl border border-line bg-white p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-4 h-7 w-28" />
            <Skeleton className="mt-4 h-9 w-full" />
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-line bg-white p-5 lg:col-span-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-5 h-[240px] w-full" />
        </div>
        <div className="rounded-3xl border border-line bg-white p-5">
          <Skeleton className="h-4 w-32" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
