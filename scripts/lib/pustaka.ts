/**
 * Shared loader + validator for curated library content under content/pustaka.
 * Used by check-content, seed-library, verify-sources, and check-retrieval.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const PUSTAKA_CATEGORIES = [
  "matematika",
  "fisika",
  "elektronika",
  "komputer",
  "jaringan",
  "umum",
  "riset",
  "kampus",
] as const;
export type PustakaCategory = (typeof PUSTAKA_CATEGORIES)[number];

export const PUSTAKA_TYPES = [
  "material",
  "formula",
  "problem",
  "research_idea",
  "thesis_ref",
  "program",
  "admission",
] as const;
export type PustakaType = (typeof PUSTAKA_TYPES)[number];

export interface ContentItem {
  slug: string;
  type: PustakaType;
  category: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  metadata: Record<string, unknown>;
  source_url: string | null;
  verified_at: string | null;
  /** Relative path under content/pustaka (for issue reporting). */
  file: string;
}

export interface ContentIssue {
  level: "error" | "warning";
  file: string;
  slug?: string;
  message: string;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const URL_RE = /^https?:\/\/[^\s]+$/i;
const BANNED_RE = /\b(lorem ipsum|dolor sit amet|dummy|todo|tbd|placeholder|xxx)\b/i;
const EMOJI_RE = /\p{Extended_Pictographic}/u;

export function contentRoot(root?: string) {
  return root ?? path.join(process.cwd(), "content", "pustaka");
}

function asString(v: unknown): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return "";
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => asString(x).trim()).filter(Boolean);
}

function normalizeTags(v: unknown): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of asStringArray(v)) {
    const key = t.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }
  return out;
}

function stripQuotes(s: string) {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function parseInlineArray(raw: string): string[] {
  const inner = raw.trim().replace(/^\[|\]$/g, "");
  if (!inner.trim()) return [];
  return inner
    .split(",")
    .map((part) => stripQuotes(part.trim()))
    .filter(Boolean);
}

/** Minimal YAML-subset frontmatter parser (strings, inline arrays, dash lists). */
export function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) return { data: {}, body: text.trim() };
  const end = text.indexOf("\n---", 4);
  if (end === -1) return { data: {}, body: text.trim() };
  const head = text.slice(4, end);
  let body = text.slice(end + 4);
  if (body.startsWith("\n")) body = body.slice(1);
  const data: Record<string, unknown> = {};
  let listKey: string | null = null;
  for (const line of head.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const listItem = /^\s*-\s+(.*)$/.exec(line);
    if (listItem && listKey) {
      const arr = (data[listKey] as string[]) ?? [];
      arr.push(stripQuotes(listItem[1]));
      data[listKey] = arr;
      continue;
    }
    const kv = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    listKey = null;
    const key = kv[1];
    const value = kv[2].trim();
    if (value === "") {
      data[key] = [];
      listKey = key;
    } else if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = parseInlineArray(value);
    } else {
      data[key] = stripQuotes(value);
    }
  }
  return { data, body: body.trim() };
}

function readJsonItems(abs: string, rel: string): { items: Record<string, unknown>[]; file: string }[] {
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(abs, "utf8"));
  } catch (e) {
    throw new Error(`JSON tidak valid di ${rel}: ${e instanceof Error ? e.message : String(e)}`);
  }
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items)
      ? ((raw as { items: unknown[] }).items)
      : [];
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error(`Berkas ${rel} tidak berisi array item.`);
  }
  const out: { items: Record<string, unknown>[]; file: string }[] = [];
  for (const it of arr) {
    if (!it || typeof it !== "object" || Array.isArray(it)) {
      throw new Error(`Item bukan objek di ${rel}.`);
    }
    out.push({ items: [it as Record<string, unknown>], file: rel });
  }
  return out;
}

function listDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => !f.startsWith(".") && !f.startsWith("_"))
    .sort();
}

function buildItem(
  raw: Record<string, unknown>,
  fixed: { type?: PustakaType; category?: string; file: string; slug?: string },
): ContentItem {
  const slugSource = fixed.slug ?? asString(raw.slug);
  const verifiedRaw = raw.verified_at ?? raw.verifiedAt ?? (raw.metadata as Record<string, unknown> | undefined)?.verified_at;
  let verified: string | null = null;
  if (typeof verifiedRaw === "string" && verifiedRaw.trim()) {
    const d = new Date(verifiedRaw.trim());
    verified = Number.isNaN(d.getTime()) ? verifiedRaw.trim() : d.toISOString();
  }
  const typeRaw = fixed.type ?? (asString(raw.type) as PustakaType);
  const metadata =
    raw.metadata && typeof raw.metadata === "object" && !Array.isArray(raw.metadata)
      ? (raw.metadata as Record<string, unknown>)
      : {};
  return {
    slug: slugSource.trim().toLowerCase(),
    type: typeRaw,
    category: (fixed.category ?? asString(raw.category) ?? "").trim().toLowerCase(),
    title: asString(raw.title).trim(),
    summary: asString(raw.summary).trim(),
    content: asString(raw.content).replace(/\r\n/g, "\n").trim(),
    tags: normalizeTags(raw.tags),
    metadata,
    source_url: asString(raw.source_url ?? raw.sourceUrl).trim() || null,
    verified_at: verified,
    file: fixed.file,
  };
}

export interface LoadedContent {
  items: ContentItem[];
  loadErrors: ContentIssue[];
}

export function loadContent(root?: string): LoadedContent {
  const base = contentRoot(root);
  const items: ContentItem[] = [];
  const loadErrors: ContentIssue[] = [];

  const guard = (rel: string, fn: () => void) => {
    try {
      fn();
    } catch (e) {
      loadErrors.push({ level: "error", file: rel, message: e instanceof Error ? e.message : String(e) });
    }
  };

  // Materials: content/pustaka/materials/<slug>.md
  const materialsDir = path.join(base, "materials");
  for (const f of listDir(materialsDir).filter((x) => x.endsWith(".md"))) {
    const rel = `materials/${f}`;
    guard(rel, () => {
      const parsed = parseFrontmatter(fs.readFileSync(path.join(materialsDir, f), "utf8"));
      const fileSlug = f.replace(/\.md$/i, "");
      const declared = asString(parsed.data.slug).trim().toLowerCase();
      if (declared && declared !== fileSlug) {
        loadErrors.push({ level: "error", file: rel, slug: declared, message: `slug di frontmatter (${declared}) tidak sama dengan nama berkas (${fileSlug}).` });
      }
      items.push(
        buildItem(
          { ...parsed.data, content: parsed.body },
          { type: "material", file: rel, slug: fileSlug, category: asString(parsed.data.category) || "umum" },
        ),
      );
    });
  }

  // Formulas: content/pustaka/formulas/<file>.json
  const formulasDir = path.join(base, "formulas");
  for (const f of listDir(formulasDir).filter((x) => x.endsWith(".json"))) {
    const rel = `formulas/${f}`;
    guard(rel, () => {
      for (const entry of readJsonItems(path.join(formulasDir, f), rel)) {
        const raw = entry.items[0];
        items.push(buildItem({ ...raw, type: "formula", content: asString(raw.content) }, { type: "formula", file: rel, category: asString(raw.category) || f.replace(/\.json$/i, "") }));
      }
    });
  }

  // Problems: content/pustaka/problems/<file>.json
  const problemsDir = path.join(base, "problems");
  for (const f of listDir(problemsDir).filter((x) => x.endsWith(".json"))) {
    const rel = `problems/${f}`;
    guard(rel, () => {
      for (const entry of readJsonItems(path.join(problemsDir, f), rel)) {
        const raw = entry.items[0];
        items.push(buildItem({ ...raw, type: "problem", content: asString(raw.content) }, { type: "problem", file: rel, category: asString(raw.category) || f.replace(/\.json$/i, "") }));
      }
    });
  }

  // Research ideas + thesis refs
  const researchDir = path.join(base, "research");
  for (const [f, type] of [
    ["ideas.json", "research_idea"],
    ["thesis-refs.json", "thesis_ref"],
  ] as const) {
    const abs = path.join(researchDir, f);
    if (!fs.existsSync(abs)) continue;
    const rel = `research/${f}`;
    guard(rel, () => {
      for (const entry of readJsonItems(abs, rel)) {
        const raw = entry.items[0];
        items.push(buildItem(raw, { type, file: rel, category: "riset" }));
      }
    });
  }

  // Campus info: content/pustaka/campus/<file>.json
  const campusDir = path.join(base, "campus");
  for (const f of listDir(campusDir).filter((x) => x.endsWith(".json"))) {
    const rel = `campus/${f}`;
    guard(rel, () => {
      for (const entry of readJsonItems(path.join(campusDir, f), rel)) {
        const raw = entry.items[0];
        const t = asString(raw.type) === "admission" ? "admission" : "program";
        items.push(buildItem(raw, { type: t, file: rel, category: "kampus" }));
      }
    });
  }

  return { items, loadErrors };
}

function countUnescaped(s: string, ch: string) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === ch && s[i - 1] !== "\\") n += 1;
  }
  return n;
}

function braceDelta(s: string) {
  let depth = 0;
  let min = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") {
      i += 1;
      continue;
    }
    if (c === "{") depth += 1;
    else if (c === "}") {
      depth -= 1;
      if (depth < min) min = depth;
    }
  }
  return { depth, min };
}

/** Counts unescaped inline `$` after removing display `$$...$$` blocks. */
function inlineDollarCount(s: string) {
  const withoutDisplay = s.replace(/\$\$[\s\S]*?\$\$/g, "");
  return countUnescaped(withoutDisplay, "$");
}

function checkMarkdownMath(
  issues: ContentIssue[],
  file: string,
  slug: string,
  field: string,
  value: string,
) {
  if (/\\\(|\\\)|\\\[|\\\]/.test(value)) {
    issues.push({ level: "error", file, slug, message: `${field}: gunakan $...$ / $$...$$, jangan \\\\( ... \\\\) atau \\\\[ ... \\\\].` });
  }
  if (inlineDollarCount(value) % 2 !== 0) {
    issues.push({ level: "error", file, slug, message: `${field}: jumlah tanda $ inline tidak genap (rumus tidak tertutup).` });
  }
  if (value.includes("$$")) {
    const stripped = value.replace(/\$\$[\s\S]*?\$\$/g, "");
    if (stripped.includes("$$")) {
      issues.push({ level: "error", file, slug, message: `${field}: blok $$...$$ tidak tertutup dengan benar.` });
    }
  }
}

export function validateContent(items: ContentItem[], loadErrors: ContentIssue[] = []): ContentIssue[] {
  const issues: ContentIssue[] = [...loadErrors];
  const seenSlugs = new Map<string, string>();

  for (const it of items) {
    const err = (message: string) => issues.push({ level: "error", file: it.file, slug: it.slug || "(tanpa slug)", message });
    const warn = (message: string) => issues.push({ level: "warning", file: it.file, slug: it.slug || "(tanpa slug)", message });
    const allText = [it.title, it.summary, it.content, ...it.tags].join("\n");

    if (!it.slug || !SLUG_RE.test(it.slug) || it.slug.length > 90) {
      err("slug wajib huruf kecil, angka, dan tanda hubung (maks 90 karakter).");
    } else if (seenSlugs.has(it.slug)) {
      err(`slug duplikat (sudah dipakai di ${seenSlugs.get(it.slug)}).`);
    } else {
      seenSlugs.set(it.slug, it.file);
    }

    if (!PUSTAKA_TYPES.includes(it.type)) err(`type tidak dikenal: ${String(it.type)}`);
    if (!PUSTAKA_CATEGORIES.includes(it.category as PustakaCategory)) err(`category tidak dikenal: "${it.category}"`);

    if (it.title.length < 3 || it.title.length > 140) err("title harus 3–140 karakter.");
    if (it.summary.length < 20 || it.summary.length > 360) err("summary harus 20–360 karakter.");
    if (it.tags.length < 1 || it.tags.length > 10) err("tags harus 1–10 buah.");
    for (const t of it.tags) {
      if (!SLUG_RE.test(t) || t.length > 40) err(`tag tidak valid: "${t}" (huruf kecil, angka, tanda hubung).`);
    }
    if (it.source_url && !URL_RE.test(it.source_url)) err(`source_url bukan URL http(s): ${it.source_url}`);
    if (it.verified_at && Number.isNaN(new Date(it.verified_at).getTime())) err("verified_at bukan tanggal ISO yang valid.");
    if (BANNED_RE.test(allText)) err("mengandung kata terlarang (lorem ipsum/dummy/todo/placeholder).");
    if (EMOJI_RE.test(allText)) err("mengandung emoji; gunakan teks atau ikon antarmuka.");
    checkMarkdownMath(issues, it.file, it.slug, "teks", [it.title, it.summary, it.content].join("\n"));

    const m = it.metadata;

    switch (it.type) {
      case "material": {
        if (it.content.length < 700) err("materi terlalu pendek (minimal 700 karakter isi).");
        if (it.content.length > 40000) err("materi terlalu panjang (maks 40.000 karakter).");
        if (!/^##\s+/m.test(it.content)) err("materi harus memuat minimal satu subjudul ## .");
        if (!["matematika", "fisika", "elektronika", "komputer", "jaringan", "umum"].includes(it.category)) {
          err("kategori materi harus salah satu kategori STEM.");
        }
        break;
      }
      case "formula": {
        const latex = asString(m.latex).trim();
        const description = asString(m.description).trim();
        const example = asString(m.example).trim();
        const vars = Array.isArray(m.variables) ? (m.variables as unknown[]) : [];
        if (latex.length < 2 || latex.length > 800) err("metadata.latex wajib (2–800 karakter).");
        if (latex.includes("$")) err("metadata.latex tidak boleh memuat $ (dibungkus otomatis oleh tampilan).");
        if (/\r|\n/.test(latex) && !/\\begin\{/.test(latex)) err("metadata.latex multi-baris hanya untuk lingkungan LaTeX (\\begin{...}).");
        const b = braceDelta(latex);
        if (b.depth !== 0 || b.min < 0) err("kurung kurawal LaTeX pada metadata.latex tidak seimbang.");
        const envBegins = (latex.match(/\\begin\{/g) ?? []).length;
        const envEnds = (latex.match(/\\end\{/g) ?? []).length;
        if (envBegins !== envEnds) err("\\begin/\\end pada metadata.latex tidak seimbang.");
        if (description.length < 20 || description.length > 500) err("metadata.description harus 20–500 karakter.");
        if (vars.length < 1 || vars.length > 14) err("metadata.variables harus berisi 1–14 variabel.");
        for (const v of vars) {
          if (!v || typeof v !== "object") {
            err("metadata.variables berisi entri yang bukan objek.");
            continue;
          }
          const vv = v as Record<string, unknown>;
          if (!asString(vv.symbol).trim() || !asString(vv.meaning).trim()) err("setiap variabel wajib punya symbol dan meaning.");
        }
        if (example.length < 25) err("metadata.example wajib diisi (minimal 25 karakter).");
        checkMarkdownMath(issues, it.file, it.slug, "metadata.example", example);
        if (!["matematika", "fisika", "elektronika", "komputer", "jaringan", "umum"].includes(it.category)) {
          err("kategori rumus harus salah satu kategori STEM.");
        }
        if (it.content.length > 0) checkMarkdownMath(issues, it.file, it.slug, "content", it.content);
        break;
      }
      case "problem": {
        const question = asString(m.question).trim();
        const explanation = asString(m.explanation).trim();
        const options = asStringArray(m.options);
        const answer = typeof m.answer === "number" ? m.answer : Number(m.answer);
        const topic = asString(m.topic).trim();
        const difficulty = asString(m.difficulty).trim();
        if (question.length < 15 || question.length > 700) err("metadata.question harus 15–700 karakter.");
        if (options.length < 4 || options.length > 5) err("metadata.options harus berisi 4 atau 5 opsi.");
        const lowered = options.map((o) => o.trim().toLowerCase());
        if (new Set(lowered).size !== lowered.length) err("metadata.options mengandung opsi duplikat.");
        for (const o of options) {
          if (o.length < 1 || o.length > 120) err("setiap opsi harus 1–120 karakter.");
        }
        if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) err("metadata.answer harus indeks opsi yang valid (0-based).");
        if (explanation.length < 40 || explanation.length > 1400) err("metadata.explanation harus 40–1400 karakter.");
        if (!topic || !SLUG_RE.test(topic) || topic.length > 40) err("metadata.topic wajib berupa slug (huruf kecil, angka, tanda hubung).");
        if (!["mudah", "sedang", "sulit"].includes(difficulty)) err("metadata.difficulty harus mudah/sedang/sulit.");
        if (!["matematika", "fisika", "elektronika", "komputer", "jaringan", "umum"].includes(it.category)) {
          err("kategori soal harus salah satu kategori STEM.");
        }
        if (m.generated !== undefined && typeof m.generated !== "boolean") err("metadata.generated harus boolean.");
        checkMarkdownMath(issues, it.file, it.slug, "metadata.question", question);
        checkMarkdownMath(issues, it.file, it.slug, "metadata.explanation", explanation);
        for (const [i, o] of options.entries()) checkMarkdownMath(issues, it.file, it.slug, `options[${i}]`, o);
        if (it.content.length > 0) checkMarkdownMath(issues, it.file, it.slug, "content", it.content);
        break;
      }
      case "research_idea": {
        if (it.content.length < 500) err("ide riset terlalu pendek (minimal 500 karakter).");
        if (it.content.length > 12000) err("ide riset terlalu panjang (maks 12.000 karakter).");
        if (!/^##\s+/m.test(it.content)) err("ide riset harus memuat minimal satu subjudul ## .");
        if (it.category !== "riset") err("ide riset harus berkategori riset.");
        break;
      }
      case "thesis_ref": {
        const authors = asStringArray(m.authors);
        const year = asString(m.year).trim();
        const venue = asString(m.venue).trim();
        if (authors.length < 1) err("metadata.authors wajib berisi minimal satu penulis.");
        if (!year || !/^\d{4}$/.test(year)) err("metadata.year wajib berupa tahun 4 digit.");
        if (venue.length < 2) err("metadata.venue wajib diisi.");
        if (!it.source_url) err("source_url wajib untuk referensi open-access.");
        if (it.content.length < 120) err("anotasi referensi minimal 120 karakter.");
        if (it.category !== "riset") err("referensi harus berkategori riset.");
        break;
      }
      case "program":
      case "admission": {
        if (it.category !== "kampus") err("info kampus harus berkategori kampus.");
        if (!it.source_url) err("source_url resmi wajib untuk info kampus.");
        if (!it.verified_at) err("verified_at wajib untuk info kampus.");
        if (it.content.length < 200) err("konten info kampus minimal 200 karakter.");
        if (it.content.length > 12000) err("konten info kampus maksimal 12.000 karakter.");
        break;
      }
      default:
        break;
    }

    if (it.content.length > 60000) warn("konten sangat panjang.");
  }

  return issues;
}

export interface ContentCounts {
  materials: number;
  formulas: number;
  problems: number;
  researchIdeas: number;
  thesisRefs: number;
  programs: number;
  admissions: number;
  total: number;
  byCategory: Record<string, Record<string, number>>;
}

export function countContent(items: ContentItem[]): ContentCounts {
  const byCategory: Record<string, Record<string, number>> = {};
  const counts: ContentCounts = {
    materials: 0,
    formulas: 0,
    problems: 0,
    researchIdeas: 0,
    thesisRefs: 0,
    programs: 0,
    admissions: 0,
    total: items.length,
    byCategory,
  };
  for (const it of items) {
    if (it.type === "material") counts.materials += 1;
    else if (it.type === "formula") counts.formulas += 1;
    else if (it.type === "problem") counts.problems += 1;
    else if (it.type === "research_idea") counts.researchIdeas += 1;
    else if (it.type === "thesis_ref") counts.thesisRefs += 1;
    else if (it.type === "program") counts.programs += 1;
    else if (it.type === "admission") counts.admissions += 1;
    const cat = (byCategory[it.category] ??= {});
    cat[it.type] = (cat[it.type] ?? 0) + 1;
  }
  return counts;
}

/** Blueprint v5.2 targets. Returned as warnings (not hard errors). */
export function targetWarnings(counts: ContentCounts): ContentIssue[] {
  const out: ContentIssue[] = [];
  const warn = (file: string, message: string) => out.push({ level: "warning", file, message });
  if (counts.materials < 65 || counts.materials > 80) warn("content", `materi: ${counts.materials} (target 65–80).`);
  if (counts.formulas < 400 || counts.formulas > 600) warn("content", `rumus: ${counts.formulas} (target 400–600).`);
  if (counts.problems < 1000 || counts.problems > 1500) warn("content", `soal: ${counts.problems} (target 1.000–1.500).`);
  if (counts.researchIdeas < 15 || counts.researchIdeas > 20) warn("content", `ide riset: ${counts.researchIdeas} (target 15–20).`);
  if (counts.thesisRefs < 20 || counts.thesisRefs > 30) warn("content", `referensi open-access: ${counts.thesisRefs} (target 20–30).`);
  if (counts.programs < 4) warn("content", `info prodi: ${counts.programs} (target minimal 4: profil + 3 prodi).`);
  return out;
}

export function targetProblems(counts: ContentCounts): string[] {
  const out: string[] = [];
  if (counts.problems < 1000) out.push(`Butuh ${1000 - counts.problems} soal lagi untuk mencapai target minimum 1.000.`);
  if (counts.formulas < 400) out.push(`Butuh ${400 - counts.formulas} rumus lagi untuk mencapai target minimum 400.`);
  if (counts.materials < 65) out.push(`Butuh ${65 - counts.materials} materi lagi untuk mencapai target minimum 65.`);
  return out;
}

export function contentHash(item: Pick<ContentItem, "type" | "category" | "title" | "summary" | "content" | "tags" | "metadata">): string {
  const canonical = stableStringify({
    type: item.type,
    category: item.category,
    title: item.title,
    summary: item.summary,
    content: item.content,
    tags: item.tags,
    metadata: item.metadata,
  });
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    const obj = v as Record<string, unknown>;
    return `{${Object.keys(obj)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v ?? null);
}

/** Text used to compute the document embedding for an item. */
export function embeddingText(item: ContentItem): string {
  const parts: string[] = [item.title, item.summary];
  if (item.type === "formula") {
    const m = item.metadata;
    parts.push(asString(m.description));
    if (asString(m.latex)) parts.push(`LaTeX: ${asString(m.latex)}`);
    if (asString(m.example)) parts.push(`Contoh: ${asString(m.example)}`);
    if (item.content) parts.push(item.content);
  } else if (item.type === "problem") {
    const m = item.metadata;
    parts.push(asString(m.question));
    if (asString(m.topic)) parts.push(`Topik: ${asString(m.topic)}`);
    if (asString(m.explanation)) parts.push(`Pembahasan: ${asString(m.explanation)}`);
    if (item.content) parts.push(item.content);
  } else {
    if (item.content) parts.push(item.content);
  }
  if (item.tags.length) parts.push(`Tag: ${item.tags.join(", ")}`);
  return parts.filter(Boolean).join("\n\n").replace(/\s+/g, " ").trim().slice(0, 8000);
}

export function formatIssue(i: ContentIssue) {
  const where = i.slug ? `${i.file} [${i.slug}]` : i.file;
  return `${i.level === "error" ? "ERROR" : "WARN "} ${where}: ${i.message}`;
}
