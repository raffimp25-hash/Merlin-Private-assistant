/**
 * Deterministic helpers for authoring parameterized problem banks.
 * Every generated problem must have a computed correct option and plausible
 * distractors that differ from the correct answer.
 */
import { createHash } from "node:crypto";

export type ProblemDifficulty = "mudah" | "sedang" | "sulit";

export interface ProblemSeed {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  metadata: {
    question: string;
    options: string[];
    answer: number;
    explanation: string;
    topic: string;
    difficulty: ProblemDifficulty;
    generated: true;
  };
}

function hashSeed(s: string): number {
  const buf = createHash("sha256").update(s).digest();
  return buf.readUInt32LE(0);
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngFor(key: string) {
  return mulberry32(hashSeed(key));
}

/** Integer in [min, max] inclusive (deterministic RNG). */
export function randInt(r: () => number, min: number, max: number): number {
  return min + Math.floor(r() * (max - min + 1));
}

/** Pick a deterministic element from a non-empty array. */
export function pick<T>(r: () => number, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length) % arr.length];
}

export function shuffle<T>(r: () => number, input: readonly T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Format a number with up to `digits` decimals, trimming trailing zeros; hyphen-minus for negatives. */
export function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return String(n);
  const rounded = Number(n.toFixed(digits));
  return String(rounded);
}

/** Format with Indonesian thousands separators (dots) for plain integers. */
export function fmtInt(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function stripForSummary(s: string): string {
  return s
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\$[^$]*\$/g, " ")
    .replace(/\\[a-zA-Z]+(\{[^{}]*\})?/g, " ")
    .replace(/[{}^_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface BuildProblemInput {
  /** Slug prefix, e.g. "matematika-persamaan-linear". Final slug: `${prefix}-${index padded 3}`. */
  prefix: string;
  /** 1-based sequence number within the prefix. */
  index: number;
  /** Library category: matematika | fisika | elektronika | komputer | jaringan | umum */
  category: string;
  /** Topic slug, e.g. "persamaan-linear". */
  topic: string;
  /** Human title fragment, e.g. "Persamaan linear satu variabel". Title becomes `${titleTopic} (${index})`. */
  titleTopic: string;
  difficulty: ProblemDifficulty;
  tags: string[];
  question: string;
  /** The single correct answer, already formatted (no option letters). */
  correct: string;
  /** 3–4 plausible wrong answers, already formatted. Duplicates and the correct answer are removed. */
  distractors: string[];
  explanation: string;
}

/**
 * Builds a problem seed with a deterministic option order so the answer index is well distributed.
 * Throws when fewer than 3 distinct distractors survive (content bugs must fail loudly).
 */
export function buildProblem(input: BuildProblemInput): ProblemSeed {
  const slug = `${input.prefix}-${String(input.index).padStart(3, "0")}`;
  const correct = input.correct.trim();
  const seen = new Set<string>([normalizeOption(correct)]);
  const wrong: string[] = [];
  for (const d of input.distractors) {
    const t = d.trim();
    const key = normalizeOption(t);
    if (!t || seen.has(key)) continue;
    seen.add(key);
    wrong.push(t);
  }
  if (wrong.length < 3) {
    throw new Error(`${slug}: butuh minimal 3 pengecoh unik, hanya ada ${wrong.length}.`);
  }
  const chosenWrong = wrong.slice(0, 4);
  const r = rngFor(slug);
  const options = shuffle(r, [correct, ...chosenWrong]);
  const answer = options.indexOf(correct);
  if (answer < 0) throw new Error(`${slug}: jawaban benar hilang saat mengacak opsi.`);
  const summaryBase = stripForSummary(input.question).slice(0, 130).trim();
  const summary = `Latihan ${input.titleTopic.toLowerCase()}: ${summaryBase}${summaryBase.length >= 130 ? "…" : ""} Lengkapi dengan pembahasan langkah demi langkah.`;
  return {
    slug,
    title: `${input.titleTopic} (${input.index})`,
    category: input.category,
    summary,
    content: "",
    tags: Array.from(new Set([input.topic.split("/")[0], ...input.tags].map((t) => t.toLowerCase().trim()).filter(Boolean))).slice(0, 8),
    metadata: {
      question: input.question.trim(),
      options,
      answer,
      explanation: input.explanation.trim(),
      topic: input.topic,
      difficulty: input.difficulty,
      generated: true,
    },
  };
}

function normalizeOption(s: string) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}
