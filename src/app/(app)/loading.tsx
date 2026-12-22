import { Skeleton } from "@/components/ui/skeleton";

export default function AsistenLoading() {
  return (
    <div aria-busy="true" className="flex min-h-0 flex-1 flex-col">
      <span className="sr-only" role="status">
        Memuat Asisten…
      </span>
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline px-3 md:px-4">
        <Skeleton className="h-5 w-36" />
      </div>
      <div className="mx-auto flex min-h-0 w-full max-w-[720px] flex-1 flex-col items-center justify-center gap-4 px-4">
        <Skeleton className="size-10 rounded-xl" />
        <Skeleton className="h-9 w-3/4 max-w-md" />
        <Skeleton className="h-4 w-2/3 max-w-sm" />
        <div className="mt-3 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Skeleton className="h-[76px]" />
          <Skeleton className="h-[76px]" />
          <Skeleton className="h-[76px]" />
          <Skeleton className="h-[76px]" />
        </div>
      </div>
      <div className="shrink-0 px-3 pb-3 pt-2 md:px-6">
        <div className="mx-auto w-full max-w-[700px]">
          <Skeleton className="h-[68px] rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
