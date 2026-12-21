/** Shared helpers for the quiz UI (grading itself happens on the server). */

export function isCorrectAnswer(given: number | undefined, answer: number | undefined) {
  return typeof given === "number" && typeof answer === "number" && given === answer;
}

/** Remaining milliseconds computed from the server clock offset (never the device clock alone). */
export function remainingMs(deadlineAt: string, serverOffsetMs: number) {
  const now = Date.now() + serverOffsetMs;
  return Math.max(0, new Date(deadlineAt).getTime() - now);
}

export function formatTime(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function scoreTone(score: number | null | undefined) {
  if (score == null) return "muted" as const;
  if (score >= 80) return "success" as const;
  if (score >= 60) return "warning" as const;
  return "danger" as const;
}

export function normalizeAnswers(raw: Record<string, unknown>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw ?? {})) {
    if (v === null || v === undefined || v === "") continue;
    const n = typeof v === "number" ? v : Number(v);
    if (Number.isInteger(n) && n >= 0 && n <= 9) out[k] = n;
  }
  return out;
}
