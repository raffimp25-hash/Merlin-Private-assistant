"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock,
  CloudUpload,
  Contrast,
  Flag,
  Keyboard,
  LayoutGrid,
  ListChecks,
  Loader2,
  RefreshCw,
  Send,
  Timer,
  X,
} from "lucide-react";
import { cn, formatDateID } from "@/lib/utils";
import { scoreBand, scoreBandClass, scoreVerdict } from "@/lib/format";
import { extractPlainPreview } from "@/lib/preview/extractPlainPreview";
import { CATEGORY_LABEL } from "@/lib/app-config";
import {
  formatTime,
  normalizeAnswers,
} from "@/lib/quiz-grade";
import type { QuizAttemptPayload, QuizQuestion, QuizResultRow } from "@/lib/db-types";
import { createClient } from "@/lib/supabase/client";
import { InlineMath, Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog, Sheet } from "@/components/ui/dialog";

type SyncState = "idle" | "saving" | "saved" | "error";

function letterFor(i: number) {
  return String.fromCharCode(65 + i);
}

function plainPreview(md: string) {
  return extractPlainPreview(md, 160);
}

export function QuizPlayer({
  attemptId,
  initial,
  initialError = null,
}: {
  attemptId: string;
  initial: QuizAttemptPayload | null;
  initialError?: string | null;
}) {
  const router = useRouter();
  const [payload, setPayload] = React.useState<QuizAttemptPayload | null>(initial);
  const [loadError, setLoadError] = React.useState<string | null>(
    initialError ?? (!initial ? "Tidak dapat memuat kuis. Periksa koneksi internetmu lalu coba lagi." : null),
  );
  const [loading, setLoading] = React.useState(!initial && !initialError);
  const [answers, setAnswers] = React.useState<Record<string, number>>(() => normalizeAnswers(initial?.answers ?? {}));
  const answersRef = React.useRef(answers);
  const [index, setIndex] = React.useState(0);
  const [serverNowMs, setServerNowMs] = React.useState(() => {
    const raw = initial?.server_now;
    const t = raw ? new Date(raw).getTime() : NaN;
    return Number.isFinite(t) ? t : Date.now();
  });
  const [initialOffset] = React.useState(() => serverNowMs - Date.now());
  const offsetRef = React.useRef(initialOffset);
  const [syncState, setSyncState] = React.useState<SyncState>("idle");
  const [submitting, setSubmitting] = React.useState(false);
  const submittingRef = React.useRef(false);
  const syncingRef = React.useRef(false);
  const syncAgainRef = React.useRef(false);
  const syncTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSubmitRef = React.useRef(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);

  const attempt = payload?.attempt;
  const questions: QuizQuestion[] = payload?.questions ?? [];
  const results: QuizResultRow[] | null = payload?.results ?? null;
  const inProgress = attempt?.status === "in_progress";
  const isTryout = attempt?.mode === "tryout";
  const isPractice = attempt?.mode === "practice";

  const remaining = React.useMemo(() => {
    if (!attempt || !inProgress || !isTryout) return null;
    const deadline = new Date(attempt.deadline_at).getTime();
    return Math.max(0, deadline - serverNowMs);
  }, [attempt, inProgress, isTryout, serverNowMs]);

  const applyServerNow = React.useCallback((iso: string | undefined) => {
    if (!iso) return;
    const t = new Date(iso).getTime();
    if (!Number.isFinite(t)) return;
    offsetRef.current = t - Date.now();
    setServerNowMs(t);
  }, []);

  const loadAttempt = React.useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("get_quiz_attempt", { p_attempt_id: attemptId });
      if (error) throw error;
      const next = data as QuizAttemptPayload | null;
      if (!next || next.error) {
        setLoadError(next?.error === "NOT_FOUND" ? "Kuis tidak ditemukan." : "Tidak dapat memuat kuis.");
        setPayload(null);
        return;
      }
      setPayload(next);
      const a = normalizeAnswers(next.answers ?? {});
      answersRef.current = a;
      setAnswers(a);
      applyServerNow(next.server_now);
    } catch {
      setLoadError("Tidak dapat memuat kuis. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [attemptId, applyServerNow]);

  // Tick the server clock while a timed attempt is running.
  const timedAttemptLive = Boolean(attempt && attempt.status === "in_progress" && attempt.mode === "tryout");
  React.useEffect(() => {
    if (!timedAttemptLive) return;
    const tick = () => setServerNowMs(Date.now() + offsetRef.current);
    tick();
    const id = window.setInterval(tick, 500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [timedAttemptLive]);

  // The recursive `doSync()` retry inside `finally` is intentional.
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const doSync = React.useCallback(async () => {
    if (submittingRef.current) return;
    if (syncingRef.current) {
      syncAgainRef.current = true;
      return;
    }
    syncingRef.current = true;
    setSyncState("saving");
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("sync_quiz_answers", {
        p_attempt_id: attemptId,
        p_answers: answersRef.current,
      });
      if (error) throw error;
      const res = data as { ok?: boolean; status?: string; server_now?: string; error?: string } | null;
      applyServerNow(res?.server_now);
      if (res && res.ok === false) {
        if (res.status && res.status !== "in_progress") {
          // The deadline passed on the server: pull the authoritative final state.
          syncingRef.current = false;
          syncAgainRef.current = false;
          setSyncState("idle");
          await loadAttempt();
          return;
        }
        throw new Error(res.error ?? "sync");
      }
      setSyncState("saved");
    } catch {
      setSyncState("error");
    } finally {
      syncingRef.current = false;
      if (syncAgainRef.current) {
        syncAgainRef.current = false;
        if (!submittingRef.current) void doSync();
      }
    }
  }, [attemptId, applyServerNow, loadAttempt]);

  const scheduleSync = React.useCallback(() => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncTimerRef.current = null;
      void doSync();
    }, 700);
  }, [doSync]);

  const submit = React.useCallback(
    async (auto = false) => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);
      setSubmitError(null);
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      try {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("submit_quiz_attempt", {
          p_attempt_id: attemptId,
          p_answers: answersRef.current,
        });
        if (error) throw error;
        const next = data as QuizAttemptPayload | null;
        if (!next || next.error) throw new Error(next?.error ?? "submit");
        const a = normalizeAnswers(next.answers ?? answersRef.current);
        answersRef.current = a;
        setAnswers(a);
        applyServerNow(next.server_now);
        setPayload(next);
        setConfirmOpen(false);
        setNavOpen(false);
        setSyncState("idle");
        setIndex(0);
        window.scrollTo({ top: 0 });
        router.refresh();
      } catch {
        if (auto) {
          setSubmitError(
            "Waktu habis, tetapi jawaban belum terkirim karena koneksi bermasalah. Periksa internetmu lalu tekan “Kirim jawaban sekarang”.",
          );
        } else {
          setSubmitError("Gagal mengirim jawaban. Periksa koneksi internetmu lalu coba lagi.");
        }
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [attemptId, applyServerNow, router],
  );

  // Auto-submit when the timer reaches zero.
  React.useEffect(() => {
    if (remaining == null || remaining > 0 || !inProgress) return;
    if (autoSubmitRef.current || submittingRef.current) return;
    autoSubmitRef.current = true;
    void submit(true);
  }, [remaining, inProgress, submit]);

  // Warn before closing the tab while an attempt is still running.
  React.useEffect(() => {
    if (!inProgress) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [inProgress]);

  // Clear pending timers on unmount.
  React.useEffect(
    () => () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    },
    [],
  );

  function choose(qid: string, optionIndex: number) {
    if (!inProgress || submittingRef.current || autoSubmitRef.current) return;
    if (answersRef.current[qid] === optionIndex) return;
    const next = { ...answersRef.current, [qid]: optionIndex };
    answersRef.current = next;
    setAnswers(next);
    setSyncState("saving");
    scheduleSync();
  }

  function go(nextIndex: number) {
    if (nextIndex < 0 || nextIndex >= questions.length) return;
    setIndex(nextIndex);
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 py-24 text-sm text-fg-muted" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Memuat kuis…
      </div>
    );
  }

  if (loadError || !attempt) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <AlertTriangle className="size-7 text-danger-fg" aria-hidden />
        <p role="alert" className="text-sm text-fg-primary">
          {loadError ?? "Kuis tidak ditemukan."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {loadError !== "Kuis tidak ditemukan." && (
            <Button type="button" variant="outline" onClick={() => void loadAttempt()}>
              <RefreshCw aria-hidden />
              Coba lagi
            </Button>
          )}
          <Button asChild variant="secondary">
            <Link href="/kuis">Kembali ke Kuis</Link>
          </Button>
        </div>
      </div>
    );
  }

  const modeLabel = isPractice ? "Latihan" : "Try-out";
  const categoryLabel = attempt.category ? CATEGORY_LABEL[attempt.category] ?? attempt.category : "Semua kategori";
  const answeredCount = questions.reduce((n, q) => n + (answers[q.id] != null ? 1 : 0), 0);
  const totalCount = questions.length || attempt.total_count;

  const syncIndicator =
    !inProgress ? null : syncState === "saving" ? (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted" role="status">
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        Menyimpan…
      </span>
    ) : syncState === "saved" ? (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ok-fg" role="status">
        <CloudUpload className="size-3.5" aria-hidden />
        Tersimpan
      </span>
    ) : syncState === "error" ? (
      <button
        type="button"
        onClick={() => void doSync()}
        className="inline-flex items-center gap-1.5 rounded-[8px] px-1.5 text-[12px] font-medium text-danger-fg hover:bg-danger-bg"
        title="Coba simpan ulang"
      >
        <AlertTriangle className="size-3.5" aria-hidden />
        Gagal menyimpan · Coba lagi
      </button>
    ) : (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted">
        <CloudUpload className="size-3.5" aria-hidden />
        Tersimpan otomatis
      </span>
    );

  return (
    <div className="flex flex-1 flex-col">
      {/* Player header */}
      <header className="sticky top-0 z-10 border-b border-hairline bg-canvas pt-safe md:top-14">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-2 sm:px-4">
          {inProgress ? (
            <button
              type="button"
              onClick={() => setExitOpen(true)}
              aria-label="Keluar dari kuis"
              title="Keluar (progres tersimpan sampai batas waktu)"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-fg-primary outline-none transition-[background-color,scale] duration-100 hover:bg-surface-raised active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <ArrowLeft className="size-5" aria-hidden />
            </button>
          ) : (
            <Link
              href="/kuis"
              aria-label="Kembali ke daftar kuis"
              title="Kembali ke daftar kuis"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-fg-primary outline-none transition-[background-color,scale] duration-100 hover:bg-surface-raised active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <ArrowLeft className="size-5" aria-hidden />
            </Link>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-[-0.01em] text-fg-primary">
              {modeLabel} · {categoryLabel}
            </p>
            <p className="truncate text-[12px] text-fg-muted">
              {inProgress
                ? `${answeredCount}/${totalCount} terjawab`
                : `${attempt.status === "expired" ? "Waktu habis" : "Selesai"} · ${formatDateID(attempt.submitted_at ?? attempt.started_at)}`}
            </p>
          </div>

          {inProgress && remaining != null && (
            <div
              role="timer"
              aria-label={`Sisa waktu ${formatTime(remaining)}`}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold tabular-nums",
                remaining <= 60_000
                  ? "border-danger-border bg-danger-bg text-danger-fg"
                  : "border-hairline bg-surface text-fg-primary",
              )}
            >
              <Timer className="size-4" aria-hidden />
              {formatTime(remaining)}
            </div>
          )}
          {inProgress && isPractice && (
            <span className="hidden h-9 shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-[13px] font-medium text-fg-muted sm:inline-flex">
              <Clock className="size-4" aria-hidden />
              Tanpa batas waktu
            </span>
          )}
        </div>
      </header>

      {inProgress ? (
        <ActiveAttempt
          attempt={attempt}
          questions={questions}
          answers={answers}
          index={index}
          onChoose={choose}
          remaining={remaining}
          isTryout={isTryout}
          syncIndicator={syncIndicator}
          submitting={submitting}
          submitError={submitError}
          onOpenConfirm={() => setConfirmOpen(true)}
          onRequestExit={() => setExitOpen(true)}
          onRetryLoad={() => void loadAttempt()}
          navOpen={navOpen}
          setNavOpen={setNavOpen}
          go={go}
        />
      ) : (
        <ResultsView
          attempt={attempt}
          questions={questions}
          answers={answers}
          results={results}
          isPractice={isPractice}
        />
      )}

      {/* Submit confirmation */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!submitting) setConfirmOpen(open);
        }}
        title="Kirim jawaban sekarang?"
        description={
          answeredCount < totalCount
            ? `Masih ada ${totalCount - answeredCount} soal yang belum dijawab dan akan dihitung salah. Jawaban tidak bisa diubah setelah dikirim.`
            : "Semua soal sudah terjawab. Jawaban tidak bisa diubah setelah dikirim."
        }
        confirmLabel={submitting ? "Mengirim…" : "Kirim jawaban"}
        cancelLabel="Periksa lagi"
        onConfirm={() => void submit(false)}
      />

      {/* Exit confirmation (Esc) */}
      <ConfirmDialog
        open={exitOpen}
        onOpenChange={setExitOpen}
        title="Keluar dari kuis?"
        description={
          isPractice
            ? "Progres jawabanmu tersimpan otomatis di server. Kamu bisa melanjutkan sesi ini kapan pun dari daftar “Lanjutkan sesi”."
            : "Progres jawabanmu tersimpan otomatis di server selama batas waktu belum habis. Kamu bisa melanjutkan sesi ini dari daftar “Lanjutkan sesi”."
        }
        confirmLabel="Keluar ke daftar kuis"
        cancelLabel="Lanjut mengerjakan"
        onConfirm={() => router.push("/kuis")}
      />
    </div>
  );
}

function ActiveAttempt({
  attempt,
  questions,
  answers,
  index,
  onChoose,
  remaining,
  isTryout,
  syncIndicator,
  submitting,
  submitError,
  onOpenConfirm,
  onRequestExit,
  onRetryLoad,
  navOpen,
  setNavOpen,
  go,
}: {
  attempt: NonNullable<QuizAttemptPayload["attempt"]>;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  index: number;
  onChoose: (qid: string, optionIndex: number) => void;
  remaining: number | null;
  isTryout: boolean;
  syncIndicator: React.ReactNode;
  submitting: boolean;
  submitError: string | null;
  onOpenConfirm: () => void;
  onRequestExit: () => void;
  onRetryLoad: () => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
  go: (i: number) => void;
}) {
  const [flagged, setFlagged] = React.useState<Set<string>>(new Set());
  const current = questions[Math.min(index, questions.length - 1)];
  const total = questions.length;
  const answeredCount = questions.reduce((n, q) => n + (answers[q.id] != null ? 1 : 0), 0);
  const expiredLock = isTryout && remaining != null && remaining <= 0;
  const last = index >= total - 1;
  const optionCount = current?.options?.length ?? 0;

  const toggleFlag = React.useCallback((qid: string) => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid);
      else next.add(qid);
      return next;
    });
  }, []);

  // Keyboard-first quiz controls (Audit v4 §4B): 1–4, F, ←/→, Enter, Esc.
  React.useEffect(() => {
    if (!current) return;
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key >= "1" && e.key <= "4") {
        const i = Number(e.key) - 1;
        if (i < (current.options?.length ?? 0) && !expiredLock && !submitting) {
          e.preventDefault();
          onChoose(current.id, i);
        }
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFlag(current.id);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (index < total - 1) go(index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (index > 0) go(index - 1);
      } else if (e.key === "Enter") {
        if (target && (target.tagName === "BUTTON" || target.tagName === "A" || target.tagName === "SUMMARY")) return;
        if (target && target.getAttribute("role") === "radio") return;
        e.preventDefault();
        if (index < total - 1) go(index + 1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onRequestExit();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, index, total, expiredLock, submitting, onChoose, go, toggleFlag, onRequestExit]);

  if (!current) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <p className="text-sm text-fg-primary">Soal untuk percobaan ini tidak tersedia.</p>
        <Button type="button" variant="outline" onClick={onRetryLoad}>
          <RefreshCw aria-hidden />
          Muat ulang
        </Button>
      </div>
    );
  }

  const selected = answers[current.id];
  const isFlagged = flagged.has(current.id);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-0 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:grid lg:grid-cols-[minmax(0,1fr)_252px] lg:gap-8 lg:px-4 lg:pb-10 lg:pt-6">
      <div className="min-w-0 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-0">
        {expiredLock && !submitting && (
          <div
            role="alert"
            className="mb-4 flex flex-col gap-3 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-[13px] text-danger-fg sm:flex-row sm:items-center"
          >
            <p className="flex-1 leading-relaxed">
              {submitError ?? "Waktu habis. Jawaban sedang dikirim untuk dinilai…"}
            </p>
            <Button type="button" size="sm" variant="outline" onClick={onOpenConfirm} className="self-start border-danger-border text-danger-fg hover:bg-danger/10 sm:self-auto">
              <Send aria-hidden />
              Kirim jawaban sekarang
            </Button>
          </div>
        )}
        {!expiredLock && submitError && (
          <div
            role="alert"
            className="mb-4 flex flex-col gap-3 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-[13px] text-danger-fg sm:flex-row sm:items-center"
          >
            <p className="flex-1 leading-relaxed">{submitError}</p>
            <Button type="button" size="sm" variant="outline" onClick={onOpenConfirm} className="self-start border-danger-border text-danger-fg hover:bg-danger/10 sm:self-auto">
              Coba kirim lagi
            </Button>
          </div>
        )}

        {/* Progress */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] font-medium text-fg-muted">
            <span className="rounded-md bg-surface-raised px-2.5 py-1 text-fg-primary">
              Soal {index + 1} / {total}
            </span>
            {current.difficulty && (
              <span className="hidden capitalize sm:inline">{current.difficulty}</span>
            )}
            {current.topic && <span className="hidden truncate sm:inline">· {current.topic}</span>}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFlag(current.id)}
              aria-pressed={isFlagged}
              aria-label={isFlagged ? "Hapus tanda ragu-ragu (F)" : "Tandai ragu-ragu (F)"}
              title="Tandai ragu-ragu (F)"
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,border-color,color,scale] duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                isFlagged
                  ? "border-warn-fg/40 bg-warn-bg text-warn-fg"
                  : "border-hairline bg-surface text-fg-muted hover:text-fg-primary",
              )}
            >
              <Flag className={cn("size-3.5", isFlagged && "fill-current")} aria-hidden />
              <span className="hidden sm:inline">Ragu-ragu</span>
            </button>
            <div className="hidden sm:block">{syncIndicator}</div>
          </div>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-raised" aria-hidden>
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${total > 0 ? (answeredCount / total) * 100 : 0}%` }}
          />
        </div>

        {/* Question card */}
        <Card className="mt-4 p-4 sm:p-6">
          <h1 className="text-[12.5px] font-semibold text-fg-secondary">Soal {index + 1}</h1>
          <div className="mt-1.5">
            <Markdown content={current.question} />
          </div>

          <div
            className="mt-4 grid gap-2.5"
            role="radiogroup"
            aria-label={`Pilihan jawaban soal ${index + 1}`}
          >
            {(current.options ?? []).map((opt, i) => {
              const active = selected === i;
              return (
                <m.button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={submitting || expiredLock}
                  onClick={() => onChoose(current.id, i)}
                  whileTap={submitting || expiredLock ? undefined : { scale: 0.985 }}
                  transition={{ duration: 0.22 }}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[15px] leading-relaxed text-fg-primary transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70",
                    active
                      ? "border-accent bg-accent-soft ring-2 ring-accent/25"
                      : "border-hairline bg-surface hover:border-control hover:bg-surface-raised",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border text-[13px] font-semibold",
                      active
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-control bg-surface text-fg-muted",
                    )}
                    aria-hidden
                  >
                    {letterFor(i)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <InlineMath>{opt}</InlineMath>
                  </span>
                  {active && (
                    <m.span
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.22 }}
                      className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
                      aria-hidden
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </m.span>
                  )}
                </m.button>
              );
            })}
          </div>
          {optionCount === 0 && (
            <p className="mt-4 rounded-xl border border-hairline bg-surface-raised px-3 py-2 text-[13px] text-fg-muted">
              Soal ini tidak memiliki pilihan jawaban. Lewati dan lanjut ke soal berikutnya.
            </p>
          )}
        </Card>

        <p className="mt-3 hidden items-center gap-1.5 px-1 text-[12px] text-fg-subtle lg:flex">
          <Keyboard className="size-3.5" aria-hidden />
          <span>
            Pintasan: <kbd className="rounded border border-hairline bg-surface px-1">1–4</kbd> pilih ·{" "}
            <kbd className="rounded border border-hairline bg-surface px-1">F</kbd> ragu-ragu ·{" "}
            <kbd className="rounded border border-hairline bg-surface px-1">←</kbd>/
            <kbd className="rounded border border-hairline bg-surface px-1">→</kbd> pindah ·{" "}
            <kbd className="rounded border border-hairline bg-surface px-1">Esc</kbd> keluar
          </span>
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 sm:hidden">{syncIndicator}</div>

        {/* Desktop navigation buttons */}
        <div className="mt-5 hidden items-center justify-between gap-3 lg:flex">
          <Button
            type="button"
            variant="outline"
            onClick={() => go(Math.max(0, index - 1))}
            disabled={index === 0}
          >
            <ChevronLeft aria-hidden />
            Sebelumnya
          </Button>
          <div className="flex items-center gap-2">
            {last ? (
              <Button type="button" onClick={onOpenConfirm} disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
                {submitting ? "Mengirim…" : "Kirim jawaban"}
              </Button>
            ) : (
              <Button type="button" onClick={() => go(index + 1)} disabled={submitting}>
                Berikutnya
                <ChevronRight aria-hidden />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop navigator */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold tracking-[-0.01em]">Navigasi soal</h2>
              <span className="text-[12px] tabular-nums text-fg-muted">
                {answeredCount}/{total}
              </span>
            </div>
            <NavigatorGrid
              questions={questions}
              answers={answers}
              flagged={flagged}
              index={index}
              onPick={go}
            />
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px] bg-accent" aria-hidden /> Terjawab
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px] border border-control bg-surface" aria-hidden /> Belum
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Flag className="size-3 text-warn-fg" aria-hidden /> Ragu-ragu
              </span>
            </div>
          </Card>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onOpenConfirm}
            disabled={submitting || expiredLock}
          >
            <Send aria-hidden />
            Selesai &amp; kirim
          </Button>
          <p className="px-1 text-[12px] leading-relaxed text-fg-muted">
            {attempt.mode === "tryout"
              ? "Timer berjalan di server. Jawaban tersimpan otomatis setiap kali kamu memilih."
              : "Tidak ada batas waktu. Kirim jawaban kapan pun untuk melihat skor dan pembahasan."}
          </p>
        </div>
      </aside>

      {/* Mobile / tablet bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-surface pb-safe md:left-[72px] lg:hidden">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-2 px-3 sm:px-4">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Sebelumnya"
            title="Sebelumnya"
            onClick={() => go(Math.max(0, index - 1))}
            disabled={index === 0}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={() => setNavOpen(true)}
            aria-label={`Daftar soal, ${answeredCount} dari ${total} terjawab`}
          >
            <LayoutGrid aria-hidden />
            {index + 1}/{total}
          </Button>
          {last ? (
            <Button type="button" className="flex-1" onClick={onOpenConfirm} disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
              {submitting ? "Mengirim…" : "Kirim"}
            </Button>
          ) : (
            <Button type="button" className="flex-1" onClick={() => go(index + 1)} disabled={submitting}>
              Berikutnya
              <ChevronRight aria-hidden />
            </Button>
          )}
        </div>
      </div>

      {/* Mobile navigator sheet */}
      <Sheet
        open={navOpen}
        onOpenChange={setNavOpen}
        title="Daftar soal"
        description={`${answeredCount} dari ${total} soal terjawab. Pilih nomor untuk berpindah.`}
      >
        <NavigatorGrid questions={questions} answers={answers} flagged={flagged} index={index} onPick={go} />
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-accent" aria-hidden /> Terjawab
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] border border-control bg-surface" aria-hidden /> Belum
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Flag className="size-3 text-warn-fg" aria-hidden /> Ragu-ragu
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setNavOpen(false);
              onOpenConfirm();
            }}
            disabled={submitting || expiredLock}
          >
            <Send aria-hidden />
            Selesai
          </Button>
        </div>
      </Sheet>

    </div>
  );
}

function NavigatorGrid({
  questions,
  answers,
  flagged,
  index,
  onPick,
}: {
  questions: QuizQuestion[];
  answers: Record<string, number>;
  flagged: Set<string>;
  index: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-5" role="group" aria-label="Nomor soal">
      {questions.map((q, i) => {
        const answered = answers[q.id] != null;
        const rag = flagged.has(q.id);
        const current = i === index;
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => onPick(i)}
            aria-current={current ? "true" : undefined}
            aria-label={`Soal ${i + 1}${answered ? ", sudah dijawab" : ", belum dijawab"}${rag ? ", ditandai ragu-ragu" : ""}`}
            className={cn(
              "relative grid h-10 place-items-center rounded-[9px] border text-sm font-semibold tabular-nums transition-[background-color,border-color,color,scale] duration-100 active:scale-[0.97]",
              answered
                ? "border-accent bg-accent text-accent-foreground hover:bg-accent-hover"
                : "border-hairline bg-surface text-fg-primary hover:border-control hover:bg-surface-raised",
              current && "ring-2 ring-accent/50 ring-offset-2 ring-offset-surface",
            )}
          >
            {i + 1}
            {rag && (
              <Flag
                className={cn(
                  "absolute right-1 top-1 size-2.5",
                  answered ? "fill-current text-accent-foreground" : "fill-current text-warn-fg",
                )}
                aria-hidden
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function ResultsView({
  attempt,
  questions,
  answers,
  results,
  isPractice,
}: {
  attempt: NonNullable<QuizAttemptPayload["attempt"]>;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  results: QuizResultRow[] | null;
  isPractice: boolean;
}) {
  const router = useRouter();
  const [onlyWrong, setOnlyWrong] = React.useState(false);
  const [retrying, setRetrying] = React.useState(false);
  const [retryError, setRetryError] = React.useState<string | null>(null);
  const resultMap = React.useMemo(() => {
    const map = new Map<string, QuizResultRow>();
    (results ?? []).forEach((r) => map.set(r.id, r));
    return map;
  }, [results]);

  const rows = React.useMemo(
    () =>
      questions.map((q, i) => {
        const r = resultMap.get(q.id);
        const given = r ? r.your_answer : answers[q.id] ?? null;
        const answer = typeof r?.answer === "number" ? r.answer : typeof q.answer === "number" ? q.answer : null;
        const isCorrect = r ? r.correct : given != null && answer != null && given === answer;
        return { q, i, given, answer, isCorrect };
      }),
    [questions, resultMap, answers],
  );
  const wrongRows = React.useMemo(() => rows.filter((r) => !r.isCorrect), [rows]);
  const visibleRows = onlyWrong ? wrongRows : rows;

  async function retryWrong() {
    if (retrying || wrongRows.length === 0) return;
    setRetrying(true);
    setRetryError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("start_quiz_attempt", {
        p_mode: "practice",
        p_category: attempt.category || null,
        p_topic: null,
        p_count: Math.min(Math.max(wrongRows.length, 1), 50),
        p_duration_seconds: 0,
      });
      if (error) throw error;
      const res = data as { attempt?: { id?: string }; error?: string } | null;
      if (res?.error === "NO_PROBLEMS") {
        setRetryError("Belum ada cukup soal untuk melatih ulang soal yang salah.");
        return;
      }
      if (!res?.attempt?.id) throw new Error("attempt");
      router.push(`/kuis/${res.attempt.id}`);
    } catch {
      setRetryError("Tidak dapat memulai latih ulang. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setRetrying(false);
    }
  }

  const total = attempt.total_count || questions.length;
  const correct = attempt.correct_count ?? 0;
  const score = attempt.score ?? 0;
  const unanswered = questions.reduce((n, q) => {
    const r = resultMap.get(q.id);
    const given = r ? r.your_answer : answers[q.id];
    return n + (given == null ? 1 : 0);
  }, 0);

  const band = scoreBand(score);
  const scoreVerdictText = scoreVerdict(score);
  const ScoreIcon = band === "high" ? CheckCircle2 : band === "mid" ? Contrast : AlertTriangle;
  const scoreIconTone = band === "high" ? "text-ok-fg" : band === "mid" ? "text-mid-fg" : "text-warn-fg";

  const durationLabel = (() => {
    if (attempt.status !== "submitted" || !attempt.submitted_at) return null;
    const ms = new Date(attempt.submitted_at).getTime() - new Date(attempt.started_at).getTime();
    if (!Number.isFinite(ms) || ms < 0) return null;
    const sec = Math.round(ms / 1000);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m} mnt ${String(s).padStart(2, "0")} dtk`;
  })();

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 pb-12 pt-5 md:px-6">
      {attempt.status === "expired" && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-notice-fg/20 bg-notice-bg px-3.5 py-3 text-[13px] leading-relaxed text-notice-fg">
          <Timer className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>Waktu habis sebelum kamu menekan kirim. Jawaban yang sudah tersimpan dinilai otomatis.</p>
        </div>
      )}

      {/* Score summary */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div
            className={cn(
              "flex size-28 shrink-0 flex-col place-items-center justify-center gap-0.5 rounded-xl text-center",
              scoreBandClass(band),
            )}
            aria-label={`Skor ${score} dari 100`}
          >
            <ScoreIcon className={cn("size-5", scoreIconTone)} aria-hidden />
            <span className="text-[38px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{score}</span>
            <span className="text-[11px] font-medium opacity-80">dari 100</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-fg-secondary">
              {isPractice ? "Latihan" : "Try-out"} ·{" "}
              {attempt.category ? CATEGORY_LABEL[attempt.category] ?? attempt.category : "Semua kategori"}
            </p>
            <h1 className="mt-1 font-display text-[26px] font-semibold leading-[1.08] tracking-[-0.025em] md:text-[32px]">
              {scoreVerdictText}
            </h1>
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-[12px] text-fg-muted">Benar</dt>
                <dd className="font-semibold tabular-nums text-fg-primary">
                  {correct} <span className="font-normal text-fg-muted">/ {total}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-fg-muted">Tidak dijawab</dt>
                <dd className="font-semibold tabular-nums text-fg-primary">{unanswered}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-fg-muted">{durationLabel ? "Durasi" : "Tanggal"}</dt>
                <dd className="font-semibold tabular-nums text-fg-primary">
                  {durationLabel ?? formatDateID(attempt.submitted_at ?? attempt.started_at)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-hairline bg-surface-raised/50 px-5 py-3.5 sm:px-6">
          <Button asChild>
            <Link href="/kuis">
              <ListChecks aria-hidden />
              Kuis lainnya
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/pustaka?g=problem">
              <CircleHelp aria-hidden />
              Jelajahi bank soal
            </Link>
          </Button>
        </div>
      </Card>

      {/* Review */}
      <section aria-labelledby="pembahasan" className="mt-7">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="pembahasan" className="text-[18px] font-semibold tracking-[-0.015em]">
              Pembahasan
            </h2>
            <p className="text-[13px] text-fg-muted">Buka tiap soal untuk melihat jawabanmu, kunci, dan langkahnya.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {wrongRows.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant={onlyWrong ? "primary" : "outline"}
                aria-pressed={onlyWrong}
                onClick={() => setOnlyWrong((v) => !v)}
              >
                {onlyWrong ? "Tampilkan semua" : `Lihat yang salah saja (${wrongRows.length})`}
              </Button>
            )}
            {wrongRows.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void retryWrong()}
                disabled={retrying}
                aria-busy={retrying}
              >
                {retrying ? (
                  <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
                ) : (
                  <RefreshCw aria-hidden />
                )}
                Latih ulang {wrongRows.length} soal salah
              </Button>
            )}
          </div>
        </div>

        {retryError && (
          <p role="alert" className="mb-3 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-[13px] text-danger-fg">
            {retryError}
          </p>
        )}

        <ol className="space-y-2.5">
          {visibleRows.map(({ q, i, given, answer, isCorrect }) => {
            const answered = given != null;
            const defaultClosed = true;
            return (
              <ReviewItem
                key={q.id}
                index={i}
                question={q}
                given={given}
                answer={answer}
                isCorrect={isCorrect}
                answered={answered}
                defaultClosed={defaultClosed}
              />
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function ReviewItem({
  index,
  question,
  given,
  answer,
  isCorrect,
  answered,
  defaultClosed,
}: {
  index: number;
  question: QuizQuestion;
  given: number | null;
  answer: number | null;
  isCorrect: boolean;
  answered: boolean;
  defaultClosed: boolean;
}) {
  const [open, setOpen] = React.useState(!defaultClosed || !isCorrect);
  const statusTone = !answered
    ? "bg-surface-raised text-fg-muted"
    : isCorrect
      ? "bg-ok-bg text-ok-fg"
      : "bg-danger-bg text-danger-fg";
  const statusText = !answered ? "Tidak dijawab" : isCorrect ? "Benar" : "Salah";

  return (
    <li>
      <Card className={cn("overflow-hidden", open && "border-control/50")}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-start gap-3 px-3.5 py-3 text-left hover:bg-surface-raised/50 sm:px-4"
        >
          <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-[9px]", statusTone)}>
            {!answered ? (
              <span className="text-[12px] font-semibold tabular-nums">{index + 1}</span>
            ) : isCorrect ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <X className="size-4" aria-hidden />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-semibold", statusTone)}>
                {statusText}
              </span>
              <span className="text-[12px] text-fg-muted">Soal {index + 1}</span>
              {question.topic && <span className="text-[12px] text-fg-muted">· {question.topic}</span>}
            </span>
            <span className="mt-1 block line-clamp-2 text-sm leading-snug text-fg-primary">
              {plainPreview(question.question) || `Soal ${index + 1}`}
            </span>
          </span>
          <ChevronDown
            className={cn("mt-1.5 size-4 shrink-0 text-fg-muted transition-transform", open && "rotate-180")}
            aria-hidden
          />
        </button>

        {open && (
          <div className="border-t border-hairline px-3.5 pb-4 pt-3.5 sm:px-4">
            <Markdown content={question.question} />

            <div className="mt-3 grid gap-2">
              {(question.options ?? []).map((opt, i) => {
                const isKey = answer === i;
                const isGiven = given === i;
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border px-3 py-2.5 text-sm leading-relaxed",
                      isKey
                        ? "border-ok-fg/30 bg-ok-bg/60"
                        : isGiven
                          ? "border-danger-border bg-danger-bg/60"
                          : "border-hairline bg-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border text-[12px] font-semibold",
                        isKey
                          ? "border-success bg-success text-white dark:text-[#0b1a10]"
                          : isGiven
                            ? "border-danger bg-danger text-white dark:text-[#1a0b0b]"
                            : "border-control text-fg-muted",
                      )}
                      aria-hidden
                    >
                      {isKey ? <Check className="size-3.5" /> : isGiven ? <X className="size-3.5" /> : letterFor(i)}
                    </span>
                    <span className="min-w-0 flex-1 text-fg-primary">
                      <InlineMath>{opt}</InlineMath>
                      {isKey && (
                        <span className="ml-2 whitespace-nowrap text-[12px] font-semibold text-ok-fg">
                          Kunci
                        </span>
                      )}
                      {isGiven && !isKey && (
                        <span className="ml-2 whitespace-nowrap text-[12px] font-semibold text-danger-fg">
                          Jawabanmu
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
              {!answered && (
                <p className="text-[13px] text-fg-muted">
                  Kamu tidak memilih jawaban untuk soal ini.
                  {answer != null ? ` Jawaban yang benar: ${letterFor(answer)}.` : ""}
                </p>
              )}
            </div>

            {question.explanation && question.explanation.trim() && (
              <div className="mt-4 rounded-xl border border-hairline bg-surface-raised/50 p-3.5">
                <p className="mb-1.5 text-[12.5px] font-semibold text-fg-secondary">Pembahasan</p>
                <Markdown content={question.explanation} />
              </div>
            )}
            {question.answer == null && answer == null && (
              <p className="mt-3 text-[13px] text-fg-muted">Pembahasan belum tersedia untuk soal ini.</p>
            )}
          </div>
        )}
      </Card>
    </li>
  );
}
