/**
 * Retrieval smoke test against the real hybrid_search RPC as an authenticated user.
 *
 * Requires in .env.local:
 *   TEST_USER_EMAIL, TEST_USER_PASSWORD   (a real Supabase auth user)
 * Optional: GOOGLE_GENERATIVE_AI_API_KEY  (adds embedding leg to the hybrid search)
 *
 * Usage: npm run check:retrieval
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ quiet: true });
import { createClient } from "@supabase/supabase-js";
import { loadContent, type ContentItem } from "./lib/pustaka";

const EMBED_DIM = 768;

function cleanQuery(s: string) {
  return s
    .replace(/\(\d+\)\s*$/, "")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\$[^$]*\$/g, " ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}^_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickQueries(items: ContentItem[]): { item: ContentItem; query: string; scope: "library"; type: string }[] {
  const out: { item: ContentItem; query: string; scope: "library"; type: string }[] = [];
  const byType = (t: string) => items.filter((i) => i.type === t).sort((a, b) => a.slug.localeCompare(b.slug));

  // Materials: 6 across categories using their real titles.
  const materials = byType("material");
  const seenCat = new Map<string, number>();
  for (const m of materials) {
    const n = seenCat.get(m.category) ?? 0;
    if (n >= 2) continue;
    seenCat.set(m.category, n + 1);
    out.push({ item: m, query: cleanQuery(m.title), scope: "library", type: "material" });
    if ([...seenCat.values()].reduce((a, b) => a + b, 0) >= 6) break;
  }

  // Formulas: 6 across categories using their titles.
  const formulas = byType("formula");
  const seenCatF = new Map<string, number>();
  for (const f of formulas) {
    const n = seenCatF.get(f.category) ?? 0;
    if (n >= 2) continue;
    seenCatF.set(f.category, n + 1);
    out.push({ item: f, query: cleanQuery(f.title), scope: "library", type: "formula" });
    if ([...seenCatF.values()].reduce((a, b) => a + b, 0) >= 6) break;
  }

  // Problems: 5 across categories using the opening of the question.
  const problems = byType("problem");
  const seenCatP = new Set<string>();
  for (const p of problems) {
    if (seenCatP.has(p.category)) continue;
    seenCatP.add(p.category);
    const q = cleanQuery(String(p.metadata.question ?? "")).split(" ").slice(0, 14).join(" ");
    out.push({ item: p, query: q, scope: "library", type: "problem" });
    if (seenCatP.size >= 5) break;
  }

  // Research ideas + thesis refs: up to 4 each.
  for (const t of ["research_idea", "thesis_ref"] as const) {
    for (const it of byType(t).slice(0, 4)) {
      out.push({ item: it, query: cleanQuery(it.title), scope: "library", type: t });
    }
  }
  return out;
}

async function embedQuery(query: string, apiKey: string, model: string): Promise<number[] | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:embedContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          model: `models/${model}`,
          content: { parts: [{ text: query }] },
          taskType: "RETRIEVAL_QUERY",
          outputDimensionality: EMBED_DIM,
        }),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { embedding?: { values?: number[] } };
    const v = json.embedding?.values;
    return Array.isArray(v) && v.length === EMBED_DIM ? v : null;
  } catch {
    return null;
  }
}

interface SearchRow {
  slug: string | null;
  type: string | null;
  title: string;
  category: string | null;
  metadata: Record<string, unknown> | null;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const email = process.env.TEST_USER_EMAIL?.trim();
  const password = process.env.TEST_USER_PASSWORD;
  if (!url || !anon) throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diset.");
  if (!email || !password) {
    console.log(
      "check:retrieval dilewati: TEST_USER_EMAIL dan TEST_USER_PASSWORD belum diset di .env.local.\n" +
        "Isi dengan akun Supabase yang sudah dibuat, lalu jalankan ulang perintah ini.",
    );
    return;
  }

  const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  const embedModel = process.env.GEMINI_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";
  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: signErr } = await supabase.auth.signInWithPassword({ email, password });
  if (signErr) throw new Error(`Gagal masuk sebagai ${email}: ${signErr.message}`);

  const { items } = loadContent();
  const queries = pickQueries(items);
  const K = 8;
  let passed = 0;
  const failures: string[] = [];

  for (const q of queries) {
    let embedding: string | null = null;
    if (geminiKey) {
      const vec = await embedQuery(q.query, geminiKey, embedModel);
      if (vec) embedding = "[" + vec.map((v) => v.toFixed(7)).join(",") + "]";
    }
    const { data, error } = await supabase.rpc("hybrid_search", {
      p_query: q.query,
      p_embedding: embedding,
      p_scope: q.scope,
      p_type: q.type,
      p_limit: K,
      p_embedding_model: embedding ? embedModel : null,
    });
    if (error) {
      failures.push(`${q.item.slug}: RPC error ${error.message}`);
      continue;
    }
    const rows = (data ?? []) as SearchRow[];
    let ok = false;
    if (q.item.type === "problem") {
      const wantTopic = String(q.item.metadata.topic ?? "");
      ok = rows.some(
        (r) => r.type === "problem" && r.category === q.item.category && String(r.metadata?.topic ?? "") === wantTopic,
      );
    } else {
      ok = rows.some((r) => r.slug === q.item.slug);
    }
    if (ok) passed += 1;
    else {
      failures.push(
        `${q.item.slug} (${q.item.type}) tidak muncul di top ${K} untuk kueri "${q.query.slice(0, 60)}"; hasil: ${rows
          .slice(0, 3)
          .map((r) => r.slug ?? r.title)
          .join(", ")}`,
      );
    }
  }

  const total = queries.length;
  const rate = total ? passed / total : 0;
  console.log(
    `check:retrieval: ${passed}/${total} lolos (hit@${K} ${(rate * 100).toFixed(0)}%, embedding ${embedding0(geminiKey)})`,
  );
  for (const f of failures) console.log("  - " + f);
  if (rate < 0.8) {
    console.error("check:retrieval gagal: hit rate di bawah 80%.");
    process.exit(1);
  }
}

function embedding0(key: string | undefined) {
  return key ? "aktif" : "nonaktif (hanya leksikal)";
}

main().catch((e) => {
  console.error("check:retrieval gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
