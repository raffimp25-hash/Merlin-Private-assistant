import type { Metadata } from "next";
import { APP_NAME } from "@/lib/app-config";
import { OfflineLibrary } from "@/components/pustaka/offline-library";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <div className="min-h-dvh bg-canvas px-4 py-8 text-fg-primary sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <span className="text-[15px] font-semibold tracking-[-0.02em]">{APP_NAME.slice(0, 1)}</span>
          </span>
          <div>
            <h1 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.025em]">Kamu sedang offline</h1>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">
              Halaman ini tidak bisa dimuat tanpa koneksi internet. Materi Pustaka yang sudah kamu simpan tetap
              tersedia di bawah ini; halaman lain akan terbuka lagi setelah koneksi kembali.
            </p>
          </div>
        </div>
        <OfflineLibrary fallback />
        <p className="mt-6 text-center text-[12px] text-fg-subtle">
          Coba buka lagi setelah tersambung ke internet.
        </p>
      </div>
    </div>
  );
}
