import "server-only";
import { google } from "@ai-sdk/google";
import { embed } from "ai";
import { EMBEDDING_DIMENSIONS, embeddingModelId, hasGeminiKey } from "./models";

export interface EmbeddingResult {
  embedding: number[] | null;
  model: string | null;
  error?: string;
}

/**
 * Embeds text to a 768-dim vector. `outputDimensionality` is passed explicitly
 * (not left to model defaults) and the metric is cosine everywhere.
 * Returns `{ embedding: null }` when no API key is configured.
 */
export async function embedText(text: string, kind: "document" | "query" = "document"): Promise<EmbeddingResult> {
  if (!hasGeminiKey()) return { embedding: null, model: null, error: "NO_KEY" };
  const value = text.replace(/\s+/g, " ").trim().slice(0, 8000);
  if (!value) return { embedding: null, model: null };
  const model = embeddingModelId();
  try {
    const res = await embed({
      model: google.embedding(model),
      value,
      providerOptions: {
        google: {
          outputDimensionality: EMBEDDING_DIMENSIONS,
          taskType: kind === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT",
        },
      },
    });
    const vec = res.embedding;
    if (!Array.isArray(vec) || vec.length !== EMBEDDING_DIMENSIONS) {
      return { embedding: null, model, error: `DIM_MISMATCH:${vec?.length}` };
    }
    return { embedding: vec, model };
  } catch (e) {
    return { embedding: null, model, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Best-effort query embedding for search endpoints. Never throws. */
export async function embedQuerySafe(query: string): Promise<{ embedding: number[] | null; model: string | null }> {
  try {
    const res = await embedText(query, "query");
    return { embedding: res.embedding, model: res.model };
  } catch {
    return { embedding: null, model: null };
  }
}
