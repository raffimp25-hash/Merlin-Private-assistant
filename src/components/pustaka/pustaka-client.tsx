"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CloudOff,
  Download,
  FileText,
  GraduationCap,
  HardDriveDownload,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FilterRail } from "@/components/ui/filter-rail";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { PageWorkspace, PanelSection, PanelToggleButton } from "@/components/workspace-panel";

type SortKey = "judul" | "terbaru";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "judul", label: "Judul" },
  { value: "terbaru", label: "Terbaru" },
];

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

const MONO_ICON = "border border-hairline bg-surface-raised text-fg-secondary";

function isGroup(v: string | null): v is LibraryGroup {
  return Boolean(v) && LIBRARY_TABS.some((t) => t.value === v);
}

function itemMetaBits(item: LibraryRow): string[] {
  const pm = item.type === "problem" ? readProblemMeta(item.metadata) : null;
  const venue = item.type === "thesis_ref" ? readString(item.metadata, "venue") : null;
  const year = item.type === "thesis_ref" ? readString(item.metadata, "year") : null;
  const bits: string[] = [];
  if (item.category && item.category !== "umum") bits.push(CATEGORY_LABEL[item.category] ?? item.category);
  if (pm) {
    bits.push(difficultyLabel(pm.difficulty));
    if (pm.topic) bits.push(pm.topic);
  }
  if (venue) bits.push(year ? `${venue} · ${year}` : venue);
  if (item.verified_at && (item.type === "program" || item.type === "admission")) {
    bits.push(`Diverifikasi ${formatDateID(item.verified_at)}`);
  }
  return bits;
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
  const initialGroupRaw = params.get("tipe") ?? params.get("g");
  const initialGroup: LibraryGroup = isGroup(initialGroupRaw) ? initialGroupRaw : "all";
  const initialCatRaw = params.get("kat") ?? params.get("cat") ?? "";
  const initialCat = categoriesForGroup(initialGroup).some((c) => c.key === initialCatRaw) ? initialCatRaw : "";
  const initialSort: SortKey = params.get("sort") === "terbaru" ? "terbaru" : "judul";
  const initialQ = params.get("q") ?? "";

  const [group, setGroup] = React.useState<LibraryGroup>(initialGroup);
  const [cat, setCat] = React.useState(initialCat);
  const [sort, setSort] = React.useState<SortKey>(initialSort);
  const [q, setQ] = React.useState(initialQ);
  const deferredQ = React.useDeferredValue(q);
  const [debouncedQ, setDebouncedQ] = React.useState(initialQ);
  const [items, setItems] = React.useState<LibraryRow[] | null>(null);
  const itemsRef = React.useRef<LibraryRow[]>([]);
  const [total, setTotal] = React.useState<number | null>(null);
  const [hasMore, setHasMore] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [offlineCount, setOfflineCount] = React.useState<number | null>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const reqRef = React.useRef(0);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const online = useOnline();

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(deferredQ.trim()), 180);
    return () => clearTimeout(t);
  }, [deferredQ]);

  React.useEffect(() => {
    let alive = true;
    listOfflineMaterials().then((list) => {
      if (alive) setOfflineCount(list.length);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Keep filters in the URL so back/forward, refreshes, and shared links preserve the view.
  React.useEffect(() => {
    const sp = new URLSearchParams();
    if (group !== "all") sp.set("tipe", group);
    if (cat) sp.set("kat", cat);
    if (q.trim()) sp.set("q", q.trim());
    if (sort !== "judul") sp.set("sort", sort);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `/pustaka?${qs}` : "/pustaka");
  }, [group, cat, q, sort]);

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
          .order(sort === "terbaru" ? "updated_at" : "title", { ascending: sort !== "terbaru" })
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
    [group, cat, debouncedQ, sort],
  );

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(false);
  }, [load]);

  function resetFilters() {
    startTransition(() => {
      setQ("");
      setCat("");
      setGroup("all");
      setSort("judul");
    });
  }

  function changeGroup(g: LibraryGroup) {
    startTransition(() => {
      setGroup(g);
      if (cat && !categoriesForGroup(g).some((c) => c.key === cat)) setCat("");
    });
  }

  const cats = categoriesForGroup(group);
  const hasFilters = group !== "all" || Boolean(cat) || Boolean(q.trim());
  const collectionEmpty =
    !loading && !error && total === 0 && group === "all" && !cat && !debouncedQ && (items?.length ?? 0) === 0;
  const showSkeleton = loading && items === null;
  const updating = (loading || isPending) && items !== null;
  const shownCount = items?.length ?? 0;

  const activeItem = React.useMemo(() => {
    if (!items || items.length === 0) return null;
    return items.find((i) => i.id === activeId) ?? items[0];
  }, [items, activeId]);

  const railOptions = [
    { value: "", label: "Semua kategori" },
    ...cats.map((c) => ({ value: c.key, label: c.label })),
  ];

  const offlineState = !online
    ? { label: "Mode luring", icon: CloudOff, cls: "text-warn-fg" }
    : offlineCount != null && offlineCount > 0
      ? { label: "Tersedia luring", icon: CheckCircle2, cls: "text-ok-fg" }
      : { label: "Belum ada materi luring", icon: Download, cls: "text-fg-muted" };
  const OfflineIcon = offlineState.icon;

  const panel = (
    <div className="pb-6">
      <PanelSection title="Pratinjau Cepat">
        {activeItem ? (
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Badge variant="neutral">{TYPE_LABEL[activeItem.type] ?? "Pustaka"}</Badge>
              <span className="truncate text-[12px] text-fg-muted">{itemMetaBits(activeItem).join(" · ")}</span>
            </div>
            <h3 className="mt-2 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-fg-primary">
              {activeItem.title}
            </h3>
            <p className="mt-1.5 line-clamp-4 text-[13px] leading-relaxed text-fg-muted">
              {extractPlainPreview(activeItem.summary, 220) || "Belum ada ringkasan."}
            </p>
            {activeItem.tags?.length > 0 && (
              <p className="mt-2 line-clamp-1 text-[12px] text-fg-subtle">
                {activeItem.tags.slice(0, 3).map((t) => `#${t}`).join(" · ")}
              </p>
            )}
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link href={`/pustaka/${activeItem.slug}`}>
                Buka materi
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        ) : (
          <p className="text-[13px] leading-relaxed text-fg-muted">
            Arahkan atau pilih materi untuk melihat pratinjaunya di sini.
          </p>
        )}
      </PanelSection>

      <PanelSection title="Penyimpanan Luring" className="border-t border-hairline">
        <div className="rounded-lg border border-hairline bg-surface px-3 py-3">
          <div className={cn("flex items-center gap-2 text-[13px] font-medium", offlineState.cls)}>
            <OfflineIcon className="size-4 shrink-0" aria-hidden />
            <span>{offlineState.label}</span>
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-fg-muted">
            {offlineCount != null && offlineCount > 0
              ? `${formatNumberId(offlineCount)} materi tersimpan di perangkat ini dan bisa dibaca tanpa internet.`
              : "Simpan materi pilihan agar tetap bisa dibaca tanpa internet."}
          </p>
          <Link
            href="/pustaka/offline"
            className="mt-2.5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border-control bg-surface text-[13px] font-medium text-fg-primary outline-none transition-colors duration-150 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <HardDriveDownload className="size-4" aria-hidden />
            Kelola materi luring
          </Link>
        </div>
      </PanelSection>
    </div>
  );

  return (
    <PageWorkspace
      panel={panel}
      panelLabel="Pratinjau dan penyimpanan luring"
      panelOpen={panelOpen}
      onPanelOpenChange={setPanelOpen}
    >
      <div className="border-b border-hairline px-4 pb-4 pt-5 md:px-8 md:pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.015em] md:text-[34px]">
              Pustaka
            </h1>
            <p className="mt-1 text-sm text-fg-muted">
              Materi, bank rumus, bank soal, dan referensi terkurasi untuk belajar mandiri.
            </p>
          </div>
          <PanelToggleButton
            open={panelOpen}
            onToggle={() => setPanelOpen((v) => !v)}
            label="Pratinjau"
            className="mt-1"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <UnderlineTabs
            ariaLabel="Jenis koleksi"
            value={group}
            onChange={changeGroup}
            options={LIBRARY_TABS.map((t) => ({ value: t.value, label: t.label }))}
            className="min-w-0 grow basis-[440px]"
          />
          <div className="relative w-full min-w-[200px] sm:w-[320px] md:ml-auto md:w-[260px] md:max-w-[320px] md:shrink-0 md:grow lg:w-[320px]">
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
              className="h-11 pl-9 pr-9"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  searchRef.current?.focus();
                }}
                aria-label="Hapus saringan"
                className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-fg-muted hover:bg-surface-raised hover:text-fg-primary"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 md:px-8 md:py-5">
        {/* Single-row category rail with fade + desktop arrows */}
        <FilterRail
          ariaLabel="Filter kategori Pustaka"
          options={railOptions}
          value={cat}
          onChange={(v) => startTransition(() => setCat(v))}
        />

        {/* Toolbar: item count, offline cache state, sort, and incremental loading */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-hairline pb-3 text-[12.5px] text-fg-muted">
          <p className="tabular-nums" role="status" aria-live="polite">
            {showSkeleton || total == null
              ? "Memuat koleksi…"
              : `Menampilkan ${formatNumberId(shownCount)} dari ${formatNumberId(total)} item`}
          </p>
          <span
            className={cn("inline-flex items-center gap-1.5", offlineState.cls)}
            title={
              offlineCount != null && offlineCount > 0
                ? `${formatNumberId(offlineCount)} materi tersimpan untuk dibaca luring`
                : undefined
            }
          >
            <OfflineIcon className="size-3.5 shrink-0" aria-hidden />
            <span>{offlineState.label}</span>
          </span>
          {updating && (
            <span className="inline-flex items-center gap-1.5 text-fg-subtle" role="status" aria-live="polite">
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
              Memperbarui…
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-[12px] text-fg-subtle sm:inline" id="pustaka-sort-label">
              Urutkan
            </span>
            <SegmentedControl
              ariaLabel="Urutkan koleksi"
              value={sort}
              onChange={(v) => startTransition(() => setSort(v))}
              options={SORT_OPTIONS}
              size="sm"
              className="w-[148px]"
            />
            {hasMore && !error && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void load(true)}
                disabled={loadingMore || loading}
              >
                {loadingMore ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                {loadingMore ? "Memuat…" : "Muat lagi"}
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-5 flex flex-col items-start gap-3 rounded-xl border border-hairline bg-surface p-5 shadow-card-sm">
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
          <div
            className="mt-4 overflow-hidden rounded-xl border border-hairline bg-surface shadow-card-sm"
            aria-busy="true"
            aria-label="Memuat Pustaka"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex h-[96px] items-center gap-3.5 border-b border-hairline px-4 last:border-b-0 md:px-5">
                <div className="merlin-skeleton size-8 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="merlin-skeleton h-3 w-40" />
                  <div className="merlin-skeleton h-4 w-2/3" />
                  <div className="merlin-skeleton h-3 w-11/12" />
                </div>
              </div>
            ))}
          </div>
        )}

        {collectionEmpty && (
          <div className="mt-4 rounded-xl border border-hairline bg-surface px-5 py-12 text-center shadow-card-sm">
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
          <div className="mt-4 rounded-xl border border-hairline bg-surface px-5 py-12 text-center shadow-card-sm">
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
            <ul
              aria-label="Daftar Pustaka"
              className={cn(
                "mt-3 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface shadow-card-sm transition-opacity duration-150",
                updating && "opacity-60",
              )}
            >
              {items.map((item) => {
                const Icon = typeIcon(item.type);
                const preview = extractPlainPreview(item.summary, 200);
                const extraTags = Math.max(0, (item.tags?.length ?? 0) - 3);
                const metaBits = itemMetaBits(item);
                const isActive = activeItem?.id === item.id;
                return (
                  <li key={item.id} className="list-row-cv">
                  <Link
                    href={`/pustaka/${item.slug}`}
                    onPointerEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                    className={cn(
                      "group flex items-center gap-3.5 px-4 py-3.5 outline-none transition-colors duration-150 ease-out hover:bg-surface-raised/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none md:px-5",
                      isActive && "bg-surface-raised/50",
                    )}
                  >
                    <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", MONO_ICON)}>
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-fg-muted">
                        <Badge variant="neutral" className="px-1.5 py-0 leading-[18px]">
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
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </PageWorkspace>
  );
}
