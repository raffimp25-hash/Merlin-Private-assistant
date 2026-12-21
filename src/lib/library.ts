import type { FormulaMeta, LibraryType, ProblemMeta } from "./db-types";
import { CATEGORIES, categoryTone } from "./app-config";

export type LibraryGroup = "all" | "material" | "formula" | "problem" | "research";

export const LIBRARY_TABS: { value: LibraryGroup; label: string; types: LibraryType[] }[] = [
  { value: "all", label: "Semua", types: [] },
  { value: "material", label: "Materi", types: ["material"] },
  { value: "formula", label: "Rumus", types: ["formula"] },
  { value: "problem", label: "Bank Soal", types: ["problem"] },
  { value: "research", label: "Riset & Referensi", types: ["research_idea", "thesis_ref"] },
];

export function groupTypes(group: LibraryGroup): LibraryType[] {
  return LIBRARY_TABS.find((t) => t.value === group)?.types ?? [];
}

export function groupForType(type: string): LibraryGroup {
  if (type === "material") return "material";
  if (type === "formula") return "formula";
  if (type === "problem") return "problem";
  if (type === "research_idea" || type === "thesis_ref") return "research";
  return "all";
}

/** Category chips shown for each library group (all 9 categories in a single rail). */
export function categoriesForGroup(_group: LibraryGroup): { key: string; label: string }[] {
  void _group;
  return CATEGORIES.map((c) => ({ key: c.key, label: c.label }));
}

/** Static Tailwind classes per category tone (kept literal so the compiler picks them up). */
export const TONE_CLASS: Record<string, string> = {
  mtk: "bg-cat-mtk-soft text-cat-mtk",
  fisika: "bg-cat-fisika-soft text-cat-fisika",
  elektronika: "bg-cat-elektronika-soft text-cat-elektronika",
  komputer: "bg-cat-komputer-soft text-cat-komputer",
  jaringan: "bg-cat-jaringan-soft text-cat-jaringan",
};

export function toneClassForCategory(category: string | null | undefined) {
  if (!category) return TONE_CLASS.mtk;
  return TONE_CLASS[categoryTone(category)] ?? TONE_CLASS.mtk;
}

export function difficultyLabel(d: string | undefined | null) {
  if (d === "mudah") return "Mudah";
  if (d === "sulit") return "Sulit";
  return "Sedang";
}

export function difficultyClass(d: string | undefined | null) {
  if (d === "mudah") return "bg-ok-bg text-ok-fg";
  if (d === "sulit") return "bg-danger-bg text-danger-fg";
  return "bg-warn-bg text-warn-fg";
}

export function readFormulaMeta(metadata: unknown): Partial<FormulaMeta> {
  if (!metadata || typeof metadata !== "object") return {};
  const m = metadata as Record<string, unknown>;
  const variables = Array.isArray(m.variables)
    ? m.variables
        .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
        .map((v) => ({
          symbol: String(v.symbol ?? ""),
          meaning: String(v.meaning ?? ""),
          ...(typeof v.unit === "string" && v.unit ? { unit: v.unit } : {}),
        }))
    : [];
  return {
    latex: typeof m.latex === "string" ? m.latex : "",
    description: typeof m.description === "string" ? m.description : undefined,
    variables,
    example: typeof m.example === "string" ? m.example : "",
  };
}

export function readProblemMeta(metadata: unknown): Partial<ProblemMeta> {
  if (!metadata || typeof metadata !== "object") return {};
  const m = metadata as Record<string, unknown>;
  const options = Array.isArray(m.options) ? m.options.map((o) => String(o)) : [];
  const answerNum = typeof m.answer === "number" ? m.answer : Number(m.answer);
  return {
    question: typeof m.question === "string" ? m.question : "",
    options,
    answer: Number.isInteger(answerNum) ? answerNum : -1,
    explanation: typeof m.explanation === "string" ? m.explanation : "",
    topic: typeof m.topic === "string" ? m.topic : undefined,
    difficulty:
      m.difficulty === "mudah" || m.difficulty === "sedang" || m.difficulty === "sulit"
        ? m.difficulty
        : undefined,
  };
}

export function readStringArray(metadata: unknown, key: string): string[] {
  if (!metadata || typeof metadata !== "object") return [];
  const v = (metadata as Record<string, unknown>)[key];
  return Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean) : [];
}

export function readString(metadata: unknown, key: string): string | null {
  if (!metadata || typeof metadata !== "object") return null;
  const v = (metadata as Record<string, unknown>)[key];
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export function hostOfUrl(url: string | null | undefined) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
