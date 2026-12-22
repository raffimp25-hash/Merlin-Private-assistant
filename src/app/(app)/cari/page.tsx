import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchClient } from "@/components/search/search-client";

export const metadata: Metadata = { title: "Cari" };

function CariFallback() {
  return (
    <div className="flex flex-1 flex-col" aria-busy="true" aria-label="Memuat pencarian">
      <div className="mb-4 space-y-2">
        <div className="merlin-skeleton h-9 w-24" />
        <div className="merlin-skeleton h-4 w-72 max-w-full" />
      </div>
      <div className="merlin-skeleton h-11 w-full rounded-xl" />
      <div className="mt-4 flex gap-2">
        <div className="merlin-skeleton h-9 w-24 rounded-lg" />
        <div className="merlin-skeleton h-9 w-24 rounded-lg" />
        <div className="merlin-skeleton h-9 w-24 rounded-lg" />
      </div>
    </div>
  );
}

export default function CariPage() {
  return (
    <Suspense fallback={<CariFallback />}>
      <SearchClient />
    </Suspense>
  );
}
