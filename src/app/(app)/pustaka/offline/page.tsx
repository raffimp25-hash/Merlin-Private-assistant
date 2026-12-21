import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OfflineLibrary } from "@/components/pustaka/offline-library";

export const metadata: Metadata = { title: "Pustaka offline" };

export default function PustakaOfflinePage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col pb-4">
      <div className="mb-3">
        <Link
          href="/pustaka"
          className="-ml-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
        >
          <ArrowLeft className="size-[18px]" aria-hidden />
          Pustaka
        </Link>
      </div>
      <h1 className="font-display text-[26px] font-extrabold leading-[1.05] tracking-[-0.03em] md:text-[30px]">Pustaka offline</h1>
      <p className="mb-5 mt-1 max-w-prose text-sm leading-relaxed text-fg-muted">
        Materi yang kamu simpan di perangkat ini. Tetap bisa dibaca tanpa koneksi internet, termasuk lewat
        halaman cadangan saat offline.
      </p>
      <OfflineLibrary />
    </div>
  );
}
