import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

async function probe() {
  const started = Date.now();
  // Lightweight PostgREST query with the service role when available.
  if (hasAdminKey()) {
    try {
      const admin = createAdminClient();
      const { error } = await admin.from("library_items").select("id").limit(1);
      if (!error) return { ok: true, via: "rest", ms: Date.now() - started };
      console.error("[health] rest probe error", error.message);
    } catch (e) {
      console.error("[health] rest probe failed", e instanceof Error ? e.message : e);
    }
  }
  // Fallback: the health_ping RPC (callable with the publishable key).
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const res = await fetch(`${url}/rest/v1/rpc/health_ping`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean; library_active?: number };
      if (data?.ok) return { ok: true, via: "rpc", library_active: data.library_active ?? 0, ms: Date.now() - started };
    }
    return { ok: false, via: "rpc", status: res.status, ms: Date.now() - started };
  } catch (e) {
    console.error("[health] rpc probe failed", e instanceof Error ? e.message : e);
    return { ok: false, via: "none", ms: Date.now() - started };
  }
}

/**
 * Cron keep-alive + health probe. Fails closed: requires `Authorization: Bearer <CRON_SECRET>`
 * (Vercel Cron sends this automatically). Vercel Hobby only runs crons once a day.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return Response.json({ ok: false, error: "CRON_SECRET_NOT_SET" }, { status: 503 });
  }
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !safeEqual(token, secret)) {
    return Response.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
  const result = await probe();
  return Response.json(result, { status: result.ok ? 200 : 503 });
}
