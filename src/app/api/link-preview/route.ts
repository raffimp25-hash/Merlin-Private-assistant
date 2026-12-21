import { z } from "zod";
import { allowRate, jsonError, requireUser, tooManyRequests } from "@/lib/server/guard";
import { parseLinkPreview, safeFetchHtml } from "@/lib/server/safe-fetch";

export const runtime = "nodejs";

const schema = z.object({ url: z.string().trim().min(1).max(2000) });

const REASON_MESSAGE: Record<string, string> = {
  INVALID_URL: "URL tidak valid.",
  SCHEME: "Hanya tautan http atau https yang didukung.",
  CREDENTIALS: "URL tidak boleh berisi nama pengguna atau kata sandi.",
  PORT: "Port pada URL ini tidak diizinkan.",
  HOST: "Alamat situs tidak valid.",
  LOCAL_HOST: "Alamat lokal tidak dapat diambil.",
  BLOCKED_IP: "Alamat ini mengarah ke jaringan internal atau privat, jadi tidak diambil.",
  DNS: "Nama situs tidak ditemukan.",
  TIMEOUT: "Situs terlalu lama merespons.",
  TOO_LARGE: "Halaman situs terlalu besar untuk dipratinjau.",
  CONTENT_TYPE: "Halaman bukan HTML, jadi tidak bisa dipratinjau.",
  TOO_MANY_REDIRECTS: "Terlalu banyak pengalihan.",
  BAD_REDIRECT: "Pengalihan situs tidak valid.",
};

export async function POST(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) return jsonError("UNAUTHORIZED", 401);

  if (!(await allowRate(supabase, "link_preview", 20, 300))) return tooManyRequests();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("URL tidak valid.", 400);

  const raw = parsed.data.url;
  let normalized = raw;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(raw)) normalized = `https://${raw}`;

  const res = await safeFetchHtml(normalized);
  if (!res.ok) {
    const status = res.reason.startsWith("HTTP_") ? 422 : 400;
    return Response.json(
      { ok: false, error: res.reason, message: REASON_MESSAGE[res.reason] ?? "Tidak dapat mengambil pratinjau tautan." },
      { status },
    );
  }
  const preview = parseLinkPreview(res.html);
  return Response.json({ ok: true, ...preview, finalUrl: res.finalUrl });
}
