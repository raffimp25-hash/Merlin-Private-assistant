/**
 * Validates content/pustaka/** — schema, uniqueness, LaTeX balance, and blueprint targets.
 * Usage: npm run check:content [-- --strict]
 */
import { countContent, formatIssue, loadContent, targetProblems, targetWarnings, validateContent } from "./lib/pustaka";

function main() {
  const strict = process.argv.includes("--strict");
  const { items, loadErrors } = loadContent();
  const issues = validateContent(items, loadErrors);
  const counts = countContent(items);
  const targets = targetWarnings(counts);

  const errors = issues.filter((i) => i.level === "error");
  const warnings = [...issues.filter((i) => i.level === "warning"), ...targets];

  console.log("Merlin — pemeriksaan konten Pustaka\n");
  console.log(`Total item: ${counts.total}`);
  console.log(`  Materi          : ${counts.materials}  (target 65–80)`);
  console.log(`  Rumus           : ${counts.formulas}  (target 400–600)`);
  console.log(`  Soal            : ${counts.problems}  (target 1.000–1.500)`);
  console.log(`  Ide riset       : ${counts.researchIdeas}  (target 15–20)`);
  console.log(`  Referensi OA    : ${counts.thesisRefs}  (target 20–30)`);
  console.log(`  Info kampus     : ${counts.programs} prodi, ${counts.admissions} jalur masuk\n`);

  console.log("Rincian per kategori:");
  for (const [cat, byType] of Object.entries(counts.byCategory).sort(([a], [b]) => a.localeCompare(b))) {
    const parts = Object.entries(byType)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([t, n]) => `${t}=${n}`)
      .join(", ");
    console.log(`  ${cat.padEnd(14)} ${parts}`);
  }
  console.log("");

  if (warnings.length) {
    console.log(`Peringatan (${warnings.length}):`);
    for (const w of warnings.slice(0, 60)) console.log("  " + formatIssue(w));
    if (warnings.length > 60) console.log(`  … dan ${warnings.length - 60} lainnya.`);
    console.log("");
  }

  if (errors.length) {
    console.log(`Kesalahan (${errors.length}):`);
    for (const e of errors.slice(0, 120)) console.log("  " + formatIssue(e));
    if (errors.length > 120) console.log(`  … dan ${errors.length - 120} lainnya.`);
    console.log("");
  }

  const missing = targetProblems(counts);
  if (missing.length) {
    console.log("Belum memenuhi target konten:");
    for (const t of missing) console.log("  - " + t);
    console.log("");
  }

  if (strict && (errors.length || warnings.length || missing.length)) {
    console.error("check:content gagal (mode --strict).");
    process.exit(1);
  }
  if (errors.length) {
    console.error(`check:content gagal: ${errors.length} kesalahan.`);
    process.exit(1);
  }
  console.log("check:content selesai: tidak ada kesalahan.");
}

main();
