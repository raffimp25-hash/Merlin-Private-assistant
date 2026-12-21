import { z } from "zod";
import { allowRate, jsonError, requireUser, tooManyRequests } from "@/lib/server/guard";
import { embedEntryBestEffort } from "@/lib/server/embed-entry";
import { cleanTags, cleanUrl, UUID_RE } from "@/lib/entry-input";

export const runtime = "nodejs";

const createSchema = z.object({
  id: z.string().regex(UUID_RE, "ID tidak valid"),
  kind: z.enum(["note", "journal", "bookmark"]),
  title: z.string().max(200).optional().default(""),
  content: z.string().max(200_000).optional().default(""),
  url: z.string().trim().max(2000).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  idempotency_key: z.string().max(160).nullable().optional(),
});

export async function POST(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);

  if (!(await allowRate(supabase, "entries:write", 120, 60))) return tooManyRequests();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", 400);
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError("INVALID_INPUT", 400, { issues: parsed.error.issues.map((i) => i.message) });
  const input = parsed.data;

  // Idempotent replay: same device retry after a dropped response.
  if (input.idempotency_key) {
    const { data: existing } = await supabase
      .from("entries")
      .select("*")
      .eq("idempotency_key", input.idempotency_key)
      .maybeSingle();
    if (existing) return Response.json({ entry: existing, replayed: true });
  }

  const row = {
    id: input.id,
    user_id: user.id,
    kind: input.kind,
    title: input.title.trim().slice(0, 200),
    content: input.content,
    url: cleanUrl(input.url),
    tags: cleanTags(input.tags),
    idempotency_key: input.idempotency_key || null,
    version: 1,
  };

  const { data: inserted, error } = await supabase.from("entries").insert(row).select("*").single();
  if (error) {
    // Lost a race on the idempotency key or on the client UUID: return the stored row.
    if (error.code === "23505") {
      const filter = input.idempotency_key
        ? `id.eq.${input.id},idempotency_key.eq.${input.idempotency_key}`
        : `id.eq.${input.id}`;
      const { data: existing } = await supabase.from("entries").select("*").or(filter).limit(1).maybeSingle();
      if (existing) return Response.json({ entry: existing, replayed: true });
    }
    console.error("[entries] insert failed", error.message);
    return jsonError("DB_ERROR", 500);
  }

  const embed = await embedEntryBestEffort(supabase, inserted);
  let entry = inserted;
  if (embed === "embedded") {
    const { data: fresh } = await supabase.from("entries").select("*").eq("id", inserted.id).maybeSingle();
    if (fresh) entry = fresh;
  }
  return Response.json({ entry, embed }, { status: 201 });
}

const listQuerySchema = z.object({
  kind: z.enum(["note", "journal", "bookmark"]).optional(),
  archived: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().optional(),
  q: z.string().max(120).optional(),
});

export async function GET(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  const url = new URL(request.url);
  const parsed = listQuerySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return jsonError("INVALID_QUERY", 400);
  const { kind, archived, limit, cursor, q } = parsed.data;

  let query = supabase
    .from("entries")
    .select("id, kind, title, content, url, tags, archived, version, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit ?? 30);
  if (kind) query = query.eq("kind", kind);
  if (archived) query = query.eq("archived", archived === "true");
  if (cursor) query = query.lt("updated_at", cursor);
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, "")}%`;
    query = query.or(`title.ilike.${like},content.ilike.${like}`);
  }
  const { data, error } = await query;
  if (error) return jsonError("DB_ERROR", 500);
  const items = data ?? [];
  const nextCursor = items.length === (limit ?? 30) ? items[items.length - 1]?.updated_at : null;
  return Response.json({ items, nextCursor });
}
