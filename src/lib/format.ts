const numberFormatter = new Intl.NumberFormat("id-ID");

/** Formats thousands with Indonesian separators, e.g. 1645 -> "1.645". */
export function formatNumberId(n: number): string {
  return numberFormatter.format(n);
}

/** Semantic score bands used by Kuis (0–49 low, 50–74 mid, 75–100 high). */
export type ScoreBand = "low" | "mid" | "high";

export function scoreBand(score: number | null | undefined): ScoreBand | null {
  if (score == null || Number.isNaN(score)) return null;
  if (score < 50) return "low";
  if (score < 75) return "mid";
  return "high";
}

export function scoreBandClass(band: ScoreBand | null): string {
  if (band === "low") return "bg-warn-bg text-warn-fg";
  if (band === "mid") return "bg-mid-bg text-mid-fg";
  if (band === "high") return "bg-ok-bg text-ok-fg";
  return "bg-surface-raised text-fg-muted";
}

export function scoreVerdict(score: number): string {
  const band = scoreBand(score);
  if (band === "high") return "Mantap";
  if (band === "mid") return "Cukup baik";
  return "Perlu belajar lagi";
}
