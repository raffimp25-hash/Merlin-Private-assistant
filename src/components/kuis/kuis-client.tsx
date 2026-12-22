"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Contrast,
  ListChecks,
  Loader2,
  Play,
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
import { PageWorkspace, PanelToggleButton } from "@/components/workspace-panel";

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

const COUNT_OPTIONS = [10, 20, 30, 50];
const DURATION_OPTIONS = [
  { value: 300, label: "5 menit" },
  { value: 600, label: "10 menit" },
  { value: 900, label: "15 menit" },
  { value: 1200, label: "20 menit" },
  { value: 1800, label: "30 menit" },
];

function statusLabel(row: AttemptListRow) {
  if (row.status === "in_progress") return "Sedang dikerjakan";
  if (row.status === "expired") return "Waktu habis";
  return "Selesai";
}

const SCORE_BADGE: Record<string, { variant: "warn" | "mid" | "ok"; icon: React.ComponentType<{ className?: string }>; label: string }> = {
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
  const [panelOpen, setPanelOpen] = React.useState(false);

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

  async function start() {
    if (starting || available === 0) return;
    setStarting(true);
    setStartError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("start_quiz_attempt", {
        p_mode: mode,
        p_category: category || null,
        p_topic: null,
        p_count: count,
        p_duration_seconds: mode === "tryout" ? duration : 0,
      });
      if (error) throw error;
      const payload = data as { attempt?: { id?: string }; error?: string } | null;
      if (payload?.error === "NO_PROBLEMS") {
        setStartError("Belum ada soal yang cocok dengan pilihanmu. Coba kategori lain atau semua kategori.");
        return;
      }
      const id = payload?.attempt?.id;
      if (!id) throw new Error("attempt");
      router.push(`/kuis/${id}`);
    } catch {
      setStartError("Tidak dapat memulai sesi kuis. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setStarting(false);
    }
  }

  const sortedAttempts = React.useMemo(
    () =>
      [...initialAttempts].sort(
        (a, b) => Number(b.status === "in_progress") - Number(a.status === "in_progress"),
      ),
    [initialAttempts],
  );

  const stats = React.useMemo(() => {
    const total = initialAttempts.length;
    const completed = initialAttempts.filter((a) => a.status !== "in_progress" && a.score != null);
    const avg = completed.length
      ? Math.round(completed.reduce((sum, a) => sum + (a.score ?? 0), 0) / completed.length)
      : null;
    const best = completed.length ? Math.max(...completed.map((a) => a.score ?? 0)) : null;
    return { total, avg, best };
  }, [initialAttempts]);

  const noBank = totalProblems === 0;

  const panel = (
    <div className="pb-6">
      <section aria-label="Statistik sesi kuis" className="border-b border-hairline">
        <div className="grid grid-cols-3 divide-x divide-hairline">
          <StatCell label="Total sesi" value={formatNumberId(stats.total)} />
          <StatCell label="Rata-rata" value={stats.avg == null ? "—" : formatNumberId(stats.avg)} />
          <StatCell label="Terbaik" value={stats.best == null ? "—" : formatNumberId(stats.best)} />
        </div>
      </section>

      <section aria-labelledby="riwayat-kuis" className="pt-4">
        <h2
          id="riwayat-kuis"
          className="mb-2 px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle"
        >
          Riwayat kuis
        </h2>

        {sortedAttempts.length === 0 ? (
          <div className="mx-4 rounded-xl border border-dashed border-hairline-strong px-4 py-8 text-center">
            <div className="mx-auto mb-3 grid size-10 place-items-center rounded-lg bg-surface-raised text-fg-muted">
              <ClipboardList className="size-5" aria-hidden />
            </div>
            <p className="text-[14px] font-medium text-fg-primary">Belum ada riwayat sesi kuis</p>
            <p className="mx-auto mt-1 max-w-[30ch] text-[13px] leading-relaxed text-fg-muted">
              Hasil latihan dan try-out kamu akan tercatat di sini.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-hairline border-y border-hairline bg-surface">
            {sortedAttempts.map((a) => {
              const inProgress = a.status === "in_progress";
              const band = scoreBand(a.score);
              const tone = band ? SCORE_BADGE[band] : null;
              const title = `${a.mode === "practice" ? "Latihan" : "Try-out"} · ${
                a.category ? CATEGORY_LABEL[a.category] ?? a.category : "Semua kategori"
              }`;
              return (
                <li key={a.id}>
                  <Link
                    href={`/kuis/${a.id}`}
                    className="group flex min-h-14 items-center gap-2.5 px-4 py-2.5 outline-none transition-colors duration-150 ease-out hover:bg-surface-raised/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none"
                  >
                    {inProgress ? (
                      <span
                        aria-label="Sedang dikerjakan"
                        className="inline-flex h-7 min-w-[64px] shrink-0 items-center justify-center gap-1 rounded-md bg-accent-soft px-2 text-[12px] font-medium tabular-nums text-accent-link"
                      >
                        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
                        …
                      </span>
                    ) : tone ? (
                      <Badge
                        variant={tone.variant}
                        icon={tone.icon}
                        aria-label={`Skor ${a.score ?? 0} dari 100, ${tone.label}`}
                        className="h-7 min-w-[64px] shrink-0 justify-center px-2 text-[12px]"
                      >
                        {a.score ?? 0}/100
                      </Badge>
                    ) : (
                      <Badge className="h-7 min-w-[64px] shrink-0 justify-center px-2">—</Badge>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium tracking-[-0.01em] text-fg-primary group-hover:text-accent-link">
                        {title}
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-fg-muted">
                        {inProgress
                          ? `${statusLabel(a)} · ${formatRelativeID(a.started_at)}`
                          : `${a.correct_count ?? 0}/${a.total_count} benar · ${formatDateID(a.submitted_at ?? a.started_at)}`}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-fg-subtle transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-accent-link motion-reduce:transition-none"
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );

  return (
    <PageWorkspace
      panel={panel}
      panelLabel="Riwayat & statistik kuis"
      panelOpen={panelOpen}
      onPanelOpenChange={setPanelOpen}
    >
      <div className="border-b border-hairline px-4 pb-5 pt-5 md:px-8 md:pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.015em] md:text-[34px]">
              Kuis
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-fg-muted">
              Latihan dan try-out berskor dari bank soal Pustaka. Jawaban tersimpan otomatis, waktu dihitung di server.
            </p>
          </div>
          <PanelToggleButton
            open={panelOpen}
            onToggle={() => setPanelOpen((v) => !v)}
            label="Riwayat"
            className="mt-1"
          />
        </div>
      </div>

      <div className="px-4 py-5 md:px-8 md:py-6">
        {noBank ? (
          <div className="rounded-xl border border-hairline bg-surface px-5 py-12 text-center shadow-card-sm">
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
          <div className="max-w-[640px]">
            <section className="rounded-xl border border-hairline bg-surface p-5 shadow-card-sm sm:p-6">
              <h2 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em]">
                Mulai kuis baru
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                Tersedia <span className="tabular-nums">{formatNumberId(totalProblems)}</span> soal di bank soal.
                Setiap sesi kuis mengambil soal acak sesuai pilihanmu.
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
                  <Select id="quiz-category" value={category} onChange={(e) => setCategory(e.target.value)}>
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
                      disabled={countOptions.length === 0}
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
                      disabled={mode === "practice"}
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
                  className="w-full sm:w-auto"
                  onClick={() => void start()}
                  disabled={starting || available === 0}
                >
                  {starting ? (
                    <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
                  ) : (
                    <Play aria-hidden />
                  )}
                  {starting ? "Menyiapkan sesi kuis..." : "Mulai kuis"}
                </Button>

                <ul className="space-y-2 border-t border-hairline pt-4 text-[13px] leading-relaxed text-fg-muted">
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
                    <span>
                      Kamu boleh menutup halaman ini; sesi kuis berstatus &ldquo;Sedang dikerjakan&rdquo; bisa dilanjutkan
                      dari daftar riwayat.
                    </span>
                  </li>
                </ul>
              </div>
            </section>
          </div>
        )}
      </div>
    </PageWorkspace>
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
