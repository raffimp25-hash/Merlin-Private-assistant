import type { ChatSource } from "./db-types";

/** A chat message as rendered on the client (persisted rows are mapped into this shape). */
export interface ChatUiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources: ChatSource[];
  createdAt: string;
  streaming?: boolean;
  status?: string | null;
  error?: string | null;
  stopped?: boolean;
  persisted?: boolean;
}

export interface ChatThreadRow {
  id: string;
  title: string;
  updated_at: string;
  /** True when at least one persisted message in this thread carries citation sources. */
  has_sources?: boolean;
}

/** Defensive normalizer for the `sources` jsonb column. */
export function normalizeChatSources(input: unknown): ChatSource[] {
  if (!Array.isArray(input)) return [];
  const out: ChatSource[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const t = r.t;
    if (t !== "e" && t !== "l" && t !== "w") continue;
    const id = typeof r.id === "string" ? r.id : r.id != null ? String(r.id) : "";
    if (!id) continue;
    const title = typeof r.title === "string" && r.title.trim() ? r.title : "Sumber";
    const src: ChatSource = { t, id, title };
    if (typeof r.href === "string" && r.href) src.href = r.href;
    if (typeof r.slug === "string" && r.slug) src.slug = r.slug;
    out.push(src);
  }
  return out;
}
