"use client";

import * as React from "react";
import Link from "next/link";
import { BookMarked, ChevronDown, ChevronUp, Loader2, Trash2, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { cn, formatRelativeID } from "@/lib/utils";
import { CATEGORY_LABEL } from "@/lib/app-config";
import { listOfflineMaterials, removeOfflineMaterial, type OfflineMaterial } from "@/lib/offline";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";

/**
 * Lists materials saved in IndexedDB. Works without network access, so it is
 * reused on both `/pustaka/offline` and the precached `/offline` fallback page.
 */
export function OfflineLibrary({ fallback = false }: { fallback?: boolean }) {
  const [items, setItems] = React.useState<OfflineMaterial[] | null>(null);
  const [openSlug, setOpenSlug] = React.useState<string | null>(null);
  const [removing, setRemoving] = React.useState<string | null>(null);

  React.useEffect(() => {
    let alive = true;
    listOfflineMaterials().then((list) => {
      if (alive) setItems(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function remove(slug: string) {
    setRemoving(slug);
    try {
      await removeOfflineMaterial(slug);
      setItems((prev) => (prev ?? []).filter((m) => m.slug !== slug));
      setOpenSlug((cur) => (cur === slug ? null : cur));
      toast.success("Materi dihapus dari penyimpanan offline.");
    } catch {
      toast.error("Gagal menghapus materi offline.");
    } finally {
      setRemoving(null);
    }
  }

  if (items === null) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-fg-muted" role="status">
        <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
        Memuat materi offline…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-hairline-strong bg-surface px-5 py-10 text-center">
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-surface-raised text-fg-muted">
          <BookMarked className="size-5" aria-hidden />
        </div>
        <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Belum ada materi offline</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
          Buka sebuah materi di Pustaka lalu pilih <span className="font-medium text-fg-primary">Simpan offline</span>.
          Materi akan tersedia di perangkat ini meski tanpa koneksi internet.
        </p>
        {!fallback && (
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href="/pustaka">Jelajahi Pustaka</Link>
          </Button>
        )}
      </div>
    );
  }

  return (
    <ul className="divide-y divide-hairline overflow-hidden border border-hairline bg-surface shadow-card-sm rounded-xl">
      {items.map((m) => {
        const open = openSlug === m.slug;
        return (
          <li key={m.slug}>
            <div className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
              <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-soft-foreground">
                <BookMarked className="size-[18px]" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium text-fg-muted">
                  {CATEGORY_LABEL[m.category] ?? m.category} · disimpan {formatRelativeID(m.savedAt)}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenSlug(open ? null : m.slug)}
                  aria-expanded={open}
                  className="mt-0.5 flex w-full items-start justify-between gap-2 rounded-sm text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span className="min-w-0 break-words text-[15px] font-medium leading-snug tracking-[-0.01em] text-fg-primary transition-colors duration-120 hover:text-accent-link motion-reduce:transition-none">
                    {m.title}
                  </span>
                  {open ? (
                    <ChevronUp className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
                  ) : (
                    <ChevronDown className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
                  )}
                </button>
                {!open && m.summary && <p className="mt-0.5 line-clamp-2 text-sm text-fg-muted">{m.summary}</p>}
              </div>
            </div>

            {open && (
              <div className="border-t border-hairline bg-surface-raised/30 px-4 pb-4 pt-3.5 sm:px-5">
                <Markdown content={m.content} />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setOpenSlug(null)}>
                    Tutup bacaan
                  </Button>
                  {!fallback && (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/pustaka/${m.slug}`}>Buka halaman Pustaka</Link>
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => void remove(m.slug)}
                    disabled={removing === m.slug}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-danger-fg outline-none transition-colors duration-120 hover:bg-danger-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-55 motion-reduce:transition-none",
                      !fallback && "sm:ml-auto",
                    )}
                  >
                    <Trash2 className="size-4" aria-hidden />
                    Hapus dari offline
                  </button>
                </div>
              </div>
            )}
          </li>
        );
      })}
      {fallback && (
        <li className="flex items-start gap-2 px-4 py-3 text-[13px] text-fg-muted sm:px-5">
          <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Kamu sedang offline. Bacaan di atas tersimpan di perangkat ini; halaman lain akan tersedia setelah
            koneksi kembali.
          </span>
        </li>
      )}
    </ul>
  );
}
