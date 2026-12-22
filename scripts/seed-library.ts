/**
 * Seeds content/pustaka/** into Supabase `library_items` using the service role key,
 * and (when GOOGLE_GENERATIVE_AI_API_KEY is present) computes 768-dim Gemini embeddings.
 *
 * Usage:
 *   npm run seed:library                 # upsert content + embed items that are new/stale
 *   npm run seed:library -- --no-embed   # upsert content only
 *   npm run seed:library -- --force-embed
 *   npm run reembed                      # only (re)compute embeddings for seeded items
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ quiet: true });
import { createClient } from "@supabase/supabase-js";
import { contentHash, embeddingText, formatIssue, loadContent, validateContent, type ContentItem } from "./lib/pustaka";

const EMBED_DIM = 768;
const EMBED_BATCH = 40;

interface Args {
  reembed: boolean;
  noEmbed: boolean;
  forceEmbed: boolean;
  onlyType: string | null;
}

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const val = (prefix: string) => argv.find((a) => a.startsWith(prefix))?.slice(prefix.length) ?? null;
  return {
    reembed: argv.includes("--reembed"),
    noEmbed: argv.includes("--no-embed"),
    forceEmbed: argv.includes("--force-embed"),
    onlyType: val("--only-type="),
  };
}

function vectorLiteral(vec: number[]): string {
  return "[" + vec.map((v) => (Number.isFinite(v) ? v.toFixed(7) : "0")).join(",") + "]";
}

interface EmbedResponse {
  embeddings?: { values?: number[] }[];
  error?: {
    message?: string;
    status?: string;
    details?: Array<{ retryDelay?: string; "@type"?: string }>;
  };
}

/** Extracts the server-suggested retry delay (seconds) from a Gemini 429 payload. */
function retryDelaySeconds(json: EmbedResponse): number | null {
  const fromDetails = json.error?.details?.find((d) => typeof d?.retryDelay === "string")?.retryDelay;
  const raw = fromDetails ?? json.error?.message?.match(/retry in ([\d.]+)s/i)?.[1];
  const n = raw ? Number.parseFloat(raw) : Number.NaN;
  return Number.isFinite(n) ? n : null;
}

async function requestEmbeddings(texts: string[], apiKey: string, model: string): Promise<number[][]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:batchEmbedContents`;
  const body = {
    requests: texts.map((text) => ({
      model: `models/${model}`,
      content: { parts: [{ text: text.slice(0, 8000) }] },
      taskType: "RETRIEVAL_DOCUMENT",
      outputDimensionality: EMBED_DIM,
    })),
  };

  let lastError = "";
  let hintedWaitMs = 0;
  for (let attempt = 1; attempt <= 12; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(120_000),
      });
      const json = (await res.json().catch(() => ({}))) as EmbedResponse;
      if (res.ok && Array.isArray(json.embeddings) && json.embeddings.length === texts.length) {
        const vectors: number[][] = [];
        for (const [i, e] of json.embeddings.entries()) {
          const values = e.values;
          if (!Array.isArray(values) || values.length !== EMBED_DIM) {
            throw new Error(`Embedding ke-${i} berdimensi ${values?.length ?? 0}, bukan ${EMBED_DIM}.`);
          }
          vectors.push(values);
        }
        return vectors;
      }
      lastError = json.error?.message || `HTTP ${res.status}`;
      if (res.status !== 429 && res.status < 500) break;
      hintedWaitMs = res.status === 429 ? (retryDelaySeconds(json) ?? 0) * 1000 : 0;
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      hintedWaitMs = 0;
    }
    if (attempt < 12) {
      // Respect the server's retryDelay on 429 (free tier enforces tokens/requests per minute).
      const backoffMs = Math.min(1500 * 2 ** (attempt - 1), 20000);
      const waitMs = Math.max(backoffMs, hintedWaitMs + 1500);
      if (attempt < 12) {
        console.log(`    menunggu ${Math.round(Math.max(Math.min(1500 * 2 ** (attempt - 1), 20000), hintedWaitMs + 1500) / 1000)} dtk lalu coba lagi (${lastError.slice(0, 60)})`);
      }
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw new Error(lastError || "Permintaan embedding gagal.");
}

function dbRow(it: ContentItem) {
  return {
    slug: it.slug,
    type: it.type,
    category: it.category,
    title: it.title,
    summary: it.summary,
    content: it.content,
    tags: it.tags,
    metadata: it.metadata,
    source_url: it.source_url,
    verified_at: it.verified_at,
    content_hash: contentHash(it),
    is_active: true,
    deleted_at: null,
  };
}

async function main() {
  const args = parseArgs();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  const model = process.env.GEMINI_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";

  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diset di .env.local.");
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diset di .env.local (Project Settings → API → service_role).");

  const { items, loadErrors } = loadContent();
  const issues = validateContent(items, loadErrors);
  const errors = issues.filter((i) => i.level === "error");
  if (errors.length) {
    for (const e of errors.slice(0, 40)) console.error(formatIssue(e));
    throw new Error(`Konten tidak valid (${errors.length} kesalahan). Jalankan \`npm run check:content\` lalu perbaiki.`);
  }
  const selected = args.onlyType ? items.filter((i) => i.type === args.onlyType) : items;
  console.log(`Konten valid: ${selected.length} item akan diproses${args.onlyType ? ` (tipe ${args.onlyType})` : ""}.`);

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (!args.reembed) {
    // Upsert in chunks. Embedding columns are intentionally omitted so existing vectors survive.
    let upserted = 0;
    for (let i = 0; i < selected.length; i += 100) {
      const chunk = selected.slice(i, i + 100).map((it) => dbRow(it));
      // embedding/content embedding_model are omitted so existing vectors survive an upsert.
      const { error } = await supabase.from("library_items").upsert(chunk, { onConflict: "slug" });
      if (error) throw new Error(`Upsert gagal pada item ke-${i + 1}: ${error.message}`);
      upserted += chunk.length;
    }
    console.log(`Upsert selesai: ${upserted} item di library_items.`);
  }

  if (args.noEmbed) {
    console.log("Embedding dilewati (--no-embed). Jalankan `npm run reembed` setelah GOOGLE_GENERATIVE_AI_API_KEY diisi.");
    return;
  }
  if (!geminiKey) {
    console.log(
      "Embedding dilewati: GOOGLE_GENERATIVE_AI_API_KEY belum diset di .env.local.\n" +
        "Pencarian leksikal (FTS + trigram) tetap berfungsi. Setelah kunci diisi, jalankan `npm run reembed`.",
    );
    return;
  }

  // Read current embedding state for the selected local items (paged to avoid URL length limits).
  type StateRow = { id: string; slug: string; content_hash: string | null; embedding_model: string | null };
  const bySlug = new Map<string, StateRow>();
  const selectedSlugs = new Set(selected.map((s) => s.slug));
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data: rows, error: readErr } = await supabase
      .from("library_items")
      .select("id, slug, content_hash, embedding_model")
      .range(from, from + PAGE - 1);
    if (readErr) throw new Error(`Gagal membaca status embedding: ${readErr.message}`);
    const page = (rows ?? []) as StateRow[];
    for (const r of page) {
      if (selectedSlugs.has(r.slug)) bySlug.set(r.slug, r);
    }
    if (page.length < PAGE) break;
  }

  const pending: { item: ContentItem; id: string; hash: string }[] = [];
  let skipped = 0;
  for (const it of selected) {
    const row = bySlug.get(it.slug);
    if (!row) {
      skipped += 1;
      continue;
    }
    const hash = contentHash(it);
    const fresh = !args.forceEmbed && row.embedding_model === model && row.content_hash === hash;
    if (fresh) skipped += 1;
    else pending.push({ item: it, id: row.id, hash });
  }
  console.log(`Embedding: ${pending.length} perlu dihitung, ${skipped} dilewati (sudah mutakhir/tidak ada di DB).`);
  if (pending.length === 0) return;

  let done = 0;
  let failed = 0;
  for (let i = 0; i < pending.length; i += EMBED_BATCH) {
    const batch = pending.slice(i, i + EMBED_BATCH);
    try {
      const vectors = await requestEmbeddings(batch.map((b) => embeddingText(b.item)), geminiKey, model);
      for (let j = 0; j < batch.length; j++) {
        const b = batch[j];
        const { error } = await supabase
          .from("library_items")
          .update({ embedding: vectorLiteral(vectors[j]), embedding_model: model, content_hash: b.hash })
          .eq("id", b.id);
        if (error) {
          failed += 1;
          console.error(`  gagal update ${b.item.slug}: ${error.message}`);
        } else {
          done += 1;
        }
      }
      console.log(`  batch ${Math.floor(i / EMBED_BATCH) + 1}/${Math.ceil(pending.length / EMBED_BATCH)} selesai (${done} tersimpan).`);
    } catch (e) {
      failed += batch.length;
      console.error(`  batch ${Math.floor(i / EMBED_BATCH) + 1} gagal: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  console.log(`Embedding selesai: ${done} berhasil, ${failed} gagal.`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error("seed:library gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
