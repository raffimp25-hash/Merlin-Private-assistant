import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { hasGeminiKey } from "@/lib/ai/models";
import { UUID_RE } from "@/lib/entry-input";
import { normalizeChatSources, type ChatThreadRow, type ChatUiMessage } from "@/lib/chat-ui";
import { ChatClient } from "@/components/chat/chat-client";

export const metadata: Metadata = { title: "Asisten" };
export const dynamic = "force-dynamic";

export default async function AsistenPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const sp = await searchParams;
  const rawT = Array.isArray(sp.t) ? sp.t[0] : sp.t;
  const supabase = await createClient();

  const { data: threadRows } = await supabase
    .from("chat_threads")
    .select("id, title, updated_at")
    .order("updated_at", { ascending: false })
    .limit(80);

  const threadIds = (threadRows ?? []).map((t) => String(t.id));
  const withSources = new Set<string>();
  if (threadIds.length > 0) {
    const { data: sourceRows } = await supabase
      .from("chat_messages")
      .select("thread_id, sources")
      .in("thread_id", threadIds)
      .limit(2000);
    for (const r of sourceRows ?? []) {
      if (Array.isArray(r.sources) && r.sources.length > 0) withSources.add(String(r.thread_id));
    }
  }

  const threads: ChatThreadRow[] = (threadRows ?? []).map((t) => ({
    id: String(t.id),
    title: typeof t.title === "string" && t.title.trim() ? t.title : "Percakapan baru",
    updated_at: String(t.updated_at),
    has_sources: withSources.has(String(t.id)),
  }));

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const rawName =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    (typeof meta.display_name === "string" && meta.display_name) ||
    "";
  const displayName = rawName.trim() ? rawName.trim().split(/\s+/)[0] : null;

  const initialThreadId: string | null = rawT && UUID_RE.test(rawT) ? rawT : null;
  let initialMessages: ChatUiMessage[] = [];
  if (initialThreadId) {
    const { data } = await supabase
      .from("chat_messages")
      .select("id, role, content, sources, created_at")
      .eq("thread_id", initialThreadId)
      .order("created_at", { ascending: true })
      .limit(300);
    initialMessages = (data ?? [])
      .filter((r) => r.role === "user" || r.role === "assistant")
      .map((r) => ({
        id: String(r.id),
        role: r.role as "user" | "assistant",
        content: typeof r.content === "string" ? r.content : "",
        sources: normalizeChatSources(r.sources),
        createdAt: String(r.created_at),
        persisted: true,
      }));
  }

  const { data: liveAttemptRow } = await supabase
    .from("quiz_attempts")
    .select("id, mode, category, total_count")
    .eq("status", "in_progress")
    .gt("deadline_at", new Date().toISOString())
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const continueAttempt = liveAttemptRow
    ? {
        id: String(liveAttemptRow.id),
        mode: String(liveAttemptRow.mode ?? "tryout"),
        category: liveAttemptRow.category == null ? null : String(liveAttemptRow.category),
        total_count: Number(liveAttemptRow.total_count ?? 0),
      }
    : null;

  return (
    <ChatClient
      initialThreads={threads}
      initialThreadId={initialThreadId}
      initialMessages={initialMessages}
      hasKey={hasGeminiKey()}
      displayName={displayName}
      continueAttempt={continueAttempt}
    />
  );
}
