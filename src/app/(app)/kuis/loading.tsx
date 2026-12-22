import { Skeleton } from "@/components/ui/skeleton";

export default function KuisLoading() {
  return (
    <div aria-busy="true" className="flex min-h-0 flex-1">
      <span className="sr-only" role="status">
        Memuat Kuis…
      </span>
      <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-5 md:px-8 md:pt-6">
        <div className="space-y-2 border-b border-hairline pb-5">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-5 h-11 w-full rounded-lg" />
            <Skeleton className="mt-4 h-11 w-full rounded-lg" />
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Skeleton className="h-11 rounded-lg" />
              <Skeleton className="h-11 rounded-lg" />
            </div>
            <Skeleton className="mt-5 h-12 w-40 rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
