import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

/**
 * Consumes one token from a rate-limit bucket. Fails open if the RPC errors
 * (misconfiguration should not lock the owner out) but logs the error.
 */
export async function allowRate(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bucket: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc("consume_rate_limit", {
      p_bucket: bucket,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) {
      console.error("[rate-limit] rpc error", bucket, error.message);
      return true;
    }
    return data === true;
  } catch (e) {
    console.error("[rate-limit] failed", bucket, e);
    return true;
  }
}

export function tooManyRequests() {
  return Response.json({ error: "RATE_LIMITED", message: "Terlalu banyak permintaan. Coba lagi sebentar lagi." }, { status: 429 });
}

export function sha256(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

/** Canonical text used for embeddings & change detection. */
export function entryEmbeddingText(e: { title?: string | null; content?: string | null; tags?: string[] | null; kind?: string | null }) {
  return [e.title ?? "", (e.tags ?? []).join(" "), e.content ?? ""].filter(Boolean).join("\n").slice(0, 8000);
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return Response.json({ error: message, ...extra }, { status });
}
