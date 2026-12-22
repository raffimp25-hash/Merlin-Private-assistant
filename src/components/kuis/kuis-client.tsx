"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Contrast,
  ListChecks,
  Loader2,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";
import { formatDateID, formatRelativeID } from "@/lib/utils";
import { formatNumberId, scoreBand } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/app-config";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Label, Select } from "@/components/ui/input";

export interface AttemptListRow {
  id: string;
  mode: string;
  category: string | null;
  status: string;
  score: number | null;
  correct_count: number | null;
  total_count: number;
  started_at: string;
  submitted_at: string | null;
  deadline_at: string;
  duration_seconds?: number;
}

const HISTORY_PAGE_SIZE = 5;
const COUNT_OPTIONS = [10, 20, 30, 50];
const DURATION_OPTIONS = [
  { value: 300, label: "5 menit" },
  { value: 600, label: "10 menit" },
  { value: 900, label: "15 menit" },
  { value: 1200, label: "20 menit" },
  { value: 1800, label: "30 menit" },
];

/** Normalises the RPC status vocabulary (`submitted` = `completed`, `expired` = `abandoned`). */
function normalizedStatus(status: string): "in_progress" | "completed" | "abandoned" {
  if (status === "in_progress") return "in_progress";
  if (status === "submitted" || status === "completed") return "completed";
  return "abandoned";
}

function isLiveInProgress(a: AttemptListRow) {
  if (a.status !== "in_progress") return false;
  if (a.mode === "practice") return true;
  const deadline = new Date(a.deadline_at).getTime();
  return Number.isFinite(deadline) ? deadline > Date.now() : true;
}

/** Completed = explicit submit with a score; abandoned/expired sessions never pollute averages. */
function isCompleted(a: AttemptListRow) {
  return normalizedStatus(a.status) === "completed" && a.score != null;
}

function durationSeconds(a: AttemptListRow): number | null {
  if (typeof a.duration_seconds === "number" && Number.isFinite(a.duration_seconds) && a.duration_seconds >= 0) {
    return Math.round(a.duration_seconds);
  }
  if (!a.submitted_at) return null;
  const ms = new Date(a.submitted_at).getTime() - new Date(a.started_at).getTime();
  if (!Number.isFinite(ms) || ms < 0) return null;
  return Math.round(ms / 1000);
}

function formatMmSs(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function scoreBandOf(score: number | null) {
  if (score == null) return null;
  return scoreBand(score);
}

const SCORE_BADGE: Record<
  string,
  { variant: "warn" | "mid" | "ok"; icon: React.ComponentType<{ className?: string }>; label: string }
> = {
  low: { variant: "warn", icon: AlertTriangle, label: "Perlu belajar lagi" },
  mid: { variant: "mid", icon: Contrast, label: "Cukup baik" },
  high: { variant: "ok", icon: CheckCircle2, label: "Mantap" },
};

export function KuisClient({
  initialAttempts,
  counts,
  totalProblems,
}: {
  initialAttempts: AttemptListRow[];
  counts: Record<string, number>;
  totalProblems: number;
}) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"tryout" | "practice">("tryout");
  const [category, setCategory] = React.useState("");
  const [count, setCount] = React.useState(10);
  const [duration, setDuration] = React.useState(600);
  const [starting, setStarting] = React.useState(false);
  const [startError, setStartError] = React.useState<string | null>(null);
  const [repeatError, setRepeatError] = React.useState<string | null>(null);
  const [repeatingId, setRepeatingId] = React.useState<string | null>(null);
  const [historyPage, setHistoryPage] = React.useState(0);
  const [isPending, startTransition] = React.useTransition();

  const categoryOptions = React.useMemo(
    () =>
      Object.entries(counts)
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([key, n]) => ({ key, n, label: CATEGORY_LABEL[key] ?? key })),
    [counts],
  );

  const available = category ? counts[category] ?? 0 : totalProblems;
  const countOptions = React.useMemo(() => {
    const base = COUNT_OPTIONS.filter((n) => n <= Math.max(available, 0));
    if (base.length === 0 && available > 0) return [Math.min(available, 50)];
    return base;
  }, [available]);

  React.useEffect(() => {
    if (countOptions.length > 0 && !countOptions.includes(count)) {
      // Keep the selected count valid when the category/availability changes.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCount(countOptions[0]);
    }
  }, [countOptions, count]);

  const liveAttempts = React.useMemo(
    () => initialAttempts.filter(isLiveInProgress).sort((a, b) => b.started_at.localeCompare(a.started_at)),
    [initialAttempts],
  );

  const completedAttempts = React.useMemo(() => initialAttempts.filter(isCompleted), [initialAttempts]);

  const historyAttempts = React.useMemo(
    () =>
      initialAttempts
        .filter((a) => !isLiveInProgress(a))
        .sort((a, b) => (b.submitted_at ?? b.started_at).localeCompare(a.submitted_at ?? a.started_at)),
    [initialAttempts],
  );
  const historyTotalPages = Math.max(1, Math.ceil(historyAttempts.length / HISTORY_PAGE_SIZE));
  const safeHistoryPage = Math.min(historyPage, historyTotalPages - 1);
  const pagedHistory = historyAttempts.slice(
    safeHistoryPage * HISTORY_PAGE_SIZE,
    safeHistoryPage * HISTORY_PAGE_SIZE + HISTORY_PAGE_SIZE,
  );

  const stats = React.useMemo(() => {
    const total = completedAttempts.length;
    const sum = completedAttempts.reduce((acc, a) => acc + (a.score ?? 0), 0);
    const avg = total ? Math.round((sum / total) * 10) / 10 : null;
    const best = total ? Math.max(...completedAttempts.map((a) => a.score ?? 0)) : null;
    return { total, avg, best };
  }, [completedAttempts]);

  async function startAttempt(opts: {
    mode: "tryout" | "practice";
    category: string;
    count: number;
    duration: number;
  }) {
    if (starting || isPending) return;
    setStarting(true);
    setStartError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("start_quiz_attempt", {
        p_mode: opts.mode,
        p_category: opts.category || null,
        p_topic: null,
        p_count: opts.count,
        p_duration_seconds: opts.mode === "tryout" ? opts.duration : 0,
      });
      if (error) throw error;
      const payload = data as { attempt?: { id?: string }; error?: string } | null;
      if (payload?.error === "NO_PROBLEMS") {
        setStartError("Belum ada soal yang cocok dengan pilihanmu. Coba kategori lain atau semua kategori.");
        return;
      }
      const id = payload?.attempt?.id;
      if (!id) throw new Error("attempt");
      startTransition(() => {
        router.push(`/kuis/${id}`);
      });
    } catch {
      setStartError("Tidak dapat memulai sesi kuis. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setStarting(false);
    }
  }

  function start() {
    void startAttempt({ mode, category, count, duration });
  }

  async function repeatAttempt(row: AttemptListRow) {
    if (repeatingId) return;
    setRepeatError(null);
    setRepeatingId(row.id);
    try {
      const supabase = createClient();
      const repeatCount = Math.min(Math.max(row.total_count, 1), 50);
      const { data, error } = await supabase.rpc("start_quiz_attempt", {
        p_mode: row.mode === "practice" ? "practice" : "tryout",
        p_category: row.category || null,
        p_topic: null,
        p_count: repeatCount,
        p_duration_seconds: row.mode === "practice" ? 0 : 600,
      });
      if (error) throw error;
      const payload = data as { attempt?: { id?: string }; error?: string } | null;
      if (payload?.error === "NO_PROBLEMS") {
        setRepeatError("Belum ada cukup soal untuk mengulang sesi ini.");
        return;
      }
      const id = payload?.attempt?.id;
      if (!id) throw new Error("attempt");
      startTransition(() => {
        router.push(`/kuis/${id}`);
      });
    } catch {
      setRepeatError("Tidak dapat mengulang sesi. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setRepeatingId(null);
    }
  }

  const noBank = totalProblems === 0;
  const busy = starting || isPending;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-5 md:px-8 md:pt-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.015em] md:text-[34px]">
          Kuis
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-fg-muted">
          Latihan dan try-out berskor dari bank soal Pustaka. Jawaban tersimpan otomatis, waktu dihitung di server.
        </p>
      </div>

      {/* Lanjutkan sesi — in_progress sessions stay out of score history */}
      {liveAttempts.length > 0 && (
        <section aria-label="Lanjutkan sesi" className="mt-5 space-y-2">
          {liveAttempts.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-3 rounded-xl border border-accent/25 bg-accent-soft/60 px-4 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-accent-link">
                  <Clock className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold tracking-[-0.01em] text-fg-primary">Lanjutkan sesi</p>
                  <p className="mt-0.5 truncate text-[12.5px] text-fg-muted">
                    {a.mode === "practice" ? "Latihan" : "Try-out"} ·{" "}
                    {a.category ? CATEGORY_LABEL[a.category] ?? a.category : "Semua kategori"} · {a.total_count} soal ·{" "}
                    {formatRelativeID(a.started_at)}
                  </p>
                </div>
              </div>
              <Button asChild size="sm" className="self-start sm:self-auto">
                <Link href={`/kuis/${a.id}`}>Lanjutkan</Link>
              </Button>
            </div>
          ))}
        </section>
      )}

      {noBank ? (
        <div className="mt-6 rounded-xl border border-hairline bg-surface px-5 py-12 text-center shadow-card-sm">
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-surface-raised text-fg-muted">
            <ListChecks className="size-5" aria-hidden />
          </div>
          <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Bank soal belum tersedia</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
            Soal pilihan ganda dari Pustaka akan tampil di sini begitu koleksinya tersedia.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href="/pustaka">Buka Pustaka</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* Configure */}
          <section aria-labelledby="mulai-kuis" className="rounded-xl border border-hairline bg-surface p-5 shadow-card-sm sm:p-6">
            <h2 id="mulai-kuis" className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em]">
              Mulai kuis baru
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Tersedia <span className="tabular-nums">{formatNumberId(totalProblems)}</span> soal di bank soal. Setiap
              sesi kuis mengambil soal acak sesuai pilihanmu.
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <p id="quiz-mode-label" className="mb-1.5 text-[13px] font-medium text-fg-secondary">
                  Mode
                </p>
                <SegmentedControl
                  ariaLabel="Mode kuis"
                  value={mode}
                  onChange={(v) => setMode(v)}
                  showIconWhen="active"
                  options={[
                    { value: "tryout", label: "Try-out", icon: CheckCircle2 },
                    { value: "practice", label: "Latihan", icon: CheckCircle2 },
                  ]}
                />
                <p className="mt-1.5 text-[12px] text-fg-muted">
                  {mode === "tryout"
                    ? "Try-out: berskor, ada batas waktu."
                    : "Latihan: berskor, tanpa batas waktu dan pembahasan langsung tersedia."}
                </p>
              </div>

              <div>
                <Label htmlFor="quiz-category">Kategori</Label>
                <Select id="quiz-category" value={category} onChange={(e) => setCategory(e.target.value)} disabled={busy}>
                  <option value="">Semua kategori ({formatNumberId(totalProblems)} soal)</option>
                  {categoryOptions.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label} ({formatNumberId(c.n)} soal)
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="quiz-count">Jumlah soal</Label>
                  <Select
                    id="quiz-count"
                    value={String(count)}
                    onChange={(e) => setCount(Number(e.target.value))}
                    disabled={countOptions.length === 0 || busy}
                  >
                    {countOptions.map((n) => (
                      <option key={n} value={n}>
                        {formatNumberId(n)} soal
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="quiz-duration">Batas waktu</Label>
                  <Select
                    id="quiz-duration"
                    value={mode === "practice" ? "0" : String(duration)}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    disabled={mode === "practice" || busy}
                  >
                    {mode === "practice" ? (
                      <option value="0">Tanpa batas</option>
                    ) : (
                      DURATION_OPTIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))
                    )}
                  </Select>
                </div>
              </div>

              {startError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-danger-fg/25 bg-danger-bg px-3 py-2.5 text-[13px] text-danger-fg"
                >
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{startError}</span>
                </p>
              )}

              <Button
                type="button"
                variant="cta"
                size="lg"
                className="min-w-[184px]"
                onClick={start}
                disabled={busy || available === 0}
                aria-busy={busy}
              >
                {busy ? (
                  <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
                ) : (
                  <Play aria-hidden />
                )}
                {busy ? "Menyiapkan sesi…" : "Mulai kuis"}
              </Button>
            </div>
          </section>

          {/* Stats + history */}
          <div className="min-w-0 space-y-5">
            <section aria-label="Statistik sesi kuis" className="rounded-xl border border-hairline bg-surface">
              <div className="grid grid-cols-3 divide-x divide-hairline">
                <StatCell label="Sesi selesai" value={formatNumberId(stats.total)} />
                <StatCell label="Rata-rata" value={stats.avg == null ? "—" : stats.avg.toFixed(1)} />
                <StatCell label="Terbaik" value={stats.best == null ? "—" : formatNumberId(stats.best)} />
              </div>
            </section>

            <section aria-labelledby="riwayat-kuis" className="overflow-hidden rounded-xl border border-hairline bg-surface">
              <h2 id="riwayat-kuis" className="border-b border-hairline px-4 py-3 text-[13px] font-semibold tracking-[-0.005em] text-fg-primary">
                Riwayat kuis
              </h2>

              {repeatError && (
                <p role="alert" className="border-b border-hairline bg-danger-bg px-4 py-2 text-[12.5px] text-danger-fg">
                  {repeatError}
                </p>
              )}

              {historyAttempts.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <div className="mx-auto mb-3 grid size-10 place-items-center rounded-lg bg-surface-raised text-fg-muted">
                    <ClipboardList className="size-5" aria-hidden />
                  </div>
                  <p className="text-[14px] font-medium text-fg-primary">Belum ada riwayat sesi kuis</p>
                  <p className="mx-auto mt-1 max-w-[30ch] text-[13px] leading-relaxed text-fg-muted">
                    Hasil latihan dan try-out kamu akan tercatat di sini.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-hairline">
                  {pagedHistory.map((a) => {
                    const status = normalizedStatus(a.status);
                    const band = scoreBandOf(a.score);
                    const tone = band ? SCORE_BADGE[band] : null;
                    const categoryLabel = a.category ? CATEGORY_LABEL[a.category] ?? a.category : "Semua kategori";
                    const dur = durationSeconds(a);
                    const isAbandoned = status === "abandoned";
                    const meta = [
                      categoryLabel,
                      `${a.total_count} soal`,
                      dur != null && !isAbandoned ? formatMmSs(dur) : null,
                      !isAbandoned && a.score != null ? Number(a.score).toFixed(1) : null,
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <li key={a.id} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-4 py-3">
                        <Link
                          href={`/kuis/${a.id}`}
                          className="group min-w-0 flex-1 basis-48 rounded-md py-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <span className="block truncate text-[13.5px] font-medium tracking-[-0.01em] text-fg-primary group-hover:text-accent-link">
                            {a.mode === "practice" ? "Latihan" : "Try-out"} · {categoryLabel}
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] tabular-nums text-fg-muted">
                            {meta || `${a.total_count} soal`}
                            <span className="text-fg-subtle"> · {formatDateID(a.submitted_at ?? a.started_at)}</span>
                          </span>
                        </Link>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {isAbandoned ? (
                            <Badge variant="neutral">{a.status === "expired" ? "Waktu habis" : "Ditinggalkan"}</Badge>
                          ) : tone ? (
                            <Badge
                              variant={tone.variant}
                              aria-label={`Skor ${a.score ?? 0} dari 100, ${tone.label}`}
                            >
                              {Number(a.score ?? 0).toFixed(1)}
                            </Badge>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => void repeatAttempt(a)}
                            disabled={Boolean(repeatingId)}
                            aria-label={`Ulangi ${a.mode === "practice" ? "latihan" : "try-out"} ${categoryLabel}`}
                            className="inline-flex h-11 items-center gap-1 rounded-lg px-2 text-[12.5px] font-semibold text-fg-secondary outline-none transition-[background-color,scale] duration-100 hover:bg-surface-raised hover:text-fg-primary active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-50"
                          >
                            {repeatingId === a.id ? (
                              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
                            ) : (
                              <RotateCcw className="size-3.5" aria-hidden />
                            )}
                            Ulangi
                          </button>
                          <Link
                            href={`/kuis/${a.id}`}
                            aria-label={`Ulas ${a.mode === "practice" ? "latihan" : "try-out"} ${categoryLabel}`}
                            className="inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[12.5px] font-semibold text-accent-link outline-none transition-[background-color,scale] duration-100 hover:bg-accent-soft active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                          >
                            Ulas
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                  </ul>
              )}
              {historyAttempts.length > HISTORY_PAGE_SIZE && (
                <nav
                  aria-label="Halaman riwayat kuis"
                  className="flex items-center justify-between gap-2 border-t border-hairline px-4 py-2.5"
                >
                  <p className="text-[12px] tabular-nums text-fg-muted" aria-live="polite">
                    {safeHistoryPage * HISTORY_PAGE_SIZE + 1}–
                    {Math.min((safeHistoryPage + 1) * HISTORY_PAGE_SIZE, historyAttempts.length)} dari{" "}
                    {historyAttempts.length}
                  </p>
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Halaman sebelumnya"
                      title="Halaman sebelumnya"
                      disabled={safeHistoryPage === 0}
                      onClick={() => setHistoryPage((p) => Math.max(0, Math.min(p, historyTotalPages - 1) - 1))}
                    >
                      <ChevronLeft aria-hidden />
                    </Button>
                    <span className="min-w-10 text-center text-[12px] font-medium tabular-nums text-fg-secondary">
                      {safeHistoryPage + 1} / {historyTotalPages}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Halaman berikutnya"
                      title="Halaman berikutnya"
                      disabled={safeHistoryPage >= historyTotalPages - 1}
                      onClick={() => setHistoryPage((p) => Math.min(historyTotalPages - 1, Math.min(p, historyTotalPages - 1) + 1))}
                    >
                      <ChevronRight aria-hidden />
                    </Button>
                  </div>
                </nav>
              )}
            </section>

            <ul className="space-y-2 px-1 text-[12.5px] leading-relaxed text-fg-muted">
              <li className="flex items-start gap-2">
                <Timer className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  {mode === "tryout"
                    ? "Timer berjalan di server. Jika waktu habis, jawaban yang sudah tersimpan dinilai otomatis."
                    : "Mode latihan tidak punya batas waktu. Pembahasan tampil setelah kamu mengirim jawaban."}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>Sesi yang belum selesai muncul sebagai “Lanjutkan sesi” dan tidak dihitung dalam rata-rata.</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-3.5 text-center">
      <div className="font-display text-[22px] font-semibold leading-[1.1] tracking-[-0.015em] tabular-nums text-fg-primary">
        {value}
      </div>
      <div className="mt-0.5 text-[11.5px] text-fg-muted">{label}</div>
    </div>
  );
}
