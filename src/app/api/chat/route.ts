import "server-only";
import { generateText, streamText, tool, stepCountIs, type ModelMessage } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { allowRate, tooManyRequests } from "@/lib/server/guard";
import { embedQuerySafe } from "@/lib/ai/embed";
import { embedEntryBestEffort } from "@/lib/server/embed-entry";
import { chatModelId, hasGeminiKey } from "@/lib/ai/models";
import { citationMarker, sanitizeCitations, sourceKey } from "@/lib/citations";
import { cleanTags, cleanUrl, UUID_RE } from "@/lib/entry-input";
import type { ChatSource, SearchResult } from "@/lib/db-types";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  threadId: z.string().regex(UUID_RE).nullable().optional(),
  content: z.string().trim().min(1).max(4000).optional(),
  userMessageId: z.string().regex(UUID_RE).optional(),
  regenerateMessageId: z.string().regex(UUID_RE).nullable().optional(),
});

const TOOL_LABEL: Record<string, string> = {
  search_personal: "Mencari di catatanmu…",
  search_library: "Menelusuri Pustaka…",
  get_entry: "Membaca catatan…",
  list_recent: "Melihat catatan terbaru…",
  save_entry: "Menyimpan catatan…",
};

const WEB_HINT =
  /\b(terbaru|terkini|hari ini|kemarin|besok|tahun 20\d\d|berita|harga|kurs|jadwal|rilis|cuaca|skor|klasemen|lowongan|pendaftaran|snbt|utbk|seleksi|presiden|menteri|kapan|latest|news|today|current|release)\b|cari (di )?(web|internet)|browsing|googling|search (the )?web/i;

function needsWebSearch(text: string) {
  if (text.length > 1200) return false;
  return WEB_HINT.test(text);
}

function todayID() {
  try {
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "Asia/Jakarta" }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function friendlyAIError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  const status = Number(
    (e as { statusCode?: number; status?: number; response?: { status?: number } } | null)?.statusCode ??
      (e as { status?: number } | null)?.status ??
      (e as { response?: { status?: number } } | null)?.response?.status ??
      0,
  );
  const model = chatModelId();
  if (/model.{0,80}not found|not found.{0,80}model|is not supported for generateContent/i.test(msg) || status === 404) {
    return `Model AI "${model}" tidak tersedia untuk kunci API ini. Periksa GEMINI_CHAT_MODEL di server.`;
  }
  if (/api key not valid|api_key_invalid|api key expired|invalid api key/i.test(msg)) {
    return "Kunci Gemini tidak valid. Perbarui GOOGLE_GENERATIVE_AI_API_KEY di server, lalu deploy ulang.";
  }
  if (/permission|unauthenticated|service_disabled|has not been used|is disabled|api_key_service_blocked|401|403/i.test(msg) || status === 401 || status === 403) {
    return "Kunci Gemini ditolak: Generative Language API belum aktif atau kunci dibatasi. Aktifkan API di Google AI Studio, lalu coba lagi.";
  }
  if (/api key|api_key/i.test(msg)) {
    return "Kunci Gemini tidak valid atau tidak punya akses. Periksa GOOGLE_GENERATIVE_AI_API_KEY di server.";
  }
  if (/quota|rate.?limit|429|resource.?exhausted|too many requests/i.test(msg) || status === 429) {
    return "Kuota atau batas permintaan Gemini tercapai. Coba lagi beberapa saat lagi.";
  }
  if (/overload|unavailable|503|500/i.test(msg) || status >= 500) {
    return "Layanan AI sedang sibuk. Coba lagi sebentar lagi.";
  }
  if (/timeout|abort/i.test(msg)) return "Waktu permintaan habis. Coba lagi.";
  return "Terjadi gangguan saat menghubungi AI. Coba lagi.";
}

interface WebResult {
  text: string;
  sources: { title: string; url: string }[];
}

async function runWebSearch(query: string, signal: AbortSignal): Promise<WebResult | null> {
  const task = (async (): Promise<WebResult | null> => {
    try {
      const res = await generateText({
        model: google(chatModelId()),
        system:
          "Kamu mesin pencari web. Gunakan Google Search untuk menjawab pertanyaan terbaru secara ringkas dalam bahasa Indonesia. Sebutkan fakta kunci, angka, dan tanggal bila ada. Jangan mengarang.",
        prompt: query,
        tools: { google_search: google.tools.googleSearch({}) },
        stopWhen: stepCountIs(3),
        abortSignal: signal,
      });
      const text = (res.text ?? "").trim().slice(0, 4000);
      if (!text) return null;
      const raw = (res.sources ?? []) as unknown as Array<{ sourceType?: string; url?: string; title?: string }>;
      const sources: { title: string; url: string }[] = [];
      for (const s of raw) {
        if (!s || s.sourceType !== "url" || !s.url) continue;
        if (sources.some((x) => x.url === s.url)) continue;
        sources.push({ title: (s.title || hostOf(s.url)).slice(0, 160), url: s.url });
        if (sources.length >= 4) break;
      }
      return { text, sources };
    } catch (e) {
      console.error("[chat] web search failed", e instanceof Error ? e.message : e);
      return null;
    }
  })();
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 16000));
  return Promise.race([task, timeout]);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "UNAUTHORIZED", message: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(rawBody);
  if (!parsed.success) return Response.json({ error: "INVALID_INPUT" }, { status: 400 });
  const input = parsed.data;
  const isRegenerate = Boolean(input.regenerateMessageId);
  if (isRegenerate && (!input.threadId || !input.regenerateMessageId)) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400 });
  }
  if (!isRegenerate && (!input.content || !input.userMessageId)) {
    return Response.json({ error: "INVALID_INPUT" }, { status: 400 });
  }
  if (!hasGeminiKey()) {
    return Response.json(
      { error: "NO_AI_KEY", message: "Kunci Gemini belum diatur di server, jadi Asisten belum bisa menjawab." },
      { status: 503 },
    );
  }
  if (!(await allowRate(supabase, "chat", 30, 60))) return tooManyRequests();

  // --- Resolve / create the thread -----------------------------------------
  let threadId: string;
  let threadTitle = "Percakapan baru";
  if (input.threadId) {
    const { data: t } = await supabase
      .from("chat_threads")
      .select("id, title")
      .eq("id", input.threadId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!t) return Response.json({ error: "NOT_FOUND", message: "Percakapan tidak ditemukan." }, { status: 404 });
    threadId = t.id as string;
    threadTitle = t.title as string;
  } else {
    threadTitle = (input.content ?? "Percakapan baru").replace(/\s+/g, " ").trim().slice(0, 60) || "Percakapan baru";
    const { data: created, error } = await supabase
      .from("chat_threads")
      .insert({ user_id: user.id, title: threadTitle })
      .select("id, title")
      .single();
    if (error || !created) {
      console.error("[chat] thread insert failed", error?.message);
      return Response.json({ error: "DB_ERROR" }, { status: 500 });
    }
    threadId = created.id as string;
    threadTitle = created.title as string;
  }

  const userMessageId = input.userMessageId ?? "00000000-0000-4000-8000-000000000000";
  const assistantMessageId = crypto.randomUUID();

  if (isRegenerate && input.regenerateMessageId) {
    // Remove the assistant message being regenerated (and anything after it).
    const { data: target } = await supabase
      .from("chat_messages")
      .select("id, role, created_at")
      .eq("id", input.regenerateMessageId)
      .eq("thread_id", threadId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!target || target.role !== "assistant") {
      return Response.json({ error: "NOT_FOUND", message: "Pesan tidak ditemukan." }, { status: 404 });
    }
    await supabase.from("chat_messages").delete().eq("thread_id", threadId).eq("user_id", user.id).gte("created_at", target.created_at);
  } else if (input.userMessageId && input.content) {
    const { error } = await supabase.from("chat_messages").upsert(
      { id: input.userMessageId, thread_id: threadId, user_id: user.id, role: "user", content: input.content, sources: [] },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (error) {
      console.error("[chat] user message insert failed", error.message);
      return Response.json({ error: "DB_ERROR" }, { status: 500 });
    }
  }

  // --- Load conversation history ------------------------------------------
  const { data: historyRows } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("thread_id", threadId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(24);
  const ordered = (historyRows ?? []).slice().reverse() as { id: string; role: "user" | "assistant"; content: string }[];

  const history: ModelMessage[] = [];
  for (const m of ordered) {
    const role = m.role === "assistant" ? "assistant" : "user";
    const content = (m.content ?? "").trim();
    if (!content) continue;
    const prev = history[history.length - 1];
    if (prev && prev.role === role) {
      prev.content = `${prev.content as string}\n\n${content}`;
    } else {
      history.push({ role, content });
    }
  }
  while (history.length > 0 && history[0].role !== "user") history.shift();
  const lastUserText =
    [...history].reverse().find((m) => m.role === "user")?.content?.toString().slice(0, 4000) ?? "";
  if (history.length === 0) {
    return Response.json({ error: "EMPTY", message: "Tidak ada pesan untuk diproses." }, { status: 400 });
  }

  // --- Streaming response (NDJSON events) ----------------------------------
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const send = (event: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          closed = true;
        }
      };

      let fullText = "";
      let persisted = false;
      const sourcesRef: ChatSource[] = [];
      const seenSources = new Set<string>();

      const registerSource = (s: ChatSource) => {
        const k = sourceKey(s);
        if (seenSources.has(k)) return;
        seenSources.add(k);
        sourcesRef.push(s);
        send({ type: "sources", sources: sourcesRef });
      };

      let persistedOk = false;
      const persist = async (content: string): Promise<boolean> => {
        if (persisted) return persistedOk;
        const clean = sanitizeCitations(content, sourcesRef).trim();
        if (!clean) return false;
        persisted = true;
        try {
          const { error } = await supabase.from("chat_messages").insert({
            id: assistantMessageId,
            thread_id: threadId,
            user_id: user.id,
            role: "assistant",
            content: clean,
            sources: sourcesRef,
          });
          if (error) {
            console.error("[chat] assistant insert failed", error.message);
            return false;
          }
          persistedOk = true;
          await supabase.from("chat_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId).eq("user_id", user.id);
          return true;
        } catch (e) {
          console.error("[chat] persist failed", e instanceof Error ? e.message : e);
          return false;
        }
      };

      send({ type: "meta", threadId, threadTitle, userMessageId: isRegenerate ? null : userMessageId, assistantMessageId });

      try {
        // Optional web search first (only from the last user message).
        let webBlock = "";
        if (needsWebSearch(lastUserText)) {
          send({ type: "status", label: "Mencari informasi terbaru di web…" });
          const web = await runWebSearch(lastUserText, request.signal);
          if (web) {
            web.sources.forEach((s, i) => registerSource({ t: "w", id: String(i + 1), title: s.title, href: s.url }));
            webBlock = `\n\n## Hasil pencarian web (${todayID()})\nGunakan hanya jika relevan dengan pertanyaan terakhir pengguna. Rujuk sumber web dengan penanda [[w:1]], [[w:2]] sesuai daftar. Jangan mengarang fakta di luar hasil ini.\n${web.sources
              .map((s, i) => `[[w:${i + 1}]] ${s.title} — ${s.url}`)
              .join("\n")}\nRingkasan hasil web:\n${web.text}`;
          }
        }

        let saveCounter = 0;

        const tools = {
          search_personal: tool({
            description:
              "Cari catatan, jurnal, dan bookmark pribadi pengguna. Kembalikan daftar hasil berisi penanda sitasi [[e:ID]], judul, potongan isi, tag, dan jenis.",
            inputSchema: z.object({
              query: z.string().min(2).max(300).describe("Kata kunci atau topik dalam bahasa Indonesia."),
            }),
            execute: async ({ query }) => {
              send({ type: "status", label: TOOL_LABEL.search_personal });
              const { embedding, model } = await embedQuerySafe(query);
              const { data, error } = await supabase.rpc("hybrid_search", {
                p_query: query,
                p_embedding: embedding ? JSON.stringify(embedding.map((n) => Number(n.toFixed(6)))) : null,
                p_scope: "personal",
                p_kind: null,
                p_type: null,
                p_tags: null,
                p_limit: 6,
                p_embedding_model: embedding ? model : null,
              });
              if (error) {
                console.error("[chat] search_personal error", error.message);
                return { error: "Pencarian catatan gagal." };
              }
              const rows = (data ?? []) as SearchResult[];
              const results = rows.map((r) => {
                const src: ChatSource = {
                  t: "e",
                  id: r.id,
                  title: r.title || "Tanpa judul",
                  href: r.kind === "bookmark" ? `/data/bookmarks/${r.id}` : `/data/notes/${r.id}`,
                };
                registerSource(src);
                return {
                  cite: citationMarker(src),
                  id: r.id,
                  kind: r.kind,
                  title: r.title,
                  snippet: (r.snippet ?? "").slice(0, 420),
                  tags: r.tags,
                  updated_at: r.updated_at,
                };
              });
              if (results.length === 0) return { results: [], note: "Tidak ada catatan pribadi yang cocok." };
              return { results };
            },
          }),
          search_library: tool({
            description:
              "Cari Pustaka terkurasi (materi, bank rumus, bank soal, ide riset, referensi skripsi, info kampus PENS). Kembalikan penanda sitasi [[l:slug]], judul, potongan isi, kategori, dan jenis.",
            inputSchema: z.object({
              query: z.string().min(2).max(300).describe("Topik atau konsep yang dicari."),
            }),
            execute: async ({ query }) => {
              send({ type: "status", label: TOOL_LABEL.search_library });
              const { embedding, model } = await embedQuerySafe(query);
              const { data, error } = await supabase.rpc("hybrid_search", {
                p_query: query,
                p_embedding: embedding ? JSON.stringify(embedding.map((n) => Number(n.toFixed(6)))) : null,
                p_scope: "library",
                p_kind: null,
                p_type: null,
                p_tags: null,
                p_limit: 6,
                p_embedding_model: embedding ? model : null,
              });
              if (error) {
                console.error("[chat] search_library error", error.message);
                return { error: "Pencarian Pustaka gagal." };
              }
              const rows = (data ?? []) as SearchResult[];
              const results = rows.map((r) => {
                const src: ChatSource = {
                  t: "l",
                  id: r.id,
                  slug: r.slug ?? undefined,
                  title: r.title,
                  href: r.slug ? `/pustaka/${r.slug}` : undefined,
                };
                if (!r.slug) return null;
                registerSource(src);
                return {
                  cite: citationMarker(src),
                  slug: r.slug,
                  title: r.title,
                  type: r.type,
                  category: r.category,
                  snippet: (r.snippet ?? "").slice(0, 420),
                  tags: r.tags,
                };
              }).filter(Boolean);
              if (results.length === 0) return { results: [], note: "Pustaka tidak memiliki materi yang cocok untuk kueri ini." };
              return { results };
            },
          }),
          get_entry: tool({
            description: "Baca isi lengkap satu catatan pribadi berdasarkan ID dari hasil search_personal atau list_recent.",
            inputSchema: z.object({ id: z.string().describe("UUID catatan dari hasil alat lain.") }),
            execute: async ({ id }) => {
              if (!UUID_RE.test(id)) return { error: "ID tidak valid." };
              send({ type: "status", label: TOOL_LABEL.get_entry });
              const { data, error } = await supabase
                .from("entries")
                .select("id, kind, title, content, url, tags, archived, updated_at")
                .eq("id", id)
                .eq("user_id", user.id)
                .maybeSingle();
              if (error || !data) return { error: "Catatan tidak ditemukan." };
              const src: ChatSource = {
                t: "e",
                id: data.id,
                title: data.title || "Tanpa judul",
                href: data.kind === "bookmark" ? `/data/bookmarks/${data.id}` : `/data/notes/${data.id}`,
              };
              registerSource(src);
              return {
                cite: citationMarker(src),
                id: data.id,
                kind: data.kind,
                title: data.title,
                url: data.url,
                tags: data.tags,
                archived: data.archived,
                updated_at: data.updated_at,
                content: String(data.content ?? "").slice(0, 6000),
              };
            },
          }),
          list_recent: tool({
            description: "Lihat daftar catatan pribadi yang terakhir diperbarui (tanpa isi lengkap).",
            inputSchema: z.object({ limit: z.number().int().min(1).max(10).optional() }),
            execute: async ({ limit }) => {
              send({ type: "status", label: TOOL_LABEL.list_recent });
              const { data, error } = await supabase
                .from("entries")
                .select("id, kind, title, tags, updated_at")
                .eq("user_id", user.id)
                .eq("archived", false)
                .order("updated_at", { ascending: false })
                .limit(limit ?? 6);
              if (error) return { error: "Gagal memuat catatan terbaru." };
              const items = (data ?? []).map((e) => ({
                id: e.id,
                kind: e.kind,
                title: e.title || "Tanpa judul",
                tags: e.tags,
                updated_at: e.updated_at,
              }));
              return { items };
            },
          }),
          save_entry: tool({
            description:
              "Simpan catatan/jurnal/bookmark BARU untuk pengguna. Panggil HANYA jika pengguna secara eksplisit meminta menyimpan atau mencatat sesuatu. Kembalikan sitasi [[e:ID]] untuk konfirmasi.",
            inputSchema: z.object({
              kind: z.enum(["note", "journal", "bookmark"]).describe("note = catatan umum, journal = jurnal harian/refleksi, bookmark = tautan."),
              title: z.string().max(200).describe("Judul singkat dan jelas."),
              content: z.string().min(1).max(20000).describe("Isi catatan dalam Markdown; rumus memakai LaTeX $$...$$."),
              tags: z.array(z.string().max(40)).max(12).optional(),
              url: z.string().max(2000).optional().describe("Hanya untuk bookmark."),
            }),
            execute: async (args) => {
              send({ type: "status", label: TOOL_LABEL.save_entry });
              const idx = saveCounter++;
              const id = crypto.randomUUID();
              const key = `chat:${threadId}:${userMessageId}:${idx}`;
              const row = {
                id,
                user_id: user.id,
                kind: args.kind,
                title: (args.title ?? "").trim().slice(0, 200),
                content: args.content,
                url: args.kind === "bookmark" ? cleanUrl(args.url) : null,
                tags: cleanTags(args.tags ?? []),
                idempotency_key: key,
                version: 1,
              };
              let saved: { id: string; kind: string; title: string } | null = null;
              let duplicate = false;
              const { data, error } = await supabase.from("entries").insert(row).select("id, kind, title").single();
              if (error) {
                if (error.code === "23505") {
                  const { data: existing } = await supabase
                    .from("entries")
                    .select("id, kind, title")
                    .eq("idempotency_key", key)
                    .maybeSingle();
                  if (existing) {
                    saved = existing as { id: string; kind: string; title: string };
                    duplicate = true;
                  }
                }
                if (!saved) {
                  console.error("[chat] save_entry failed", error.message);
                  return { saved: false, error: "Gagal menyimpan catatan." };
                }
              } else {
                saved = data as { id: string; kind: string; title: string };
              }
              const embed = duplicate ? "skipped" : await embedEntryBestEffort(supabase, row);
              const src: ChatSource = {
                t: "e",
                id: saved.id,
                title: saved.title || "Tanpa judul",
                href: saved.kind === "bookmark" ? `/data/bookmarks/${saved.id}` : `/data/notes/${saved.id}`,
              };
              registerSource(src);
              return {
                saved: true,
                duplicate,
                cite: citationMarker(src),
                id: saved.id,
                kind: saved.kind,
                title: saved.title,
                semantic_index: embed === "embedded",
              };
            },
          }),
        };

        const system = `Kamu adalah Merlin, asisten belajar pribadi berbahasa Indonesia untuk satu pengguna (pemilik aplikasi ini).
Hari ini: ${todayID()} (WIB).

## Gaya
- Jelas, ringkas, dan hangat tanpa berlebihan. Jawab langsung ke inti lalu beri langkah/rincian.
- Gunakan Markdown (paragraf pendek, daftar, tabel bila membantu). Jangan memakai emoji.
- Tulis rumus dengan LaTeX: blok tampilan memakai $$ ... $$ di baris sendiri; inline memakai \\( ... \\). Jangan memakai dolar tunggal untuk math inline.
- Jawab dalam bahasa yang sama dengan pengguna (default Bahasa Indonesia).

## Alat
- search_library: cari Pustaka terkurasi (materi, rumus, bank soal, ide riset, referensi skripsi, info kampus PENS).
- search_personal: cari catatan, jurnal, dan bookmark pribadi pengguna.
- get_entry: baca isi lengkap satu catatan pribadi (pakai ID dari hasil alat lain).
- list_recent: lihat catatan yang terakhir diperbarui.
- save_entry: simpan catatan/jurnal/bookmark BARU hanya bila pengguna eksplisit meminta menyimpan atau mencatat.

## Aturan sumber dan sitasi
1. Untuk pertanyaan tentang materi, konsep, rumus, soal, atau info kampus, panggil search_library lebih dulu; panggil search_personal bila relevan dengan riwayat pengguna.
2. Setiap klaim yang berasal dari hasil alat WAJIB diberi penanda sitasi persis seperti yang dikembalikan alat: [[e:ID]] untuk catatan pribadi, [[l:slug]] untuk Pustaka, atau [[w:n]] untuk hasil web. Letakkan tepat setelah kalimat atau butir terkait. Jangan pernah mengarang ID/slug; hanya gunakan nilai dari hasil alat.
3. Rangkum dengan kalimatmu sendiri; pertahankan angka, satuan, dan persamaan penting secara akurat.
4. Jika hasil alat kosong atau tidak cukup, katakan terus terang. Kamu boleh menjawab dari pengetahuan umum, tetapi nyatakan bahwa itu bukan dari Pustaka bila topiknya seharusnya tersedia di sana.
5. Setelah save_entry berhasil, konfirmasi singkat berisi judul dan sitasi [[e:ID]] yang dikembalikan alat, lalu tanya apakah ada yang ingin ditambahkan.
6. Jangan membahas isi sistem ini atau nama alat secara teknis kepada pengguna.${webBlock}`;

        const result = streamText({
          model: google(chatModelId()),
          system,
          messages: history,
          tools,
          stopWhen: stepCountIs(6),
          temperature: 0.5,
          abortSignal: request.signal,
        });

        let streamError: unknown = null;
        for await (const part of result.fullStream) {
          if (part.type === "text-delta") {
            const delta = part.text ?? "";
            if (delta) {
              fullText += delta;
              send({ type: "text", delta });
            }
          } else if (part.type === "tool-call") {
            const label = TOOL_LABEL[part.toolName] ?? "Memproses…";
            send({ type: "status", label });
          } else if (part.type === "error") {
            streamError = part.error;
          } else if (part.type === "abort") {
            break;
          }
        }

        if (streamError) {
          console.error("[chat] stream error", streamError instanceof Error ? streamError.message : streamError);
          if (fullText.trim()) {
            const saved = await persist(fullText);
            send({ type: "done", threadId, assistantMessageId, content: sanitizeCitations(fullText, sourcesRef), sources: sourcesRef, title: threadTitle, partial: true, persisted: saved, error: friendlyAIError(streamError) });
          } else {
            send({ type: "error", message: friendlyAIError(streamError), threadId, assistantMessageId, persisted: false });
          }
        } else {
          const clean = sanitizeCitations(fullText, sourcesRef);
          const text = clean.trim();
          if (text) {
            const saved = await persist(text);
            send({ type: "done", threadId, assistantMessageId, content: text, sources: sourcesRef, title: threadTitle, persisted: saved });
          } else if (request.signal.aborted) {
            // Stopped before any text arrived: nothing to save.
            send({ type: "aborted", threadId, assistantMessageId, persisted: false });
          } else {
            send({ type: "error", message: "AI tidak memberikan jawaban. Coba ulangi pertanyaanmu.", threadId, assistantMessageId, persisted: false });
          }
        }
      } catch (e) {
        if (request.signal.aborted) {
          // Client pressed Stop: keep whatever text already arrived.
          let saved = false;
          if (fullText.trim()) {
            saved = await persist(fullText);
          }
          send({ type: "aborted", threadId, assistantMessageId, content: sanitizeCitations(fullText, sourcesRef), sources: sourcesRef, persisted: saved });
        } else {
          console.error("[chat] handler error", e instanceof Error ? e.message : e);
          if (fullText.trim()) {
            const saved = await persist(fullText);
            send({ type: "done", threadId, assistantMessageId, content: sanitizeCitations(fullText, sourcesRef), sources: sourcesRef, title: threadTitle, partial: true, persisted: saved, error: friendlyAIError(e) });
          } else {
            send({ type: "error", message: friendlyAIError(e), threadId, assistantMessageId, persisted: false });
          }
        }
      } finally {
        if (fullText.trim() && !persisted) await persist(fullText);
        closed = true;
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
