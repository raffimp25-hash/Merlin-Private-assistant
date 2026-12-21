/**
 * Regenerates the problem bank under content/pustaka/problems/*.json from the
 * deterministic template modules in scripts/content/problems-<category>.ts.
 *
 * Usage: npm run generate:content [-- --only=matematika]
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProblemSeed } from "./content/problem-kit";

const CATEGORIES = ["matematika", "fisika", "elektronika", "komputer", "jaringan", "umum"] as const;

interface GeneratorModule {
  generate?: () => ProblemSeed[];
}

async function main() {
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const only = onlyArg?.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean);
  const outDir = path.join(process.cwd(), "content", "pustaka", "problems");
  fs.mkdirSync(outDir, { recursive: true });

  let grandTotal = 0;
  const slugSeen = new Set<string>();

  for (const cat of CATEGORIES) {
    if (only && only.length > 0 && !only.includes(cat)) continue;
    const modPath = path.join(process.cwd(), "scripts", "content", `problems-${cat}.ts`);
    if (!fs.existsSync(modPath)) {
      console.log(`- ${cat}: modul generator belum ada (dilewati).`);
      continue;
    }
    const mod = (await import(pathToFileURL(modPath).href + `?t=${Date.now()}`)) as GeneratorModule;
    if (typeof mod.generate !== "function") {
      throw new Error(`Modul ${cat} tidak mengekspor fungsi generate().`);
    }
    const items = mod.generate();
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error(`Generator ${cat} tidak menghasilkan soal.`);
    }
    const sorted = [...items].sort((a, b) => a.slug.localeCompare(b.slug));
    for (const it of sorted) {
      if (slugSeen.has(it.slug)) throw new Error(`Slug soal duplikat: ${it.slug}`);
      slugSeen.add(it.slug);
      if (it.category !== cat) throw new Error(`${it.slug}: category harus "${cat}", bukan "${it.category}".`);
    }
    const file = path.join(outDir, `${cat}.json`);
    fs.writeFileSync(file, JSON.stringify(sorted, null, 2) + "\n", "utf8");
    const topics = new Set(sorted.map((s) => s.metadata.topic));
    const diffs = sorted.reduce<Record<string, number>>((acc, s) => {
      acc[s.metadata.difficulty] = (acc[s.metadata.difficulty] ?? 0) + 1;
      return acc;
    }, {});
    console.log(
      `- ${cat}: ${sorted.length} soal, ${topics.size} topik, mudah=${diffs.mudah ?? 0} sedang=${diffs.sedang ?? 0} sulit=${diffs.sulit ?? 0} → content/pustaka/problems/${cat}.json`,
    );
    grandTotal += sorted.length;
  }

  console.log(`\nTotal soal dihasilkan/diperbarui: ${grandTotal}`);
  console.log("Jalankan `npm run check:content` untuk validasi.");
}

main().catch((e) => {
  console.error("generate:content gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
