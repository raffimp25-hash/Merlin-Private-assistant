import { z } from "zod";
import { allowRate, jsonError, requireUser, tooManyRequests } from "@/lib/server/guard";
import { embedQuerySafe } from "@/lib/ai/embed";

export const runtime = "nodejs";
export const maxDuration = 30;

const querySchema = z.object({
  q: z.string().trim().max(300).optional().default(""),
  scope: z.enum(["all", "personal", "library"]).optional().default("all"),
  kind: z.enum(["note", "journal", "bookmark"]).optional(),
  type: z.enum(["material", "formula", "problem", "research_idea", "thesis_ref", "program", "admission"]).optional(),
  tags: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export async function GET(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);

  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return jsonError("INVALID_QUERY", 400);
  const { q, scope, kind, type, tags, limit } = parsed.data;
  if (!q) return Response.json({ results: [], q: "", scope, embedded: false });

  if (!(await allowRate(supabase, "search", 90, 60))) return tooManyRequests();

  const tagList = (tags ?? "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 10);

  const { embedding, model } = await embedQuerySafe(q);

  const { data, error } = await supabase.rpc("hybrid_search", {
    p_query: q,
    // pgvector accepts its text input format; sending the array as a JSON string keeps PostgREST happy.
    p_embedding: embedding ? JSON.stringify(embedding.map((n) => Number(n.toFixed(6)))) : null,
    p_scope: scope,
    p_kind: scope === "library" ? null : kind ?? null,
    p_type: scope === "personal" ? null : type ?? null,
    p_tags: tagList.length ? tagList : null,
    p_limit: limit,
    p_embedding_model: embedding ? model : null,
  });

  if (error) {
    console.error("[search] rpc error", error.message);
    return jsonError("SEARCH_FAILED", 500);
  }

  return Response.json({ results: data ?? [], q, scope, embedded: Boolean(embedding) });
}
