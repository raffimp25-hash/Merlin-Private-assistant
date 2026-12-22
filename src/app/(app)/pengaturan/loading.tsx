import { Skeleton } from "@/components/ui/skeleton";

export default function PengaturanLoading() {
  return (
    <div aria-busy="true" className="px-4 pb-8 pt-5 md:px-8 md:pt-6">
      <span className="sr-only" role="status">
        Memuat Pengaturan…
      </span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-6 space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-hairline bg-surface px-5">
            <Skeleton className="mt-4 h-5 w-32" />
            <div className="mt-3 divide-y divide-hairline">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3.5 w-64 max-w-full" />
                  </div>
                  <Skeleton className="h-10 w-36 shrink-0 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
