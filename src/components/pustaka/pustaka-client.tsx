"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CloudOff,
  Download,
  FileText,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Loader2,
  RotateCcw,
  Search,
  SearchX,
  Sigma,
  X,
} from "lucide-react";
import { cn, formatDateID } from "@/lib/utils";
import { formatNumberId } from "@/lib/format";
import { extractPlainPreview } from "@/lib/preview/extractPlainPreview";
import { CATEGORY_LABEL, TYPE_LABEL } from "@/lib/app-config";
import {
  LIBRARY_TABS,
  categoriesForGroup,
  difficultyLabel,
  groupTypes,
  readProblemMeta,
  readString,
  type LibraryGroup,
} from "@/lib/library";
import type { LibraryType } from "@/lib/db-types";
import { listOfflineMaterials } from "@/lib/offline";
import { createClient } from "@/lib/supabase/client";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FilterRail } from "@/components/ui/filter-rail";
import { UnderlineTabs } from "@/components/ui/underline-tabs";

const PAGE_SIZE = 50;

interface LibraryRow {
  id: string;
  slug: string;
  type: LibraryType;
  category: string;
  title: string;
  summary: string;
  tags: string[];
  metadata: Record<string, unknown> | null;
  source_url: string | null;
  verified_at: string | null;
}

function typeIcon(type: string) {
  switch (type) {
    case "formula":
      return Sigma;
    case "problem":
      return ListChecks;
    case "research_idea":
      return Lightbulb;
    case "thesis_ref":
      return FileText;
    case "program":
      return GraduationCap;
    case "admission":
      return BookMarked;
    default:
      return BookOpen;
  }
}

const TYPE_TONE: Record<string, { badge: BadgeVariant; icon: string }> = {
  material: { badge: "info", icon: "bg-info-bg text-info-fg" },
  formula: { badge: "accent", icon: "bg-accent-soft text-accent-link" },
  problem: { badge: "mid", icon: "bg-mid-bg text-mid-fg" },
  research_idea: { badge: "info", icon: "bg-info-bg text-info-fg" },
  thesis_ref: { badge: "info", icon: "bg-info-bg text-info-fg" },
  program: { badge: "neutral", icon: "bg-surface-raised text-fg-secondary" },
  admission: { badge: "neutral", icon: "bg-surface-raised text-fg-secondary" },
};

function isGroup(v: string | null): v is LibraryGroup {
  return Boolean(v) && LIBRARY_TABS.some((t) => t.value === v);
}

function useOnline() {
  const [online, setOnline] = React.useState(true);
  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

export function PustakaClient() {
  const params = useSearchParams();
  const initialGroup: LibraryGroup = isGroup(params.get("g")) ? (params.get("g") as LibraryGroup) : "all";
  const initialCatRaw = params.get("cat") ?? "";
  const initialCat = categoriesForGroup(initialGroup).some((c) => c.key === initialCatRaw) ? initialCatRaw : "";

  const [group, setGroup] = React.useState<LibraryGroup>(initialGroup);
  const [cat, setCat] = React.useState(initialCat);
  const [q, setQ] = React.useState(params.get("q") ?? "");
  const [debouncedQ, setDebouncedQ] = React.useState(params.get("q") ?? "");
  const [items, setItems] = React.useState<LibraryRow[] | null>(null);
  const itemsRef = React.useRef<LibraryRow[]>([]);
  const [total, setTotal] = React.useState<number | null>(null);
  const [hasMore, setHasMore] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [offlineCount, setOfflineCount] = React.useState<number | null>(null);
  const reqRef = React.useRef(0);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const online = useOnline();

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 260);
    return () => clearTimeout(t);
  }, [q]);

  React.useEffect(() => {
    let alive = true;
    listOfflineMaterials().then((list) => {
      if (alive) setOfflineCount(list.length);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Keep filters in the URL so back/forward and refreshes preserve the view.
  React.useEffect(() => {
    const sp = new URLSearchParams();
    if (group !== "all") sp.set("g", group);
    if (cat) sp.set("cat", cat);
    if (q.trim()) sp.set("q", q.trim());
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `/pustaka?${qs}` : "/pustaka");
  }, [group, cat, q]);

  const load = React.useCallback(
    async (append = false) => {
      const my = ++reqRef.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);
      try {
        const supabase = createClient();
        const from = append ? itemsRef.current.length : 0;
        let query = supabase
          .from("library_items")
          .select("id, slug, type, category, title, summary, tags, metadata, source_url, verified_at", { count: "exact" })
          .eq("is_active", true)
          .is("deleted_at", null);
        const types = groupTypes(group);
        if (types.length > 0) query = query.in("type", types);
        if (cat) query = query.eq("category", cat);
        const safe = debouncedQ.replace(/[%,()*\\"]/g, " ").trim();
        if (safe) query = query.or(`title.ilike.%${safe}%,summary.ilike.%${safe}%`);
        const { data, error: qError, count } = await query
          .order("title", { ascending: true })
          .range(from, from + PAGE_SIZE - 1);
        if (my !== reqRef.current) return;
        if (qError) throw qError;
        const rows = (data ?? []) as LibraryRow[];
        if (append) {
          const next = [...itemsRef.current, ...rows];
          itemsRef.current = next;
          setItems(next);
          setHasMore(rows.length === PAGE_SIZE);
        } else {
          itemsRef.current = rows;
          setItems(rows);
          setTotal(typeof count === "number" ? count : rows.length);
          setHasMore(typeof count === "number" ? rows.length < count : rows.length === PAGE_SIZE);
        }
      } catch {
        if (my !== reqRef.current) return;
        setError("Tidak dapat memuat Pustaka. Periksa koneksi internetmu lalu coba lagi.");
        if (!append) {
          itemsRef.current = [];
          setItems([]);
        }
      } finally {
        if (my === reqRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [group, cat, debouncedQ],
  );

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(false);
  }, [load]);

  function resetFilters() {
    setQ("");
    setCat("");
    setGroup("all");
  }

  const cats = categoriesForGroup(group);
  const hasFilters = group !== "all" || Boolean(cat) || Boolean(q.trim());
  const collectionEmpty =
    !loading && !error && total === 0 && group === "all" && !cat && !debouncedQ && (items?.length ?? 0) === 0;
  const showSkeleton = loading && items === null;
  const shownCount = items?.length ?? 0;

  const railOptions = [
    { value: "", label: "Semua kategori" },
    ...cats.map((c) => ({ value: c.key, label: c.label })),
  ];

  const offlineChip = !online
    ? { label: "Mode luring", icon: CloudOff, cls: "bg-warn-bg text-warn-fg" }
    : offlineCount != null && offlineCount > 0
      ? { label: "Tersedia luring", icon: CheckCircle2, cls: "bg-ok-bg text-ok-fg" }
      : { label: "Simpan luring", icon: Download, cls: "text-fg-muted hover:text-fg-primary" };
  const OfflineIcon = offlineChip.icon;

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
      {/* Header: title + counter left, offline status chip right */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow mb-2">Pustaka // Belajar Mandiri</p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-display text-[32px] font-extrabold uppercase leading-[1.0] tracking-[-0.035em] md:text-[36px]">Pustaka</h1>
            {!showSkeleton && !error && items !== null ? (
              <span className="text-[13px] tabular-nums text-fg-muted" role="status" aria-live="polite">
                {loading ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
                    Memuat…
                  </span>
                ) : hasFilters && total != null ? (
                  `${formatNumberId(shownCount)} dari ${formatNumberId(total)} item`
                ) : (
                  `${formatNumberId(total ?? shownCount)} item`
                )}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-fg-muted">
            Materi, bank rumus, bank soal, dan referensi terkurasi untuk belajar mandiri.
          </p>
        </div>
        <Link
          href="/pustaka/offline"
          className={cn(
            "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-[13px] font-medium outline-none transition-colors duration-150 ease-out hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
            offlineChip.cls,
          )}
        >
          <OfflineIcon className="size-4" aria-hidden />
          <span className="hidden sm:inline">{offlineChip.label}</span>
          {offlineCount != null && offlineCount > 0 && online && (
            <span className="tabular-nums text-[12px] opacity-80">({formatNumberId(offlineCount)})</span>
          )}
        </Link>
      </div>

      {/* Layer 1: underline type tabs + quick search */}
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <UnderlineTabs
          ariaLabel="Jenis koleksi"
          value={group}
          onChange={(g) => setGroup(g)}
          options={LIBRARY_TABS.map((t) => ({ value: t.value, label: t.label }))}
          className="min-w-0 flex-1"
        />
        <div className="relative w-full md:ml-auto md:w-[340px] md:max-w-[340px] md:shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <Input
            ref={searchRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari di Pustaka..."
            aria-label="Saring Pustaka"
            className="h-9 pl-9 pr-9"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                searchRef.current?.focus();
              }}
              aria-label="Hapus saringan"
              className="absolute right-1 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-fg-muted hover:bg-surface-raised hover:text-fg-primary"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {/* Layer 2: single-row category rail with fade + desktop arrows */}
      <div className="-mx-1 mt-3">
        <FilterRail
          ariaLabel="Filter kategori Pustaka"
          options={railOptions}
          value={cat}
          onChange={(v) => setCat(v)}
        />
      </div>

      {error && (
        <div className="mt-5 flex flex-col items-start gap-3 glass-panel rounded-2xl p-5">
          <p role="alert" className="text-sm text-fg-primary">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={() => void load(false)}>
            <RotateCcw aria-hidden />
            Muat ulang
          </Button>
        </div>
      )}

      {showSkeleton && (
        <div className="mt-4 overflow-hidden glass-panel rounded-2xl" aria-busy="true" aria-label="Memuat Pustaka">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex h-[96px] items-center gap-3.5 border-b border-hairline px-5 last:border-b-0">
              <SkeletonBox className="size-8 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBox className="h-3 w-40" />
                <SkeletonBox className="h-4 w-2/3" />
                <SkeletonBox className="h-3 w-11/12" />
              </div>
            </div>
          ))}
        </div>
      )}

      {collectionEmpty && (
        <div className="mt-6 glass-panel rounded-2xl px-5 py-12 text-center">
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
            <BookOpen className="size-5" aria-hidden />
          </div>
          <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Pustaka masih kosong</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
            Materi, rumus, dan bank soal yang tersedia akan tampil di sini.
          </p>
        </div>
      )}

      {!error && !showSkeleton && items !== null && items.length === 0 && !collectionEmpty && (
        <div className="mt-6 glass-panel rounded-2xl px-5 py-12 text-center">
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
            <SearchX className="size-5" aria-hidden />
          </div>
          <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Tidak ada materi yang cocok</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
            Coba kurangi kata kunci atau ganti kategori.
          </p>
          {hasFilters && (
            <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
              <RotateCcw aria-hidden />
              Reset semua filter
            </Button>
          )}
        </div>
      )}

      {!error && items !== null && items.length > 0 && (
        <>
          <div
            role="list"
            aria-label="Daftar Pustaka"
            className={cn(
              "mt-4 overflow-hidden glass-panel rounded-2xl transition-opacity duration-150",
              loading && "opacity-60",
            )}
          >
            {items.map((item) => {
              const Icon = typeIcon(item.type);
              const tone = TYPE_TONE[item.type] ?? TYPE_TONE.material;
              const pm = item.type === "problem" ? readProblemMeta(item.metadata) : null;
              const venue = item.type === "thesis_ref" ? readString(item.metadata, "venue") : null;
              const year = item.type === "thesis_ref" ? readString(item.metadata, "year") : null;
              const preview = extractPlainPreview(item.summary, 200);
              const extraTags = Math.max(0, (item.tags?.length ?? 0) - 3);
              const metaBits: string[] = [];
              if (item.category && item.category !== "umum") metaBits.push(CATEGORY_LABEL[item.category] ?? item.category);
              if (pm) {
                metaBits.push(difficultyLabel(pm.difficulty));
                if (pm.topic) metaBits.push(pm.topic);
              }
              if (venue) metaBits.push(year ? `${venue} · ${year}` : venue);
              if (item.verified_at && (item.type === "program" || item.type === "admission")) {
                metaBits.push(`Diverifikasi ${formatDateID(item.verified_at)}`);
              }
              return (
                <Link
                  key={item.id}
                  href={`/pustaka/${item.slug}`}
                  role="listitem"
                  style={{ contentVisibility: "auto", containIntrinsicSize: "auto 96px" }}
                  className="group flex items-center gap-3.5 border-b border-hairline px-5 py-4 outline-none transition-colors duration-150 ease-out last:border-b-0 hover:bg-surface-raised/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none"
                >
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone.icon)}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-fg-muted">
                      <Badge variant={tone.badge} className="px-1.5 py-0 leading-[18px]">
                        {TYPE_LABEL[item.type] ?? "Pustaka"}
                      </Badge>
                      <span className="truncate">{metaBits.join(" · ")}</span>
                    </div>
                    <h2 className="mt-1 text-[15px] font-medium leading-snug tracking-[-0.01em] text-fg-primary">
                      {item.title}
                    </h2>
                    {preview && (
                      <p className="mt-0.5 truncate text-[13px] leading-relaxed text-fg-muted">{preview}</p>
                    )}
                    {item.tags?.length > 0 && (
                      <p className="mt-1 truncate text-[12px] text-fg-subtle">
                        {item.tags.slice(0, 3).map((t) => `#${t}`).join(" · ")}
                        {extraTags > 0 ? ` · +${extraTags}` : ""}
                      </p>
                    )}
                  </div>
                  <ChevronRight
                    className="size-4 shrink-0 text-fg-subtle transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                    aria-hidden
                  />
                </Link>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-5 flex justify-center">
              <Button variant="outline" onClick={() => void load(true)} disabled={loadingMore || loading}>
                {loadingMore ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                {loadingMore ? "Memuat..." : "Muat lebih banyak"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SkeletonBox({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-surface-raised motion-reduce:animate-none", className)} />;
}
