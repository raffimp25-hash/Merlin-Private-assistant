"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { m } from "motion/react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Search,
  MessageCircle,
  Library,
  ListChecks,
  NotebookPen,
  Settings,
  PenLine,
  SunMoon,
  BookOpen,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { applyTheme, getStoredTheme } from "@/lib/theme";
import { TYPE_LABEL } from "@/lib/app-config";
import { cn } from "@/lib/utils";

type GroupName = "Navigasi" | "Catatan terbaru" | "Pustaka" | "Aksi cepat" | "Pencarian";
const GROUP_ORDER: GroupName[] = ["Navigasi", "Catatan terbaru", "Pustaka", "Aksi cepat", "Pencarian"];

interface PaletteItem {
  id: string;
  label: string;
  hint?: string;
  group: GroupName;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
  keywords?: string;
}

const FREQ_KEY = "merlin:palette-frecency";

function readFreq(): Record<string, { count: number; last: number }> {
  try {
    const raw = window.localStorage.getItem(FREQ_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, { count: number; last: number }>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function bumpFreq(id: string) {
  try {
    const freq = readFreq();
    const prev = freq[id] ?? { count: 0, last: 0 };
    freq[id] = { count: prev.count + 1, last: Date.now() };
    window.localStorage.setItem(FREQ_KEY, JSON.stringify(freq));
  } catch {
    // ignore storage failures
  }
}

function frecency(id: string): number {
  const f = readFreq()[id];
  if (!f) return 0;
  const ageDays = (Date.now() - f.last) / 86_400_000;
  const decay = ageDays < 1 ? 3 : ageDays < 7 ? 2 : ageDays < 30 ? 1 : 0.4;
  return Math.min(f.count, 20) * decay;
}

/** Case-insensitive subsequence fuzzy match. Returns null when not matched. */
function fuzzyMatch(text: string, query: string): { score: number; indices: number[] } | null {
  const t = text.toLowerCase();
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return { score: 0, indices: [] };
  let ti = 0;
  let score = 0;
  let streak = 0;
  const indices: number[] = [];
  for (const ch of q) {
    let found = -1;
    for (let i = ti; i < t.length; i++) {
      if (t[i] === ch) {
        found = i;
        break;
      }
    }
    if (found === -1) return null;
    if (found === ti) {
      streak += 1;
      score += 6 + streak * 2;
    } else {
      streak = 0;
      score += 2;
      if (found === 0 || /[\s\-_/]/.test(t[found - 1])) score += 4;
    }
    indices.push(found);
    ti = found + 1;
  }
  score -= Math.max(0, t.length - q.length) * 0.05;
  return { score, indices };
}

function Highlight({ text, indices }: { text: string; indices: number[] }) {
  if (indices.length === 0) return <>{text}</>;
  const set = new Set(indices);
  return (
    <>
      {Array.from(text).map((ch, i) =>
        set.has(i) ? (
          <mark key={i} className="bg-transparent font-semibold text-accent-link">
            {ch}
          </mark>
        ) : (
          <React.Fragment key={i}>{ch}</React.Fragment>
        ),
      )}
    </>
  );
}

export function CommandTriggerButton({ onClick }: { onClick: () => void }) {
  const [isMac, setIsMac] = React.useState(false);
  React.useEffect(() => {
    // Platform detection is only possible in the browser after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent));
  }, []);
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 w-full max-w-[400px] items-center gap-2 rounded-xl border border-hairline bg-surface px-3.5 text-[13px] text-fg-placeholder outline-none transition-[border-color,color,scale] duration-150 ease-out hover:border-border-control hover:text-fg-muted active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <span className="flex-1 truncate text-left">Cari catatan, Pustaka, atau perintah...</span>
      <kbd className="inline-flex h-5 shrink-0 items-center rounded-md border border-hairline-strong bg-surface-raised px-2 font-mono text-[10.5px] font-semibold leading-none text-fg-muted">
        {isMac ? "⌘K" : "Ctrl K"}
      </kbd>
    </button>
  );
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [recent, setRecent] = React.useState<PaletteItem[]>([]);
  const [active, setActive] = React.useState(0);
  const [freqVersion, setFreqVersion] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  React.useEffect(() => {
    if (!open) {
      // Reset the transient palette state when the dialog closes.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQ("");
      setActive(0);
      return;
    }
    setFreqVersion((v) => v + 1);
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const [entriesRes, threadsRes, libraryRes] = await Promise.all([
          supabase.from("entries").select("id, kind, title, updated_at").eq("archived", false).order("updated_at", { ascending: false }).limit(6),
          supabase.from("chat_threads").select("id, title, updated_at").eq("archived", false).order("updated_at", { ascending: false }).limit(5),
          supabase.from("library_items").select("id, slug, title, type").eq("is_active", true).order("updated_at", { ascending: false }).limit(5),
        ]);
        if (cancelled) return;
        const items: PaletteItem[] = [];
        for (const e of entriesRes.data ?? []) {
          const label = e.title || (e.kind === "journal" ? "Jurnal" : e.kind === "bookmark" ? "Bookmark" : "Catatan tanpa judul");
          items.push({
            id: `e-${e.id}`,
            label,
            hint: e.kind === "journal" ? "Jurnal" : e.kind === "bookmark" ? "Bookmark" : "Catatan",
            group: "Catatan terbaru",
            icon: e.kind === "journal" ? PenLine : e.kind === "bookmark" ? BookOpen : FileText,
            run: () => router.push(`/data/${e.kind === "bookmark" ? "bookmarks" : "notes"}/${e.id}`),
          });
        }
        for (const t of threadsRes.data ?? []) {
          items.push({
            id: `t-${t.id}`,
            label: t.title || "Percakapan",
            hint: "Percakapan",
            group: "Catatan terbaru",
            icon: MessageCircle,
            run: () => router.push(`/?t=${t.id}`),
          });
        }
        for (const l of libraryRes.data ?? []) {
          items.push({
            id: `l-${l.id}`,
            label: l.title,
            hint: (TYPE_LABEL as Record<string, string>)[l.type] ?? "Pustaka",
            group: "Pustaka",
            icon: Library,
            run: () => router.push(`/pustaka/${l.slug}`),
          });
        }
        setRecent(items);
      } catch {
        // offline / not signed in yet — palette still works for navigation
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, router]);

  const close = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  const baseItems: PaletteItem[] = React.useMemo(() => {
    const nav: PaletteItem[] = [
      { id: "n-home", label: "Buka Asisten", hint: "Chat AI", group: "Navigasi", icon: MessageCircle, run: () => router.push("/") },
      { id: "n-lib", label: "Buka Pustaka", hint: "Materi, rumus, soal", group: "Navigasi", icon: Library, run: () => router.push("/pustaka") },
      { id: "n-quiz", label: "Buka Kuis", hint: "Try-out & latihan", group: "Navigasi", icon: ListChecks, run: () => router.push("/kuis") },
      { id: "n-data", label: "Buka Data", hint: "Catatan, jurnal, bookmark", group: "Navigasi", icon: NotebookPen, run: () => router.push("/data") },
      { id: "n-cari", label: "Cari catatan & pustaka", hint: "Pencarian penuh", group: "Navigasi", icon: Search, run: () => router.push("/cari") },
      { id: "n-set", label: "Pengaturan", hint: "Tema, privasi, ekspor", group: "Navigasi", icon: Settings, run: () => router.push("/pengaturan") },
    ];
    const actions: PaletteItem[] = [
      { id: "a-new-chat", label: "Percakapan baru", keywords: "chat asisten", group: "Aksi cepat", icon: MessageCircle, run: () => {
        router.push("/");
        window.dispatchEvent(new Event("merlin:new-chat"));
      } },
      { id: "a-note", label: "Tulis catatan baru", group: "Aksi cepat", icon: PenLine, run: () => router.push("/data/notes/new") },
      { id: "a-quiz", label: "Mulai kuis baru", group: "Aksi cepat", icon: ListChecks, run: () => router.push("/kuis") },
      {
        id: "a-theme",
        label: "Ganti tema (Terang → Gelap → Sistem)",
        group: "Aksi cepat",
        icon: SunMoon,
        run: () => {
          const cur = getStoredTheme();
          applyTheme(cur === "light" ? "dark" : cur === "dark" ? "system" : "light");
        },
      },
    ];
    return [...nav, ...recent, ...actions];
  }, [router, recent]);

  const results = React.useMemo(() => {
    void freqVersion;
    const needle = q.trim();
    const matched: Array<{ item: PaletteItem; score: number; indices: number[] }> = [];
    for (const item of baseItems) {
      const haystack = `${item.label} ${item.hint ?? ""} ${item.keywords ?? ""}`;
      const m = needle ? fuzzyMatch(haystack, needle) : { score: 0, indices: [] };
      if (!m) continue;
      // Prefer label matches over hint matches.
      const labelMatch = needle ? fuzzyMatch(item.label, needle) : { score: 0, indices: [] };
      matched.push({
        item,
        score: (labelMatch ? labelMatch.score + 8 : m.score * 0.6) + frecency(item.id) * 0.35,
        indices: labelMatch ? labelMatch.indices : [],
      });
    }
    const sorted = matched.sort((a, b) => {
      if (a.item.group !== b.item.group) return 0;
      if (needle) return b.score - a.score || a.item.label.localeCompare(b.item.label);
      return frecency(b.item.id) - frecency(a.item.id);
    });
    if (needle) {
      sorted.push({
        item: {
          id: "search-all",
          label: `Cari "${needle}" di semua data`,
          group: "Pencarian",
          icon: Search,
          run: () => router.push(`/cari?q=${encodeURIComponent(needle)}`),
        },
        score: -1,
        indices: [],
      });
    }
    // Stable group order.
    return sorted.sort((a, b) => GROUP_ORDER.indexOf(a.item.group) - GROUP_ORDER.indexOf(b.item.group));
  }, [baseItems, q, router, freqVersion]);

  const flat = results;
  const activeItem = flat[Math.min(active, flat.length - 1)];
  const activeId = activeItem ? `palette-opt-${activeItem.item.id}` : undefined;

  React.useEffect(() => {
    if (!activeId) return;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function execute(item: PaletteItem) {
    bumpFreq(item.id);
    close();
    item.run();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (flat.length ? Math.min(flat.length - 1, a + 1) : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(Math.max(0, flat.length - 1));
    } else if (e.key === "Enter" && flat[active]) {
      e.preventDefault();
      execute(flat[active].item);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Command palette"
        hideTitle
        hideClose
        glass
        className="top-[15vh] max-w-[600px] translate-y-0 gap-0 overflow-hidden rounded-xl p-0"
      >
        <m.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="flex flex-col overflow-hidden"
        >
        <div className="flex items-center gap-2.5 border-b border-hairline px-4">
          <Search className="size-4 shrink-0 text-fg-muted" aria-hidden />
          <input
            ref={inputRef}
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Cari catatan, Pustaka, atau perintah..."
            aria-label="Cari perintah atau halaman"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            className="h-12 w-full bg-transparent text-base text-fg-primary outline-none placeholder:text-fg-placeholder lg:text-sm"
          />
          <kbd className="hidden h-5 shrink-0 items-center rounded-sm border border-hairline-strong bg-surface-raised px-1.5 font-mono text-[11px] leading-none text-fg-muted sm:inline-flex">
            Esc
          </kbd>
        </div>
        <div
          ref={listRef}
          id={listId}
          className="max-h-[52dvh] overflow-y-auto p-2"
          role="listbox"
          aria-label="Hasil perintah"
        >
          {flat.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-fg-muted">
              Tidak ada hasil untuk &ldquo;{q.trim()}&rdquo;. Coba cari di Pustaka atau buat catatan baru.
            </p>
          )}
          {flat.map(({ item, indices }, idx) => {
            const Icon = item.icon;
            const showGroup = idx === 0 || flat[idx - 1].item.group !== item.group;
            const isActive = idx === active;
            return (
              <React.Fragment key={item.id}>
                {showGroup && (
                  <p className="px-3 pb-1 pt-2.5 text-[12px] font-medium text-fg-subtle">
                    {item.group}
                  </p>
                )}
                <button
                  id={`palette-opt-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  tabIndex={-1}
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => execute(item)}
                  className={cn(
                    "flex min-h-10 w-full items-center gap-3 rounded-md px-3 py-1.5 text-left text-sm outline-none transition-colors duration-120",
                    isActive ? "bg-accent-soft text-nav-active-fg" : "text-fg-primary hover:bg-surface-raised",
                  )}
                >
                  <Icon className="size-[17px] shrink-0 opacity-80" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">
                    <Highlight text={item.label} indices={indices} />
                  </span>
                  {item.hint && <span className="shrink-0 text-[12px] text-fg-subtle">{item.hint}</span>}
                </button>
              </React.Fragment>
            );
          })}
        </div>
        <div className="flex h-9 items-center gap-4 border-t border-hairline px-4 text-[12px] text-fg-subtle">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex h-5 items-center rounded-sm border border-hairline-strong bg-surface-raised px-1 font-mono text-[10px]">↑↓</kbd>
            pilih
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex h-5 items-center rounded-sm border border-hairline-strong bg-surface-raised px-1 font-mono text-[10px]">↵</kbd>
            buka
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex h-5 items-center rounded-sm border border-hairline-strong bg-surface-raised px-1 font-mono text-[10px]">Esc</kbd>
            tutup
          </span>
        </div>
        </m.div>
      </DialogContent>
    </Dialog>
  );
}
