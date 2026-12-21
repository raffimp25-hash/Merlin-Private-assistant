import "server-only";
import { embedText } from "@/lib/ai/embed";
import { entryEmbeddingText, sha256 } from "./guard";

export interface EntryEmbedFields {
  id: string;
  title?: string | null;
  content?: string | null;
  tags?: string[] | null;
  kind?: string | null;
}

const EMBED_TIMEOUT_MS = 9000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
    );
  });
}

/**
 * Embeds an entry and stores the vector. Best-effort: without a Gemini key or
 * on timeout the entry is still saved and FTS/trigram search covers it.
 * Uses the caller's session client (RLS applies).
 */
export async function embedEntryBestEffort(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  entry: EntryEmbedFields,
): Promise<"embedded" | "skipped" | "failed"> {
  const text = entryEmbeddingText(entry);
  if (!text.trim()) return "skipped";
  const hash = sha256(text);
  const res = await withTimeout(embedText(text, "document"), EMBED_TIMEOUT_MS);
  if (!res || !res.embedding || !res.model) return "skipped";
  const { error } = await supabase
    .from("entries")
    .update({ embedding: res.embedding, embedding_model: res.model, content_hash: hash })
    .eq("id", entry.id);
  if (error) {
    console.error("[embed] update failed", error.message);
    return "failed";
  }
  return "embedded";
}
