"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookOpen, FileText, Loader2, NotebookPen, Search, X } from "lucide-react";
import { cn, formatRelativeID } from "@/lib/utils";
import { CATEGORY_LABEL, TYPE_LABEL, categoryTone } from "@/lib/app-config";
import type { SearchResult } from "@/lib/db-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";

const SCOPE_OPTIONS = [
  { value: "all", label: "Semua" },
  { value: "personal", label: "Pribadi" },
  { value: "library", label: "Pustaka" },
] as const;

const SUGGESTIONS = ["hukum ohm", "integral parsial", "osilasi harmonik", "gerbang logika", "subnetting"];

type Scope = (typeof SCOPE_OPTIONS)[number]["value"];

const toneClass: Record<string, string> = {
  mtk: "bg-cat-mtk-soft text-cat-mtk",
  fisika: "bg-cat-fisika-soft text-cat-fisika",
  elektronika: "bg-cat-elektronika-soft text-cat-elektronika",
  komputer: "bg-cat-komputer-soft text-cat-komputer",
  jaringan: "bg-cat-jaringan-soft text-cat-jaringan",
};

function highlightSnippet(snippet: string, q: string) {
  const terms = Array.from(new Set(q.toLowerCase().split(/\s+/).filter((t) => t.length >= 3))).slice(0, 6);
  if (terms.length === 0) return snippet;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = snippet.split(re);
  return parts.map((part, i) =>
    re.test(part) ? (
      <mark key={i} className="rounded-sm bg-accent-soft px-0.5 text-accent-link">
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}

function resultHref(r: SearchResult) {
  if (r.source === "personal") {
    return r.kind === "bookmark" ? `/data/bookmarks/${r.id}` : `/data/notes/${r.id}`;
  }
  return r.slug ? `/pustaka/${r.slug}` : "/pustaka";
}

export function SearchClient() {
  const params = useSearchParams();
  const initialQ = params.get("q") ?? "";
  const initialScope = (SCOPE_OPTIONS.find((s) => s.value === params.get("scope"))?.value ?? "all") as Scope;

  const [q, setQ] = React.useState(initialQ);
  const [scope, setScope] = React.useState<Scope>(initialScope);
  const [results, setResults] = React.useState<SearchResult[] | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [embedded, setEmbedded] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const reqRef = React.useRef(0);

  // Sync URL query without adding history entries.
  React.useEffect(() => {
    const sp = new URLSearchParams();
    const qt = q.trim();
    if (qt) sp.set("q", qt);
    if (scope !== "all") sp.set("scope", scope);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `/cari?${qs}` : "/cari");
  }, [q, scope]);

  React.useEffect(() => {
    const query = q.trim();
    if (!query) {
      // Clear stale results when the search box is emptied.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults(null);
      setError(null);
      setLoading(false);
      return;
    }
    const my = ++reqRef.current;
    setLoading(true);
    setError(null);
    const timer = setTimeout(async () => {
      try {
        const sp = new URLSearchParams({ q: query, scope });
        const res = await fetch(`/api/search?${sp.toString()}`, { cache: "no-store" });
        if (my !== reqRef.current) return;
        if (res.status === 401) {
          setError("Sesi berakhir. Silakan masuk lagi.");
          setResults([]);
          return;
        }
        if (res.status === 429) {
          setError("Terlalu banyak pencarian. Tunggu sebentar.");
          setResults([]);
          return;
        }
        if (!res.ok) throw new Error("fail");
        const data = (await res.json()) as { results: SearchResult[]; embedded?: boolean };
        setResults(data.results ?? []);
        setEmbedded(Boolean(data.embedded));
      } catch {
        if (my !== reqRef.current) return;
        setError("Pencarian gagal. Periksa koneksi internetmu.");
        setResults([]);
      } finally {
        if (my === reqRef.current) setLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [q, scope]);

  const personal = (results ?? []).filter((r) => r.source === "personal");
  const library = (results ?? []).filter((r) => r.source === "library");
  const hasQuery = q.trim().length > 0;

  function renderItem(r: SearchResult) {
    const isLib = r.source === "library";
    const tone = isLib && r.category ? categoryTone(r.category) : null;
    const Icon = isLib ? BookOpen : r.kind === "bookmark" ? BookOpen : r.kind === "journal" ? NotebookPen : FileText;
    return (
      <li key={`${r.source}-${r.id}`} className="group relative flex items-start gap-3 px-4 py-3.5 transition-colors duration-150 ease-out hover:bg-surface-raised/70 focus-within:bg-surface-raised/40 motion-reduce:transition-none sm:gap-3.5 sm:px-5">
        <span
          className={cn(
            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg",
            tone ? toneClass[tone] : "bg-surface-raised text-fg-secondary",
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={resultHref(r)}
              className="min-w-0 break-words text-[15px] font-medium leading-snug tracking-[-0.01em] text-fg-primary outline-none after:absolute after:inset-0 after:content-[''] hover:text-accent-link focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-focus-ring"
            >
              {r.title}
            </Link>
            {isLib ? (
              <span className={cn("shrink-0 rounded-sm px-1.5 py-0.5 text-[11px] font-medium", tone ? toneClass[tone] : "bg-surface-raised text-fg-muted")}>
                {TYPE_LABEL[r.type ?? ""] ?? "Pustaka"}
                {r.category && r.category !== "umum" ? ` · ${CATEGORY_LABEL[r.category] ?? r.category}` : ""}
              </span>
            ) : (
              <span className="shrink-0 rounded-sm bg-surface-raised px-1.5 py-0.5 text-[11px] font-medium text-fg-muted">
                {r.kind === "journal" ? "Jurnal" : r.kind === "bookmark" ? "Bookmark" : "Catatan"}
              </span>
            )}
          </div>
          {r.snippet && (
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-fg-muted">{highlightSnippet(r.snippet, q.trim())}</p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-fg-subtle">
            <span>{isLib ? "Pustaka" : "Pribadi"}</span>
            {r.tags?.slice(0, 3).map((t) => (
              <React.Fragment key={t}>
                <span aria-hidden>·</span>
                <span className="truncate">#{t}</span>
              </React.Fragment>
            ))}
            {!isLib && r.updated_at && (
              <>
                <span aria-hidden>·</span>
                <span>{formatRelativeID(r.updated_at)}</span>
              </>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-4">
        <h1 className="font-display text-[32px] font-semibold leading-tight tracking-[-0.015em] md:text-[36px]">Cari</h1>
        <p className="mt-1 text-sm text-fg-muted">Cari di catatan pribadimu dan Pustaka sekaligus.</p>
      </div>

      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <Input
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Mis. hukum ohm, integral, subnetting…"
            aria-label="Kata kunci pencarian"
            className="h-11 pl-9 pr-11 text-base"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                inputRef.current?.focus();
              }}
              aria-label="Hapus pencarian"
              className="absolute right-0.5 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            ariaLabel="Cakupan pencarian"
            value={scope}
            onChange={(v) => setScope(v)}
            options={SCOPE_OPTIONS.map((s) => ({ value: s.value, label: s.label }))}
            size="sm"
          />
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted" role="status">
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
              Mencari…
            </span>
          )}
        </div>
      </div>

      {!hasQuery && (
        <div className="border border-hairline bg-surface shadow-card-sm rounded-xl p-6 sm:p-7">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Mulai mencari</h2>
          <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-fg-muted">
            Pencarian menggabungkan kata kunci, kemiripan judul, dan makna kalimat, jadi kamu bisa
            mengetik topik dengan bahasa sehari-hari.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQ(s)}
                className="h-9 rounded-lg border border-hairline bg-surface px-3 text-[13px] font-medium text-fg-primary outline-none transition-colors duration-120 hover:border-border-control hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {hasQuery && error && (
        <div className="border border-hairline bg-surface shadow-card-sm rounded-xl p-5">
          <p role="alert" className="text-sm text-fg-primary">{error}</p>
        </div>
      )}

      {hasQuery && !error && results === null && loading && (
        <div className="overflow-hidden border border-hairline bg-surface shadow-card-sm rounded-xl" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border-b border-hairline px-5 py-4 last:border-b-0">
              <Skeleton className="mb-2 h-4 w-2/5" />
              <Skeleton className="h-3.5 w-11/12" />
            </div>
          ))}
        </div>
      )}

      {hasQuery && !error && results !== null && results.length === 0 && !loading && (
        <div className="border border-hairline bg-surface shadow-card-sm rounded-xl px-5 py-12 text-center">
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
            <Search className="size-5" aria-hidden />
          </div>
          <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Tidak ada hasil untuk “{q.trim()}”</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
            Coba kata kunci yang lebih umum, periksa ejaan, atau ubah cakupan ke Semua. Pustaka
            mungkin belum berisi topik ini.
          </p>
          {scope !== "all" && (
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setScope("all")}>
              Cari di semua sumber
            </Button>
          )}
        </div>
      )}

      {results !== null && results.length > 0 && (
        <div className="space-y-5">
          {personal.length > 0 && (
            <section aria-label="Hasil dari data pribadi">
              <h2 className="mb-2 flex items-center gap-2 px-1 text-[12px] font-semibold uppercase tracking-wider text-fg-muted">
                <NotebookPen className="size-3.5" aria-hidden />
                Data pribadi
                <span className="font-normal normal-case tracking-normal tabular-nums">({personal.length})</span>
              </h2>
              <ul className="divide-y divide-hairline overflow-hidden border border-hairline bg-surface shadow-card-sm rounded-xl">{personal.map(renderItem)}</ul>
            </section>
          )}
          {library.length > 0 && (
            <section aria-label="Hasil dari Pustaka">
              <h2 className="mb-2 flex items-center gap-2 px-1 text-[12px] font-semibold uppercase tracking-wider text-fg-muted">
                <BookOpen className="size-3.5" aria-hidden />
                Pustaka
                <span className="font-normal normal-case tracking-normal tabular-nums">({library.length})</span>
              </h2>
              <ul className="divide-y divide-hairline overflow-hidden border border-hairline bg-surface shadow-card-sm rounded-xl">{library.map(renderItem)}</ul>
            </section>
          )}
          <p className="pb-2 text-center text-[12px] text-fg-subtle">
            {embedded ? "Peringkat hybrid: kata kunci + makna." : "Peringkat berbasis kata kunci (pencarian makna aktif setelah layanan AI aktif)."}
          </p>
        </div>
      )}
    </div>
  );
}
