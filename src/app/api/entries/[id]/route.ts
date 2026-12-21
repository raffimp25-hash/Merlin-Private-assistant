import { z } from "zod";
import { allowRate, jsonError, requireUser, tooManyRequests } from "@/lib/server/guard";
import { embedEntryBestEffort } from "@/lib/server/embed-entry";
import { cleanTags, cleanUrl, UUID_RE } from "@/lib/entry-input";

export const runtime = "nodejs";

const patchSchema = z.object({
  expected_version: z.number().int().min(1),
  kind: z.enum(["note", "journal", "bookmark"]).optional(),
  title: z.string().max(200).optional(),
  content: z.string().max(200_000).optional(),
  url: z.string().trim().max(2000).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  archived: z.boolean().optional(),
});

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { supabase, user } = await requireUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  if (!UUID_RE.test(id)) return jsonError("NOT_FOUND", 404);

  if (!(await allowRate(supabase, "entries:write", 180, 60))) return tooManyRequests();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", 400);
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError("INVALID_INPUT", 400);
  const input = parsed.data;

  const { data: existing, error: readErr } = await supabase
    .from("entries")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (readErr) return jsonError("DB_ERROR", 500);
  if (!existing) return jsonError("NOT_FOUND", 404);

  if (existing.version !== input.expected_version) {
    return Response.json({ error: "CONFLICT", current: existing }, { status: 409 });
  }

  const patch: Record<string, unknown> = { version: existing.version + 1 };
  if (input.kind !== undefined) patch.kind = input.kind;
  if (input.title !== undefined) patch.title = input.title.trim().slice(0, 200);
  if (input.content !== undefined) patch.content = input.content;
  if (input.url !== undefined) patch.url = cleanUrl(input.url);
  if (input.tags !== undefined) patch.tags = cleanTags(input.tags);
  if (input.archived !== undefined) patch.archived = input.archived;

  const { data: updated, error } = await supabase
    .from("entries")
    .update(patch)
    .eq("id", id)
    .eq("version", input.expected_version)
    .select("*")
    .maybeSingle();
  if (error) {
    console.error("[entries] update failed", error.message);
    return jsonError("DB_ERROR", 500);
  }
  if (!updated) {
    const { data: current } = await supabase.from("entries").select("*").eq("id", id).maybeSingle();
    return Response.json({ error: "CONFLICT", current }, { status: 409 });
  }

  const contentChanged =
    input.title !== undefined || input.content !== undefined || input.tags !== undefined || input.kind !== undefined;
  let embed: "embedded" | "skipped" | "failed" | "unchanged" = "unchanged";
  if (contentChanged) {
    embed = await embedEntryBestEffort(supabase, updated);
    if (embed === "embedded") {
      const { data: fresh } = await supabase.from("entries").select("*").eq("id", id).maybeSingle();
      if (fresh) return Response.json({ entry: fresh, embed });
    }
  }
  return Response.json({ entry: updated, embed });
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { supabase, user } = await requireUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);
  if (!UUID_RE.test(id)) return jsonError("NOT_FOUND", 404);
  const { error } = await supabase.from("entries").delete().eq("id", id).eq("user_id", user.id);
  if (error) return jsonError("DB_ERROR", 500);
  return Response.json({ ok: true });
}
