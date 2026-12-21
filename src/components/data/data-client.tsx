"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  BookMarked,
  Bookmark,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  MoreHorizontal,
  NotebookPen,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatRelativeID } from "@/lib/utils";
import { formatNumberId } from "@/lib/format";
import { extractPlainPreview } from "@/lib/preview/extractPlainPreview";
import type { Entry, EntryKind } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { ConfirmDialog } from "@/components/ui/dialog";

type FilterKind = "all" | EntryKind;

const KIND_TABS: { value: FilterKind; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "note", label: "Catatan" },
  { value: "journal", label: "Jurnal" },
  { value: "bookmark", label: "Bookmark" },
];

const KIND_LABEL: Record<EntryKind, string> = {
  note: "Catatan",
  journal: "Jurnal",
  bookmark: "Bookmark",
};

function kindIcon(kind: EntryKind) {
  if (kind === "journal") return NotebookPen;
  if (kind === "bookmark") return Bookmark;
  return FileText;
}

function entryHref(e: Pick<Entry, "id" | "kind">) {
  return e.kind === "bookmark" ? `/data/bookmarks/${e.id}` : `/data/notes/${e.id}`;
}

function hostOf(url: string | null) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function displayTitle(e: Entry) {
  if (e.title.trim()) return e.title.trim();
  if (e.kind === "bookmark" && e.url) return hostOf(e.url) ?? "Bookmark tanpa judul";
  return e.kind === "journal" ? "Jurnal tanpa judul" : "Catatan tanpa judul";
}

function kindNoun(kind: EntryKind) {
  return kind === "journal" ? "Jurnal" : kind === "bookmark" ? "Bookmark" : "Catatan";
}

interface ListResponse {
  items: Entry[];
  nextCursor: string | null;
}

function SkeletonBox({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-surface-raised motion-reduce:animate-none", className)} />;
}

export function DataClient() {
  const router = useRouter();
  const [kind, setKind] = React.useState<FilterKind>("all");
  const [archived, setArchived] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  const [items, setItems] = React.useState<Entry[] | null>(null);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Entry | null>(null);
  const [menuId, setMenuId] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [archiveCount, setArchiveCount] = React.useState(0);
  const reqId = React.useRef(0);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const menuWrapRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Close the row action menu on outside click / Escape.
  React.useEffect(() => {
    if (!menuId) return;
    function onDown(ev: PointerEvent) {
      if (menuWrapRef.current && !menuWrapRef.current.contains(ev.target as Node)) setMenuId(null);
    }
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape") setMenuId(null);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuId]);

  const refreshArchiveCount = React.useCallback(async () => {
    try {
      const res = await fetch("/api/entries?archived=true&limit=100", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ListResponse;
      setArchiveCount(data.items.length);
    } catch {
      // non-critical
    }
  }, []);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshArchiveCount();
  }, [refreshArchiveCount]);

  const load = React.useCallback(
    async (opts: { cursor?: string | null; append?: boolean } = {}) => {
      const myReq = ++reqId.current;
      if (!opts.append) {
        setError(null);
        setItems((prev) => prev ?? null);
      }
      const params = new URLSearchParams();
      if (kind !== "all") params.set("kind", kind);
      params.set("archived", String(archived));
      if (debounced) params.set("q", debounced);
      params.set("limit", "30");
      if (opts.cursor) params.set("cursor", opts.cursor);
      try {
        const res = await fetch(`/api/entries?${params.toString()}`, { cache: "no-store" });
        if (myReq !== reqId.current) return;
        if (res.status === 401) {
          setError("Sesi berakhir. Silakan masuk lagi.");
          return;
        }
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as ListResponse;
        setItems((prev) => (opts.append && prev ? [...prev, ...data.items] : data.items));
        setNextCursor(data.nextCursor ?? null);
      } catch {
        if (myReq !== reqId.current) return;
        setError("Tidak dapat memuat data. Periksa koneksi internetmu.");
        setItems((prev) => prev ?? []);
      }
    },
    [kind, archived, debounced],
  );

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems((prev) => (prev === null ? prev : []));
    load();
  }, [load]);

  async function loadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    await load({ cursor: nextCursor, append: true });
    setLoadingMore(false);
  }

  async function setArchivedFlag(e: Entry, value: boolean, opts: { silent?: boolean } = {}) {
    setBusyId(e.id);
    try {
      const res = await fetch(`/api/entries/${e.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expected_version: e.version, archived: value }),
      });
      if (!res.ok) throw new Error("fail");
      const updated = (await res.json()) as { entry?: Entry };
      if (!opts.silent) {
        toast.success(value ? `'${displayTitle(e)}' dipindahkan ke Arsip.` : `'${displayTitle(e)}' dipulihkan.`);
      }
      return updated.entry ?? null;
    } catch {
      toast.error(value ? "Gagal mengarsipkan. Coba lagi." : "Gagal memulihkan. Coba lagi.");
      load();
      return null;
    } finally {
      setBusyId(null);
    }
  }

  /** Soft-delete from the main list: archives the entry and offers a 7s Undo. */
  async function softDelete(e: Entry) {
    setMenuId(null);
    const prevItems = items;
    setItems((list) => (list ?? []).filter((x) => x.id !== e.id));
    setArchiveCount((c) => c + 1);
    setBusyId(e.id);
    try {
      const res = await fetch(`/api/entries/${e.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expected_version: e.version, archived: true }),
      });
      if (!res.ok) throw new Error("fail");
      const updated = (await res.json()) as { entry?: Entry };
      const newVersion = updated.entry?.version ?? e.version + 1;
      setBusyId(null);
      const title = displayTitle(e);
      toast(`${kindNoun(e.kind)} '${title}' dihapus.`, {
        duration: 7000,
        action: {
          label: "Urungkan",
          onClick: () => {
            void (async () => {
              const restored = await setArchivedFlag({ ...e, version: newVersion }, false, { silent: true });
              if (restored) {
                setArchiveCount((c) => Math.max(0, c - 1));
                toast.success(`'${title}' dikembalikan.`);
                if (!archived) load();
              }
            })();
          },
        },
      });
    } catch {
      setBusyId(null);
      setArchiveCount((c) => Math.max(0, c - 1));
      setItems(prevItems);
      toast.error("Gagal menghapus. Coba lagi.");
    }
  }

  async function restoreFromArchive(e: Entry) {
    setMenuId(null);
    setItems((list) => (list ?? []).filter((x) => x.id !== e.id));
    setArchiveCount((c) => Math.max(0, c - 1));
    const restored = await setArchivedFlag(e, false);
    if (!restored) {
      setArchiveCount((c) => c + 1);
      load();
    }
  }

  async function confirmPermanentDelete() {
    const target = deleteTarget;
    if (!target) return;
    setDeleteTarget(null);
    setItems((list) => (list ?? []).filter((x) => x.id !== target.id));
    setArchiveCount((c) => Math.max(0, c - 1));
    try {
      const res = await fetch(`/api/entries/${target.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("fail");
      toast.success(`${kindNoun(target.kind)} '${displayTitle(target)}' dihapus permanen.`);
    } catch {
      toast.error("Gagal menghapus. Coba lagi.");
      load();
      void refreshArchiveCount();
    }
  }

  async function copyContent(e: Entry) {
    setMenuId(null);
    const text = e.content.trim() || e.url || "";
    try {
      await navigator.clipboard.writeText(text);
      toast.success(text ? "Isi catatan disalin." : "Tidak ada isi untuk disalin.");
    } catch {
      toast.error("Gagal menyalin isi catatan.");
    }
  }

  const loading = items === null;
  const isEmpty = items !== null && items.length === 0;
  const noFilters = kind === "all" && !archived && !debounced;
  const count = items?.length ?? 0;

  function newHref() {
    if (kind === "bookmark") return "/data/bookmarks/new";
    if (kind === "journal") return "/data/notes/new?kind=journal";
    return "/data/notes/new";
  }

  function resetFilters() {
    setSearch("");
    setKind("all");
    if (!archived) setArchived(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
      {/* Header: title + counter left, single primary CTA right */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow mb-2">Data // Catatan Pribadi</p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-display text-[32px] font-extrabold uppercase leading-[1.0] tracking-[-0.035em] md:text-[36px]">Data</h1>
            {!loading && (
              <span className="text-[13px] tabular-nums text-fg-muted" role="status" aria-live="polite">
                {formatNumberId(count)}
                {nextCursor ? "+" : ""} catatan
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-fg-muted">Catatan, jurnal, dan bookmark milikmu.</p>
        </div>
        <Button asChild className="h-9 shrink-0 px-4">
          <Link href={newHref()}>
            <Plus aria-hidden className="!size-4" />
            Catat
          </Link>
        </Button>
      </div>

      {/* Controls: underline tabs + search + archived ghost toggle */}
      <div className="mt-5 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <UnderlineTabs
            ariaLabel="Jenis data"
            value={kind}
            onChange={(v) => setKind(v)}
            options={KIND_TABS}
            className="min-w-0 flex-1"
          />
          <div className="flex items-center gap-2 sm:shrink-0">
            <div className="relative min-w-0 flex-1 sm:w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
              <Input
                ref={searchRef}
                type="search"
                inputMode="search"
                autoComplete="off"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Saring judul atau isi..."
                aria-label="Saring data"
                className="h-9 pl-9 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    searchRef.current?.focus();
                  }}
                  aria-label="Hapus saringan"
                  className="absolute right-1 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-fg-muted hover:bg-surface-raised hover:text-fg-primary"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setArchived((a) => !a);
                setMenuId(null);
              }}
              aria-pressed={archived}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
                archived
                  ? "bg-accent-soft text-accent-link"
                  : "text-fg-muted hover:bg-surface-raised hover:text-fg-primary",
              )}
            >
              <Archive className="size-4" aria-hidden />
              {archived ? "Kembali" : "Arsip"}
              {!archived && archiveCount > 0 && (
                <span className="tabular-nums text-[12px] text-fg-subtle">{formatNumberId(archiveCount)}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {archived && (
        <p className="mt-4 rounded-lg border border-hairline bg-surface-raised px-3 py-2 text-[13px] text-fg-muted">
          Menampilkan arsip. Pulihkan catatan untuk memunculkannya kembali, atau hapus permanen jika sudah tidak diperlukan.
        </p>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="mt-4 overflow-hidden glass-panel rounded-2xl" aria-busy="true" aria-label="Memuat data">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3.5 border-b border-hairline px-5 py-4 last:border-b-0">
              <SkeletonBox className="size-8 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBox className="h-4 w-1/2" />
                <SkeletonBox className="h-3 w-full" />
                <SkeletonBox className="h-3 w-2/3" />
                <SkeletonBox className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && items && items.length === 0 && (
        <div className="mt-4 glass-panel rounded-2xl p-6 text-center">
          <p className="text-sm text-fg-primary">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => load()}>
            <RotateCcw aria-hidden />
            Coba lagi
          </Button>
        </div>
      )}

      {/* Empty states */}
      {!loading && isEmpty && !error && (
        <div className="mt-4 flex flex-col items-center glass-panel rounded-2xl px-5 py-14 text-center">
          {noFilters ? (
            <>
              <div className="mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
                <NotebookPen className="size-5" aria-hidden />
              </div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Belum ada catatan</h2>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
                Belum ada catatan. Simpan ringkasan, rumus, atau bookmark pertamamu di sini.
              </p>
              <Button asChild className="mt-5">
                <Link href="/data/notes/new">
                  <Plus aria-hidden />
                  Buat catatan
                </Link>
              </Button>
            </>
          ) : archived && !debounced && kind === "all" ? (
            <>
              <div className="mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
                <Archive className="size-5" aria-hidden />
              </div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Arsip kosong</h2>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
                Catatan yang kamu arsipkan atau hapus akan muncul di sini.
              </p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setArchived(false)}>
                Kembali ke semua catatan
              </Button>
            </>
          ) : (
            <>
              <div className="mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
                <SearchX className="size-5" aria-hidden />
              </div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Tidak ada yang cocok</h2>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
                {debounced
                  ? `Tidak ditemukan data untuk “${debounced}” dengan filter ini.`
                  : "Belum ada data untuk filter ini."}
              </p>
              <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
                <RotateCcw aria-hidden />
                Reset filter
              </Button>
            </>
          )}
        </div>
      )}

      {/* Grouped list */}
      {!loading && items && items.length > 0 && (
        <>
          <div
            role="list"
            aria-label={archived ? "Daftar arsip" : "Daftar data"}
            className={cn(
              "mt-4 overflow-visible glass-panel rounded-2xl", // groups rows; menu popover needs to escape overflow
            )}
          >
            {items.map((e, idx) => {
              const Icon = kindIcon(e.kind);
              const host = hostOf(e.url);
              const preview = extractPlainPreview(e.content, 180);
              const extraTags = Math.max(0, e.tags.length - 3);
              const isBusy = busyId === e.id;
              const menuOpen = menuId === e.id;
              const isLast = idx === items.length - 1;
              return (
                <div
                  key={e.id}
                  role="listitem"
                  className={cn(
                    "group relative flex items-start gap-3 px-4 py-4 transition-opacity duration-150 first:rounded-t-[11px] last:rounded-b-[11px] sm:gap-3.5 sm:px-5",
                    !isLast && "border-b border-hairline",
                    "hover:bg-surface-raised/70 focus-within:bg-surface-raised/40",
                    isBusy && "pointer-events-none opacity-50",
                  )}
                >
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-raised text-fg-secondary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Link
                        href={entryHref(e)}
                        className="line-clamp-1 min-w-0 break-words text-[15px] font-medium leading-snug tracking-[-0.01em] text-fg-primary outline-none after:absolute after:inset-0 after:content-[''] hover:text-accent-link focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-focus-ring"
                      >
                        {displayTitle(e)}
                      </Link>
                      <span className="shrink-0 text-[12px] text-fg-subtle">{KIND_LABEL[e.kind]}</span>
                    </div>
                    {preview ? (
                      <p className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed text-fg-muted">{preview}</p>
                    ) : (
                      <p className="mt-1 text-[13px] italic leading-relaxed text-fg-subtle">Belum ada ringkasan teks.</p>
                    )}
                    {(e.kind === "bookmark" || (e.content.trim() && preview)) && host && (
                      <p className="mt-1 inline-flex max-w-full items-center gap-1.5 text-[12px] text-fg-muted">
                        <BookMarked className="size-3.5 shrink-0" aria-hidden />
                        <span className="truncate">{host}</span>
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-fg-subtle">
                      <span>{formatRelativeID(e.updated_at)}</span>
                      {e.tags.slice(0, 3).map((t) => (
                        <React.Fragment key={t}>
                          <span aria-hidden>·</span>
                          <span className="truncate">#{t}</span>
                        </React.Fragment>
                      ))}
                      {extraTags > 0 && <span className="tabular-nums">+{extraTags}</span>}
                    </div>
                  </div>

                  {/* Row actions */}
                  <div className="relative z-10 flex shrink-0 items-center gap-0.5">
                    {archived ? (
                      <button
                        type="button"
                        onClick={() => void restoreFromArchive(e)}
                        aria-label={`Pulihkan ${displayTitle(e)}`}
                        title="Pulihkan"
                        className="inline-flex size-11 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-150 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:size-9"
                      >
                        <RotateCcw className="size-4" aria-hidden />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void softDelete(e)}
                        aria-label={`Arsipkan ${displayTitle(e)}`}
                        title="Arsipkan"
                        className="inline-flex size-11 items-center justify-center rounded-full text-fg-muted outline-none transition-[color,background-color,opacity] duration-150 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none md:size-9 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 md:focus-visible:opacity-100"
                      >
                        <Archive className="size-4" aria-hidden />
                      </button>
                    )}
                    <div
                      className="relative"
                      ref={(el) => {
                        if (menuOpen) menuWrapRef.current = el;
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setMenuId(menuOpen ? null : e.id)}
                        aria-label={`Aksi lain untuk ${displayTitle(e)}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        className={cn(
                          "inline-flex size-11 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-150 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:size-9",
                          menuOpen && "bg-surface-raised text-fg-primary",
                        )}
                      >
                        <MoreHorizontal className="size-4" aria-hidden />
                      </button>
                      {menuOpen && (
                        <div
                          role="menu"
                          aria-label="Aksi catatan"
                          className="absolute right-0 top-full z-30 mt-1 w-48 glass-strong rounded-2xl p-1 text-[13px] text-fg-primary shadow-lg shadow-black/10"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMenuId(null);
                              router.push(entryHref(e));
                            }}
                            className="flex h-9 w-full items-center gap-2.5 rounded-full px-2.5 text-left hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none"
                          >
                            <ExternalLink className="size-4 text-fg-muted" aria-hidden />
                            Buka
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => void copyContent(e)}
                            className="flex h-9 w-full items-center gap-2.5 rounded-full px-2.5 text-left hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none"
                          >
                            <Copy className="size-4 text-fg-muted" aria-hidden />
                            Salin isi
                          </button>
                          {archived ? (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => void restoreFromArchive(e)}
                              className="flex h-9 w-full items-center gap-2.5 rounded-full px-2.5 text-left hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none"
                            >
                              <RotateCcw className="size-4 text-fg-muted" aria-hidden />
                              Pulihkan
                            </button>
                          ) : (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => void softDelete(e)}
                              className="flex h-9 w-full items-center gap-2.5 rounded-full px-2.5 text-left hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none"
                            >
                              <Archive className="size-4 text-fg-muted" aria-hidden />
                              Arsipkan
                            </button>
                          )}
                          <div className="my-1 h-px bg-hairline" role="separator" />
                          {archived ? (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuId(null);
                                setDeleteTarget(e);
                              }}
                              className="flex h-9 w-full items-center gap-2.5 rounded-full px-2.5 text-left text-danger-fg hover:bg-danger-bg focus-visible:bg-danger-bg focus-visible:outline-none"
                            >
                              <Trash2 className="size-4" aria-hidden />
                              Hapus permanen
                            </button>
                          ) : (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => void softDelete(e)}
                              className="flex h-9 w-full items-center gap-2.5 rounded-full px-2.5 text-left text-danger-fg hover:bg-danger-bg focus-visible:bg-danger-bg focus-visible:outline-none"
                            >
                              <Trash2 className="size-4" aria-hidden />
                              Hapus catatan
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {nextCursor && (
            <div className="mt-5 flex justify-center">
              <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <ChevronDown aria-hidden />}
                {loadingMore ? "Memuat..." : "Muat lebih banyak"}
              </Button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Hapus catatan secara permanen?"
        description={
          deleteTarget
            ? `'${displayTitle(deleteTarget)}' tidak bisa dipulihkan setelah dihapus.`
            : undefined
        }
        confirmLabel="Hapus permanen"
        cancelLabel="Batal"
        danger
        onConfirm={confirmPermanentDelete}
      />
    </div>
  );
}
