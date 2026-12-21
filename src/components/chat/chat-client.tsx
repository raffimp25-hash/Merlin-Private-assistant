"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  History,
  Library,
  ListChecks,
  Loader2,
  MessageCircle,
  NotebookPen,
  PanelLeft,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatRelativeID, uuid } from "@/lib/utils";
import { APP_NAME } from "@/lib/app-config";
import type { ChatSource } from "@/lib/db-types";
import {
  createCitationStreamFilter,
  orderSourcesByText,
  renderCitationRefs,
  sanitizeCitations,
  trimUnclosedMath,
} from "@/lib/citations";
import {
  normalizeChatSources,
  type ChatThreadRow,
  type ChatUiMessage,
} from "@/lib/chat-ui";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { NoticeBar } from "@/components/ui/notice-bar";
import { ConfirmDialog, Dialog, DialogContent, Sheet } from "@/components/ui/dialog";
import { Markdown } from "@/components/markdown";
import { CompassMark } from "@/components/app-shell";

const SUGGESTIONS = [
  "Jelaskan hukum Ohm beserta contoh soalnya.",
  "Buat rangkuman rumus integral lengkap dengan cara pakainya.",
  "Cari catatan saya tentang osilasi.",
  "Buat 5 soal latihan subnetting beserta pembahasannya.",
];

function isCoarsePointer() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
}

/** Drops an incomplete trailing citation marker after a stopped stream. */
function stripDanglingMarker(s: string) {
  return s.replace(/\[\[(?:[elw](?::[A-Za-z0-9_-]*)?)?$/, "");
}

interface ChatEvent {
  type: "meta" | "status" | "sources" | "text" | "done" | "error" | "aborted";
  threadId?: string;
  threadTitle?: string;
  userMessageId?: string | null;
  assistantMessageId?: string;
  label?: string;
  delta?: string;
  sources?: unknown;
  content?: string;
  title?: string;
  message?: string;
  error?: string;
  partial?: boolean;
  persisted?: boolean;
}

export interface ChatClientProps {
  initialThreads: ChatThreadRow[];
  initialThreadId: string | null;
  initialMessages: ChatUiMessage[];
  hasKey: boolean;
}

export function ChatClient({ initialThreads, initialThreadId, initialMessages, hasKey }: ChatClientProps) {
  const [threads, setThreads] = React.useState<ChatThreadRow[]>(initialThreads);
  const [threadId, setThreadId] = React.useState<string | null>(initialThreadId);
  const threadIdRef = React.useRef<string | null>(initialThreadId);
  const [messages, setMessagesState] = React.useState<ChatUiMessage[]>(initialMessages);
  const messagesRef = React.useRef<ChatUiMessage[]>(initialMessages);
  const [input, setInput] = React.useState("");
  const [streaming, setStreaming] = React.useState(false);
  const streamingRef = React.useRef(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const [loadingThread, setLoadingThread] = React.useState(false);
  const [threadError, setThreadError] = React.useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(true);
  const [renameTarget, setRenameTarget] = React.useState<ChatThreadRow | null>(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [renaming, setRenaming] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ChatThreadRow | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const [atBottom, setAtBottom] = React.useState(true);
  const autoScrollRef = React.useRef(true);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const taRef = React.useRef<HTMLTextAreaElement>(null);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateMessages = React.useCallback((updater: (prev: ChatUiMessage[]) => ChatUiMessage[]) => {
    setMessagesState((prev) => {
      const next = updater(prev);
      messagesRef.current = next;
      return next;
    });
  }, []);

  const activeThread = threadId ? threads.find((t) => t.id === threadId) ?? null : null;
  const activeTitle = activeThread?.title || (threadId ? "Percakapan" : "Percakapan baru");

  // Initial scroll to the latest message of a restored thread.
  React.useEffect(() => {
    const el = scrollRef.current;
    if (el && messagesRef.current.length > 0) el.scrollTop = el.scrollHeight;
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  // Keep pinned to the bottom while streaming unless the user scrolled up.
  React.useEffect(() => {
    if (!autoScrollRef.current) return;
    if (messages.length === 0) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Grow the composer with its content.
  React.useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 44), 160)}px`;
  }, [input]);

  function scrollToBottom(smooth: boolean) {
    autoScrollRef.current = true;
    setAtBottom(true);
    const el = scrollRef.current;
    if (!el) return;
    if (smooth) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    else el.scrollTop = el.scrollHeight;
  }

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight <= 80;
    autoScrollRef.current = near;
    setAtBottom((prev) => (prev === near ? prev : near));
  }

  function touchThread(id: string, title?: string) {
    const now = new Date().toISOString();
    setThreads((prev) => {
      const existing = prev.find((t) => t.id === id);
      const row: ChatThreadRow = existing
        ? { ...existing, title: title ?? existing.title, updated_at: now }
        : { id, title: title ?? "Percakapan baru", updated_at: now };
      return [row, ...prev.filter((t) => t.id !== id)];
    });
  }

  function stopStream() {
    const controller = abortRef.current;
    abortRef.current = null;
    streamingRef.current = false;
    setStreaming(false);
    controller?.abort();
  }

  async function runAssistant(opts: { payload: Record<string, unknown>; assistantId: string }) {
    const controller = new AbortController();
    abortRef.current = controller;
    streamingRef.current = true;
    setStreaming(true);
    setAnnouncement("Asisten sedang menyiapkan jawaban.");

    let aid = opts.assistantId;
    const filter = createCitationStreamFilter();
    let displayed = "";
    let sources: ChatSource[] = [];
    let touchedThread = false;

    const patch = (p: Partial<ChatUiMessage>) => {
      updateMessages((prev) => prev.map((m) => (m.id === aid ? { ...m, ...p } : m)));
    };

    const adoptThread = (id: string, title?: string) => {
      const isNew = threadIdRef.current !== id;
      threadIdRef.current = id;
      setThreadId(id);
      window.history.replaceState(null, "", `/?t=${id}`);
      if (isNew) touchThread(id, title);
      else if (title) touchThread(id, title);
      touchedThread = true;
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(opts.payload),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        let msg = "Permintaan gagal. Coba lagi.";
        try {
          const data = (await res.json()) as { message?: string };
          if (data.message) msg = data.message;
        } catch {
          // Non-JSON error body.
        }
        if (res.status === 401) msg = "Sesi berakhir. Silakan masuk lagi untuk melanjutkan.";
        else if (res.status === 429) msg = "Terlalu banyak permintaan dalam waktu singkat. Tunggu sebentar lalu coba lagi.";
        else if (res.status === 503 && !msg.includes("Gemini")) msg = "Layanan AI belum aktif.";
        patch({ streaming: false, status: null, error: msg, persisted: false });
        setAnnouncement("Gagal mendapatkan jawaban.");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let finished = false;

      const handle = (ev: ChatEvent) => {
        switch (ev.type) {
          case "meta": {
            if (ev.threadId) adoptThread(ev.threadId, ev.threadTitle);
            if (ev.assistantMessageId && ev.assistantMessageId !== aid) {
              const oldId = aid;
              aid = ev.assistantMessageId;
              updateMessages((prev) => prev.map((m) => (m.id === oldId ? { ...m, id: aid } : m)));
            }
            break;
          }
          case "status": {
            patch({ status: ev.label ?? null });
            break;
          }
          case "sources": {
            sources = normalizeChatSources(ev.sources);
            patch({ sources });
            break;
          }
          case "text": {
            const delta = ev.delta ?? "";
            if (!delta) break;
            const out = filter.feed(delta);
            if (out) {
              displayed += out;
              patch({ content: displayed, status: null });
            }
            break;
          }
          case "done": {
            finished = true;
            const content = typeof ev.content === "string" ? ev.content : displayed;
            displayed = content;
            sources = normalizeChatSources(ev.sources ?? sources);
            patch({
              content,
              sources,
              streaming: false,
              status: null,
              error: ev.error ?? null,
              persisted: ev.persisted ?? false,
            });
            if (ev.threadId) adoptThread(ev.threadId, ev.title);
            setAnnouncement(ev.error ? "Jawaban selesai dengan catatan gangguan." : "Jawaban selesai.");
            break;
          }
          case "aborted": {
            finished = true;
            const content = typeof ev.content === "string" ? ev.content : displayed;
            sources = normalizeChatSources(ev.sources ?? sources);
            patch({
              content,
              sources,
              streaming: false,
              status: null,
              stopped: Boolean(content.trim()),
              persisted: ev.persisted ?? false,
            });
            if (ev.threadId) adoptThread(ev.threadId);
            setAnnouncement("Jawaban dihentikan.");
            break;
          }
          case "error": {
            finished = true;
            if (ev.threadId) adoptThread(ev.threadId);
            patch({
              streaming: false,
              status: null,
              error: ev.message ?? "Terjadi gangguan saat menghubungi AI.",
              persisted: false,
            });
            setAnnouncement("Gagal mendapatkan jawaban.");
            break;
          }
          default:
            break;
        }
      };

      while (!finished) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          let ev: ChatEvent;
          try {
            ev = JSON.parse(line) as ChatEvent;
          } catch {
            continue;
          }
          handle(ev);
        }
      }

      if (!finished) {
        const tail = stripDanglingMarker(filter.flush());
        const content = sanitizeCitations(displayed + tail, sources).trim();
        patch({
          content,
          streaming: false,
          status: null,
          stopped: Boolean(content.trim()),
          persisted: false,
          ...(content.trim() ? {} : { error: "Koneksi terputus sebelum jawaban selesai. Coba lagi." }),
        });
        if (content.trim()) setAnnouncement("Jawaban dihentikan.");
      }
    } catch {
      if (controller.signal.aborted) {
        const tail = stripDanglingMarker(filter.flush());
        const content = (displayed + tail).trim();
        updateMessages((prev) =>
          prev.map((m) => (m.id === aid ? { ...m, content, streaming: false, status: null, stopped: true } : m)),
        );
        setAnnouncement("Jawaban dihentikan.");
      } else {
        patch({
          streaming: false,
          status: null,
          error: "Tidak dapat terhubung ke server. Periksa koneksi internetmu lalu coba lagi.",
          persisted: false,
        });
        setAnnouncement("Gagal mendapatkan jawaban.");
      }
    } finally {
      if (!touchedThread && abortRef.current === controller && controller.signal.aborted) {
        // Nothing to update; thread list already reflects any created thread via meta.
      }
      if (abortRef.current === controller) {
        abortRef.current = null;
        streamingRef.current = false;
        setStreaming(false);
      }
    }
  }

  function sendMessage(rawText?: string) {
    const text = (rawText ?? input).trim();
    if (!text || streamingRef.current || !hasKey) return;
    const now = new Date().toISOString();
    const userMsg: ChatUiMessage = {
      id: uuid(),
      role: "user",
      content: text,
      sources: [],
      createdAt: now,
      persisted: true,
    };
    const assistantId = uuid();
    const assistantMsg: ChatUiMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      sources: [],
      createdAt: now,
      streaming: true,
    };
    updateMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setThreadError(null);
    scrollToBottom(false);
    void runAssistant({
      payload: { threadId: threadIdRef.current, content: text, userMessageId: userMsg.id },
      assistantId,
    });
    if (!isCoarsePointer()) taRef.current?.focus();
  }

  function regenerateMessage(msg: ChatUiMessage) {
    if (streamingRef.current) return;
    const tid = threadIdRef.current;
    if (!tid || !msg.persisted) return;
    const newId = uuid();
    const placeholder: ChatUiMessage = {
      id: newId,
      role: "assistant",
      content: "",
      sources: [],
      createdAt: new Date().toISOString(),
      streaming: true,
    };
    updateMessages((prev) => {
      const i = prev.findIndex((m) => m.id === msg.id);
      return [...(i >= 0 ? prev.slice(0, i) : prev), placeholder];
    });
    scrollToBottom(false);
    void runAssistant({ payload: { threadId: tid, regenerateMessageId: msg.id }, assistantId: newId });
  }

  function retryAssistant(msg: ChatUiMessage) {
    if (streamingRef.current) return;
    const tid = threadIdRef.current;
    if (msg.persisted && tid) {
      regenerateMessage(msg);
      return;
    }
    const list = messagesRef.current;
    const idx = list.findIndex((m) => m.id === msg.id);
    const userMsg = idx >= 0 ? [...list.slice(0, idx)].reverse().find((m) => m.role === "user") : undefined;
    if (!userMsg) return;
    const newId = uuid();
    const placeholder: ChatUiMessage = {
      id: newId,
      role: "assistant",
      content: "",
      sources: [],
      createdAt: new Date().toISOString(),
      streaming: true,
    };
    updateMessages((prev) => [...prev.filter((m) => m.id !== msg.id), placeholder]);
    scrollToBottom(false);
    void runAssistant({
      payload: { threadId: tid, content: userMsg.content, userMessageId: userMsg.id },
      assistantId: newId,
    });
  }

  function newChat() {
    stopStream();
    threadIdRef.current = null;
    setThreadId(null);
    updateMessages(() => []);
    setThreadError(null);
    setLoadingThread(false);
    setSheetOpen(false);
    window.history.replaceState(null, "", "/");
    autoScrollRef.current = true;
    setAtBottom(true);
    if (!isCoarsePointer()) taRef.current?.focus();
  }

  async function openThread(id: string) {
    setSheetOpen(false);
    setThreadError(null);
    if (id === threadIdRef.current && !loadingThread) {
      // Already viewing this thread: just close the sheet.
      return;
    }
    stopStream();
    threadIdRef.current = id;
    setThreadId(id);
    window.history.replaceState(null, "", `/?t=${id}`);
    updateMessages(() => []);
    setInput("");
    setLoadingThread(true);
    autoScrollRef.current = true;
    setAtBottom(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("chat_messages")
        .select("id, role, content, sources, created_at")
        .eq("thread_id", id)
        .order("created_at", { ascending: true })
        .limit(300);
      if (threadIdRef.current !== id) return;
      if (error) throw error;
      const rows = (data ?? []) as {
        id: string;
        role: string;
        content: string | null;
        sources: unknown;
        created_at: string;
      }[];
      updateMessages(() =>
        rows
          .filter((r) => r.role === "user" || r.role === "assistant")
          .map((r) => ({
            id: r.id,
            role: r.role as "user" | "assistant",
            content: r.content ?? "",
            sources: normalizeChatSources(r.sources),
            createdAt: r.created_at,
            persisted: true,
          })),
      );
      requestAnimationFrame(() => scrollToBottom(false));
    } catch {
      if (threadIdRef.current === id) {
        setThreadError("Tidak dapat memuat percakapan. Periksa koneksi internetmu lalu coba lagi.");
      }
    } finally {
      if (threadIdRef.current === id) setLoadingThread(false);
    }
  }

  function openRename(t: ChatThreadRow) {
    setRenameValue(t.title);
    if (sheetOpen) {
      setSheetOpen(false);
      setTimeout(() => setRenameTarget(t), 180);
    } else {
      setRenameTarget(t);
    }
  }

  function askDelete(t: ChatThreadRow) {
    if (sheetOpen) {
      setSheetOpen(false);
      setTimeout(() => setDeleteTarget(t), 180);
    } else {
      setDeleteTarget(t);
    }
  }

  async function submitRename(e: React.FormEvent) {
    e.preventDefault();
    const target = renameTarget;
    const title = renameValue.replace(/\s+/g, " ").trim().slice(0, 80);
    if (!target || !title || renaming) return;
    setRenaming(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("chat_threads").update({ title }).eq("id", target.id);
      if (error) throw error;
      setThreads((prev) => prev.map((t) => (t.id === target.id ? { ...t, title } : t)));
      setRenameTarget(null);
      toast.success("Judul percakapan diperbarui.");
    } catch {
      toast.error("Gagal mengubah judul. Coba lagi.");
    } finally {
      setRenaming(false);
    }
  }

  async function confirmDeleteThread() {
    const target = deleteTarget;
    if (!target) return;
    try {
      const supabase = createClient();
      const { error } = await supabase.from("chat_threads").delete().eq("id", target.id);
      if (error) throw error;
      setThreads((prev) => prev.filter((t) => t.id !== target.id));
      if (threadIdRef.current === target.id) {
        stopStream();
        threadIdRef.current = null;
        setThreadId(null);
        updateMessages(() => []);
        window.history.replaceState(null, "", "/");
      }
      toast.success("Percakapan dihapus.");
    } catch {
      toast.error("Gagal menghapus percakapan. Coba lagi.");
    }
  }

  async function copyMessage(msg: ChatUiMessage) {
    const text = renderCitationRefs(trimUnclosedMath(msg.content), msg.sources).trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msg.id);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast.error("Tidak dapat menyalin ke papan klip.");
    }
  }

  function onComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      if (isCoarsePointer()) return; // virtual keyboards: Enter inserts a newline
      e.preventDefault();
      sendMessage();
    }
  }

  function renderThreadRow(t: ChatThreadRow, variant: "sidebar" | "sheet") {
    const active = t.id === threadId;
    if (variant === "sidebar") {
      return (
        <li
          key={t.id}
          className={cn(
            "flex items-center gap-0.5 rounded-2xl border-[1.5px] pr-1.5 transition-colors duration-120 motion-reduce:transition-none",
            active ? "border-bold bg-accent shadow-pop-sm" : "border-transparent hover:bg-surface-raised",
          )}
        >
          <button
            type="button"
            onClick={() => openThread(t.id)}
            aria-current={active ? "true" : undefined}
            className="min-w-0 flex-1 rounded-2xl px-2.5 py-2 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring"
          >
            <span
              className={cn(
                "block truncate text-[13px]",
                active ? "font-bold text-accent-on" : "font-medium text-fg-primary",
              )}
            >
              {t.title || "Percakapan baru"}
            </span>
            <span className={cn("block truncate text-[11px]", active ? "text-accent-on/75" : "text-fg-muted")}>
              {formatRelativeID(t.updated_at)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => openRename(t)}
            aria-label={`Ubah judul: ${t.title}`}
            title="Ubah judul"
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
              active ? "text-accent-on/80 hover:bg-accent-on/15 hover:text-accent-on" : "text-fg-muted hover:bg-surface hover:text-fg-primary",
            )}
          >
            <Pencil className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => askDelete(t)}
            aria-label={`Hapus: ${t.title}`}
            title="Hapus percakapan"
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
              active ? "text-accent-on/80 hover:bg-accent-on/15 hover:text-accent-on" : "text-fg-muted hover:bg-danger-bg hover:text-danger-fg",
            )}
          >
            <Trash2 className="size-3.5" aria-hidden />
          </button>
        </li>
      );
    }
    return (
      <li
        key={t.id}
        className={cn(
          "flex items-center gap-0.5 rounded-2xl border-[1.5px] pr-1 transition-colors",
          active ? "border-bold bg-accent shadow-pop-sm" : "border-hairline bg-surface",
        )}
      >
        <button type="button" onClick={() => openThread(t.id)} className="min-w-0 flex-1 rounded-2xl px-3 py-2.5 text-left">
          <span
            className={cn(
              "block truncate text-sm",
              active ? "font-bold text-accent-on" : "font-medium text-fg-primary",
            )}
          >
            {t.title || "Percakapan baru"}
          </span>
          <span className={cn("block text-[12px]", active ? "text-accent-on/75" : "text-fg-muted")}>
            {formatRelativeID(t.updated_at)}
          </span>
        </button>
        <button
          type="button"
          onClick={() => openRename(t)}
          aria-label={`Ubah judul: ${t.title}`}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
            active ? "text-accent-on/80 hover:bg-accent-on/15 hover:text-accent-on" : "text-fg-muted hover:bg-surface-raised hover:text-fg-primary",
          )}
        >
          <Pencil className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => askDelete(t)}
          aria-label={`Hapus: ${t.title}`}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
            active ? "text-accent-on/80 hover:bg-accent-on/15 hover:text-accent-on" : "text-fg-muted hover:bg-danger-bg hover:text-danger-fg",
          )}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </li>
    );
  }

  return (
    <div className="chat-viewport flex w-full overflow-hidden bg-canvas">
      {/* Thread sidebar (desktop ≥1024px, collapsible) */}
      {historyOpen && (
        <aside className="glass-bar hidden w-[260px] shrink-0 flex-col border-r border-hairline lg:flex">
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-hairline px-3.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-muted">Percakapan</span>
            <button
              type="button"
              onClick={newChat}
              aria-label="Percakapan baru"
              title="Percakapan baru"
              className="inline-flex size-9 items-center justify-center rounded-full text-fg-primary outline-none transition-colors duration-120 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
            >
              <Plus className="size-[18px]" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {threads.length === 0 ? (
              <p className="px-3 py-8 text-center text-[13px] leading-relaxed text-fg-muted">
                Belum ada riwayat. Percakapan pertamamu akan muncul di sini.
              </p>
            ) : (
              <ul className="space-y-0.5">{threads.map((t) => renderThreadRow(t, "sidebar"))}</ul>
            )}
          </div>
        </aside>
      )}

      {/* Chat column */}
      <section className="relative flex min-w-0 flex-1 flex-col" aria-label="Asisten">
        {/* Mobile bar */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-1 border-b border-hairline px-2 lg:hidden">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-fg-primary outline-none transition-colors duration-120 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
          >
            <History className="size-[18px]" aria-hidden />
            Riwayat
          </button>
          <h2 className="min-w-0 flex-1 truncate text-center text-sm font-semibold tracking-[-0.01em]">
            {activeTitle}
          </h2>
          <button
            type="button"
            onClick={newChat}
            aria-label="Percakapan baru"
            title="Percakapan baru"
            className="inline-flex size-10 items-center justify-center rounded-full text-fg-primary outline-none transition-colors duration-120 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
          >
            <Plus className="size-5" aria-hidden />
          </button>
        </header>

        {/* Desktop bar */}
        <header className="hidden h-12 shrink-0 items-center justify-between gap-2 border-b border-hairline px-3 lg:flex">
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            aria-label={historyOpen ? "Sembunyikan riwayat" : "Tampilkan riwayat"}
            aria-pressed={historyOpen}
            title={historyOpen ? "Sembunyikan riwayat" : "Tampilkan riwayat"}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
          >
            <PanelLeft className="size-4" aria-hidden />
          </button>
          <h2 className="min-w-0 flex-1 truncate text-sm font-semibold tracking-[-0.01em]">{activeTitle}</h2>
          {activeThread && (
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => openRename(activeThread)}
                aria-label="Ubah judul percakapan"
                title="Ubah judul"
                className="inline-flex size-9 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
              >
                <Pencil className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => askDelete(activeThread)}
                aria-label="Hapus percakapan"
                title="Hapus percakapan"
                className="inline-flex size-9 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-120 hover:bg-danger-bg hover:text-danger-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </header>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            ref={scrollRef}
            onScroll={onScroll}
            role="log"
            aria-label="Percakapan"
            aria-live="off"
            className="scroll-pb-28 flex-1 overflow-y-auto overscroll-contain px-3 py-5 md:px-6"
          >
            {loadingThread ? (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-fg-muted" role="status">
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                Memuat percakapan…
              </div>
            ) : threadError ? (
              <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-14 text-center">
                <AlertTriangle className="size-6 text-danger-fg" aria-hidden />
                <p role="alert" className="text-sm text-fg-primary">
                  {threadError}
                </p>
                <Button variant="outline" size="sm" onClick={() => threadId && openThread(threadId)}>
                  Coba lagi
                </Button>
              </div>
            ) : messages.length === 0 ? (
              <div className="mx-auto flex min-h-full w-full max-w-[640px] flex-col items-center justify-center py-3 text-center md:py-8">
                <span className="grid size-12 -rotate-3 place-items-center rounded-2xl border-[1.5px] border-bold bg-accent text-accent-on shadow-pop md:size-14">
                  <CompassMark className="size-6 md:size-7" />
                </span>
                <p className="eyebrow mt-3.5 md:mt-5">Pandu // Asisten Pribadi</p>
                <h1 className="mt-2 text-balance text-[30px] font-extrabold leading-[1.0] tracking-[-0.035em] md:mt-2.5 md:text-[46px]">
                  Mulai belajar dari Pustaka atau catatanmu
                </h1>
                <p className="mt-2.5 max-w-[48ch] text-[14px] leading-relaxed text-fg-muted md:mt-3.5 md:text-[15px]">
                  Tanya konsep, minta rangkuman rumus, cari catatanmu, atau minta {APP_NAME} menyimpan catatan baru.
                  Jawaban dari Pustaka dan catatanmu akan disertai sumber.
                </p>

                <div className="mt-4 grid w-full gap-2 md:mt-6 md:gap-2.5 sm:grid-cols-2">
                  <Link
                    href="/pustaka"
                    className="group flex items-start gap-3 glass-panel rounded-2xl px-4 py-3 text-left outline-none transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:py-3.5"
                  >
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-info-bg text-info-fg ring-1 ring-black/10 dark:ring-white/10">
                      <Library className="size-[18px]" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-fg-primary">Jelajahi Pustaka</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-fg-muted">
                        Materi, rumus, dan bank soal terkurasi.
                      </span>
                    </span>
                  </Link>

                  <Link
                    href="/data/notes/new"
                    className="group flex items-start gap-3 glass-panel rounded-2xl px-4 py-3 text-left outline-none transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:py-3.5"
                  >
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-on ring-1 ring-black/10 dark:ring-white/10">
                      <NotebookPen className="size-[18px]" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-fg-primary">Buat Catatan Cepat</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-fg-muted">
                        Tulis dan simpan catatan Markdown.
                      </span>
                    </span>
                  </Link>

                  <Link
                    href="/kuis"
                    className="group flex items-start gap-3 glass-panel rounded-2xl px-4 py-3 text-left outline-none transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:py-3.5"
                  >
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-warn-bg text-warn-fg ring-1 ring-black/10 dark:ring-white/10">
                      <ListChecks className="size-[18px]" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-fg-primary">Uji Pemahaman</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-fg-muted">
                        Latihan dan try-out berskor.
                      </span>
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => sendMessage(SUGGESTIONS[0])}
                    disabled={!hasKey || streaming}
                    className={cn(
                      "group flex items-start gap-3 glass-panel rounded-2xl px-4 py-3 text-left outline-none transition-[transform,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none md:py-3.5",
                      hasKey
                        ? "hover:-translate-y-0.5 hover:shadow-float motion-reduce:hover:translate-y-0"
                        : "cursor-not-allowed opacity-70",
                    )}
                  >
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-ok-bg text-ok-fg ring-1 ring-black/10 dark:ring-white/10">
                      <Sparkles className="size-[18px]" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-bold text-fg-primary">Contoh prompt AI</span>
                        {!hasKey && (
                          <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                            Nonaktif
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-fg-muted">
                        &ldquo;{SUGGESTIONS[0]}&rdquo;
                      </span>
                    </span>
                  </button>
                </div>

                {hasKey && (
                  <div className="mt-3 flex w-full flex-wrap justify-center gap-1.5 md:mt-3.5">
                    {SUGGESTIONS.slice(1).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => sendMessage(s)}
                        disabled={streaming}
                        className="glass-chip inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 text-left text-[12px] leading-snug text-fg-secondary outline-none transition-colors duration-150 hover:border-bold hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-60 motion-reduce:transition-none"
                      >
                        <MessageCircle className="size-3.5 shrink-0 text-fg-muted" aria-hidden />
                        <span>{s}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mx-auto flex w-full max-w-[768px] flex-col gap-6 pb-4">
                {messages.map((m, idx) => {
                  if (m.role === "user") {
                    return (
                      <div key={m.id} className="flex justify-end">
                        <div className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md border-[1.5px] border-bold bg-accent px-3.5 py-2.5 text-[15px] font-medium leading-relaxed text-accent-on shadow-pop-sm">
                          {m.content}
                        </div>
                      </div>
                    );
                  }
                  const isLast = idx === messages.length - 1;
                  const hasPrevUser = messages.slice(0, idx).some((x) => x.role === "user");
                  return (
                    <AssistantMessage
                      key={m.id}
                      msg={m}
                      isLast={isLast}
                      hasPrevUser={hasPrevUser}
                      busy={streaming}
                      copied={copiedId === m.id}
                      onCopy={() => copyMessage(m)}
                      onRetry={() => retryAssistant(m)}
                      onRegenerate={() => regenerateMessage(m)}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {!atBottom && messages.length > 0 && (
            <button
              type="button"
              onClick={() => scrollToBottom(true)}
              className="glass-strong absolute bottom-3 left-1/2 z-10 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-fg-primary outline-none transition-colors duration-120 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
            >
              <ArrowDown className="size-4" aria-hidden />
              Pesan terbaru
            </button>
          )}
        </div>

        {/* Composer */}
        <div className="glass-bar shrink-0 border-t border-hairline px-3 pb-2.5 pt-2.5 md:px-6">
          <div className="mx-auto w-full max-w-[768px] space-y-2">
            {!hasKey && (
              <NoticeBar
                tone="notice"
                detail={
                  <>
                    Untuk pengelola: atur variabel <code className="font-mono">GOOGLE_GENERATIVE_AI_API_KEY</code> pada
                    environment server lalu muat ulang layanan.
                  </>
                }
              >
                Mode AI belum aktif. Pustaka, catatan, dan Kuis tetap bisa dipakai.
              </NoticeBar>
            )}
            <div
              className={cn(
                "glass-panel flex items-end gap-2 rounded-3xl p-2 transition-[border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
                hasKey && "focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25",
              )}
            >
              <Label htmlFor="chat-composer" className="sr-only">
                Tulis pesan
              </Label>
              <textarea
                id="chat-composer"
                ref={taRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onComposerKeyDown}
                disabled={!hasKey}
                enterKeyHint="enter"
                placeholder={hasKey ? "Tanya apa saja, minta rangkuman, atau minta dicatat…" : "Asisten belum tersedia saat ini"}
                className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2 text-base leading-relaxed text-fg-primary outline-none placeholder:text-fg-placeholder disabled:cursor-not-allowed disabled:opacity-70 md:text-[15px]"
              />
              {streaming ? (
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  onClick={stopStream}
                  aria-label="Hentikan jawaban"
                  title="Hentikan jawaban"
                >
                  <Square className="size-4 fill-current" aria-hidden />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="icon"
                  onClick={() => sendMessage()}
                  disabled={!hasKey || !input.trim()}
                  aria-label={hasKey ? "Kirim pesan" : "Kirim pesan (asisten belum aktif)"}
                  title={hasKey ? "Kirim pesan" : "Asisten belum aktif"}
                >
                  <ArrowUp aria-hidden />
                </Button>
              )}
            </div>
            <p className="px-1 text-center text-[12px] leading-relaxed text-fg-subtle sm:text-left">
              Jawaban AI bisa keliru. Selalu periksa rujukan pada Pustaka atau catatan asli.
            </p>
          </div>
        </div>

        <div className="sr-only" role="status" aria-live="polite">
          {announcement}
        </div>
      </section>

      {/* Mobile / tablet thread history sheet */}
      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Riwayat percakapan"
        description="Pilih percakapan untuk melanjutkan atau mulai yang baru."
      >
        <div className="space-y-3 pb-2">
          <Button type="button" className="w-full" onClick={newChat}>
            <Plus aria-hidden />
            Percakapan baru
          </Button>
          {threads.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border-control px-4 py-6 text-center text-sm text-fg-muted">
              Belum ada riwayat. Percakapan pertamamu akan muncul di sini.
            </p>
          ) : (
            <ul className="max-h-[52dvh] space-y-1 overflow-y-auto">{threads.map((t) => renderThreadRow(t, "sheet"))}</ul>
          )}
        </div>
      </Sheet>

      {/* Rename dialog */}
      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open && !renaming) setRenameTarget(null);
        }}
      >
        <DialogContent title="Ubah judul percakapan">
          <form onSubmit={submitRename} className="mt-1 space-y-3">
            <div>
              <Label htmlFor="thread-title" className="sr-only">
                Judul percakapan
              </Label>
              <Input
                id="thread-title"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                maxLength={80}
                autoComplete="off"
                autoFocus
                placeholder="Judul singkat"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setRenameTarget(null)} disabled={renaming}>
                Batal
              </Button>
              <Button type="submit" disabled={renaming || !renameValue.trim()}>
                {renaming ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                Simpan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus percakapan?"
        description={`Percakapan “${deleteTarget?.title ?? ""}” beserta seluruh pesannya akan dihapus permanen. Catatan yang sempat dibuat lewat asisten tidak ikut terhapus.`}
        confirmLabel="Hapus"
        danger
        onConfirm={confirmDeleteThread}
      />
    </div>
  );
}

function TypingDots() {
  return (
    <>
      <span className="inline-flex items-center gap-1 motion-reduce:hidden" aria-hidden>
        <span className="size-1.5 animate-bounce rounded-full bg-fg-subtle [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-fg-subtle [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-fg-subtle" />
      </span>
      <span className="hidden motion-reduce:inline" aria-hidden>
        …
      </span>
    </>
  );
}

function AssistantMessage({
  msg,
  isLast,
  hasPrevUser,
  busy,
  copied,
  onCopy,
  onRetry,
  onRegenerate,
}: {
  msg: ChatUiMessage;
  isLast: boolean;
  hasPrevUser: boolean;
  busy: boolean;
  copied: boolean;
  onCopy: () => void;
  onRetry: () => void;
  onRegenerate: () => void;
}) {
  const trimmed = trimUnclosedMath(msg.content);
  const rendered = renderCitationRefs(trimmed, msg.sources);
  const ordered = orderSourcesByText(msg.content, msg.sources);
  const hasContent = trimmed.trim().length > 0;

  return (
    <div className="flex gap-2.5 sm:gap-3">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[10px] border-[1.5px] border-bold bg-accent text-accent-on shadow-pop-sm">
        <CompassMark className="size-4" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="sr-only">{APP_NAME}</p>

        {hasContent && (
          <div className={msg.streaming ? "chat-caret" : undefined}>
            <Markdown content={rendered} />
          </div>
        )}

        {msg.streaming && (
          <p className="mt-2 flex items-center gap-2 text-[13px] text-fg-muted" role="status">
            <TypingDots />
            {msg.status || (hasContent ? "Menulis…" : "Menyusun jawaban...")}
          </p>
        )}

        {!msg.streaming && msg.stopped && hasContent && (
          <p className="mt-1.5 text-[12px] font-medium text-fg-muted">Dihentikan sebelum selesai.</p>
        )}

        {!hasContent && !msg.streaming && msg.stopped && !msg.error && (
          <p className="text-sm italic text-fg-muted">Jawaban dihentikan sebelum ada teks.</p>
        )}

        {msg.error && (
          <div
            role="alert"
            className="mt-2.5 flex flex-col gap-2 rounded-xl border border-danger-border bg-danger-bg px-3 py-2.5 text-[13px] text-danger-fg sm:flex-row sm:items-center"
          >
            <p className="flex min-w-0 flex-1 items-start gap-2">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{msg.error}</span>
            </p>
            {isLast && !msg.streaming && hasPrevUser && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onRetry}
                disabled={busy}
                className="self-start sm:self-auto"
              >
                <RotateCcw aria-hidden />
                Coba lagi
              </Button>
            )}
          </div>
        )}

        {ordered.length > 0 && hasContent && (
          <div className="mt-3">
            <p className="eyebrow mb-1.5">Sumber</p>
            <ol className="flex flex-wrap gap-1.5">
              {ordered.map(({ source, n }) => {
                const external = source.t === "w" && typeof source.href === "string" && /^https?:\/\//i.test(source.href);
                const chipClass =
                  "glass-chip inline-flex max-w-full items-center gap-1.5 rounded-full border border-hairline px-2.5 py-1 text-[12px] font-medium text-fg-primary transition-colors duration-120 hover:border-bold hover:bg-surface-raised motion-reduce:transition-none";
                const inner = (
                  <>
                    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-accent-soft text-[10px] font-bold leading-none text-accent-link">
                      {n}
                    </span>
                    <span className="max-w-[200px] truncate">{source.title}</span>
                    {external && <ExternalLink className="size-3 shrink-0 text-fg-muted" aria-hidden />}
                  </>
                );
                return (
                  <li key={`${source.t}:${source.id}:${n}`} className="min-w-0 max-w-full">
                    {external && source.href ? (
                      <a href={source.href} target="_blank" rel="noopener noreferrer" className={chipClass}>
                        {inner}
                      </a>
                    ) : source.href ? (
                      <Link href={source.href} className={chipClass}>
                        {inner}
                      </Link>
                    ) : (
                      <span className={chipClass}>{inner}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {!msg.streaming && hasContent && !msg.error && (
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={onCopy}
              aria-label={copied ? "Jawaban tersalin" : "Salin jawaban"}
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
            >
              {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
              {copied ? "Tersalin" : "Salin"}
            </button>
            {isLast && msg.persisted && (
              <button
                type="button"
                onClick={onRegenerate}
                disabled={busy}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-50 motion-reduce:transition-none"
              >
                <RotateCcw className="size-3.5" aria-hidden />
                Ulangi jawaban
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
