export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Merlin";
export const APP_DESCRIPTION =
  "Asisten pribadimu untuk belajar dan mencatat: catatan, jurnal, bookmark, pustaka teknik, bank rumus, bank soal, dan kuis.";
export const APP_TAGLINE = "Asisten pribadimu untuk belajar & mencatat";

/** Category keys used in the library and their Indonesian labels. */
export const CATEGORIES = [
  { key: "matematika", label: "Matematika", tone: "mtk" },
  { key: "fisika", label: "Fisika", tone: "fisika" },
  { key: "elektronika", label: "Elektronika & Elektro", tone: "elektronika" },
  { key: "komputer", label: "Komputer & Sistem Digital", tone: "komputer" },
  { key: "jaringan", label: "Jaringan & Infrastruktur", tone: "jaringan" },
  { key: "umum", label: "Pengetahuan Umum", tone: "mtk" },
  { key: "riset", label: "Riset & Skripsi", tone: "komputer" },
  { key: "kampus", label: "Info Kampus", tone: "jaringan" },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c.label]),
);

export const TYPE_LABEL: Record<string, string> = {
  material: "Materi",
  formula: "Rumus",
  problem: "Soal",
  research_idea: "Ide Riset",
  thesis_ref: "Referensi",
  program: "Prodi",
  admission: "Jalur Masuk",
};

export function categoryTone(category: string): string {
  return CATEGORIES.find((c) => c.key === category)?.tone ?? "mtk";
}
