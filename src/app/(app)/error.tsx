"use client";

import * as React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-danger-bg text-danger-fg">
        <AlertTriangle className="size-5" aria-hidden />
      </span>
      <h1 className="text-[18px] font-semibold tracking-[-0.015em]">Halaman gagal dimuat</h1>
      <p className="text-sm leading-relaxed text-fg-muted">
        Terjadi gangguan saat memuat halaman ini. Data yang sudah tersimpan tetap aman — coba muat ulang.
      </p>
      <div className="mt-2 flex gap-2">
        <Button type="button" onClick={() => reset()}>
          <RotateCcw aria-hidden />
          Muat ulang
        </Button>
        <Button type="button" variant="outline" onClick={() => window.location.reload()}>
          Segarkan halaman
        </Button>
      </div>
    </div>
  );
}
