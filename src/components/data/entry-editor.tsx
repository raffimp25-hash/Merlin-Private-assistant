"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Check,
  CloudOff,
  Eye,
  Link2,
  Loader2,
  PenLine,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn, uuid } from "@/lib/utils";
import type { Entry, EntryKind } from "@/lib/db-types";
import { parseTagInput, UUID_RE } from "@/lib/entry-input";
import { LATEX_SNIPPETS, insertSnippet } from "@/lib/snippets";
import { lsGet, lsRemove, lsSet } from "@/lib/offline";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Markdown } from "@/components/markdown";

const DRAFT_NEW_KEY = "merlin:draft:new";
const draftEditKey = (id: string) => `merlin:draft:edit:${id}`;
const LEGACY_DRAFT_NEW_KEY = "pandu:draft:new";
const legacyDraftEditKey = (id: string) => `pandu:draft:edit:${id}`;

/** Reads the current draft key, migrating an unsaved legacy `pandu:draft:*` draft once. */
function readDraft(key: string, legacyKey: string): Draft | null {
  const current = lsGet<Draft | null>(key, null);
  if (current) return current;
  const legacy = lsGet<Draft | null>(legacyKey, null);
  if (legacy) {
    lsSet(key, legacy);
    lsRemove(legacyKey);
    return legacy;
  }
  return null;
}

type SaveStatus = "idle" | "saved" | "dirty" | "saving" | "error" | "auth" | "conflict";

interface Draft {
  id?: string;
  kind: EntryKind;
  title: string;
  content: string;
  url: string;
  tags: string;
  savedAt: string;
}

interface Doc {
  kind: EntryKind;
  title: string;
  content: string;
  url: string;
  tags: string;
}

export interface EntryEditorProps {
  mode: "create" | "edit";
  group: "notes" | "bookmarks";
  entryId?: string;
}

function isEntryKind(v: unknown): v is EntryKind {
  return v === "note" || v === "journal" || v === "bookmark";
}

export function EntryEditor({ mode, group, entryId }: EntryEditorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const idRef = React.useRef<string>(entryId ?? uuid());
  const versionRef = React.useRef<number | null>(null);
  const latestRef = React.useRef<Doc>({ kind: group === "bookmarks" ? "bookmark" : "note", title: "", content: "", url: "", tags: "" });
  const changeSeqRef = React.useRef(0);
  const dirtyRef = React.useRef(false);
  const savingRef = React.useRef(false);
  const againRef = React.useRef(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = React.useRef(true);
  const deletedRef = React.useRef(false);
  const archivedRef = React.useRef(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const [doc, setDoc] = React.useState<Doc>(latestRef.current);
  const [version, setVersion] = React.useState<number | null>(null);
  const [status, setStatus] = React.useState<SaveStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = React.useState<string | null>(null);
  const [loaded, setLoaded] = React.useState(mode === "create");
  const [notFound, setNotFound] = React.useState(false);
  const [conflict, setConflict] = React.useState<Entry | null>(null);
  const [pendingDraft, setPendingDraft] = React.useState<Draft | null>(null);
  const [mobileView, setMobileView] = React.useState<"write" | "preview">("write");
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [previewBusy, setPreviewBusy] = React.useState(false);
  const [previewError, setPreviewError] = React.useState<string | null>(null);
  const [previewDesc, setPreviewDesc] = React.useState<string | null>(null);

  const forceKind: EntryKind | null = group === "bookmarks" ? "bookmark" : null;

  // Load: create mode restores the new-draft; edit mode fetches the entry.
  React.useEffect(() => {
    mountedRef.current = true;
    if (mode === "create") {
      const draft = readDraft(DRAFT_NEW_KEY, LEGACY_DRAFT_NEW_KEY);
      const initialKind: EntryKind =
        group === "bookmarks" ? "bookmark" : searchParams.get("kind") === "journal" ? "journal" : "note";
      if (draft && typeof draft === "object" && draft.id && UUID_RE.test(draft.id) && typeof draft.content === "string") {
        idRef.current = draft.id;
        const kind = group === "bookmarks" ? "bookmark" : isEntryKind(draft.kind) && draft.kind !== "bookmark" ? draft.kind : initialKind;
        const restored: Doc = {
          kind,
          title: draft.title ?? "",
          content: draft.content,
          url: group === "bookmarks" ? draft.url ?? "" : "",
          tags: draft.tags ?? "",
        };
        latestRef.current = restored;
        // Restoring the local draft is only possible after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDoc(restored);
        changeSeqRef.current++;
        dirtyRef.current = true;
        setStatus("dirty");
        toast.info("Draf yang belum terkirim dipulihkan.");
        const t = setTimeout(() => queueSave(800), 400);
        return () => clearTimeout(t);
      }
      const fresh: Doc = { kind: initialKind, title: "", content: "", url: "", tags: "" };
      latestRef.current = fresh;
      setDoc(fresh);
      setLoaded(true);
      return;
    }
    // edit mode
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from("entries").select("*").eq("id", entryId).maybeSingle();
        if (cancelled) return;
        if (error || !data) {
          setNotFound(true);
          setLoaded(true);
          return;
        }
        const e = data as Entry;
        versionRef.current = e.version;
        archivedRef.current = e.archived;
        setVersion(e.version);
        setLastSavedAt(e.updated_at);
        const base: Doc = {
          kind: e.kind,
          title: e.title ?? "",
          content: e.content ?? "",
          url: e.url ?? "",
          tags: (e.tags ?? []).join(", "),
        };
        latestRef.current = base;
        setDoc(base);
        setStatus("saved");
        setLoaded(true);

        const draft = readDraft(draftEditKey(e.id), legacyDraftEditKey(e.id));
        if (draft && typeof draft === "object" && typeof draft.content === "string") {
          const differs =
            draft.title !== base.title || draft.content !== base.content || draft.url !== base.url || draft.tags !== base.tags || draft.kind !== base.kind;
          if (differs) setPendingDraft(draft);
        }
      } catch {
        if (!cancelled) {
          setNotFound(true);
          setLoaded(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup timers on unmount.
  React.useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, []);

  const persistDraft = React.useCallback(() => {
    if (deletedRef.current) return;
    const cur = latestRef.current;
    const draft: Draft = {
      id: idRef.current,
      kind: cur.kind,
      title: cur.title,
      content: cur.content,
      url: cur.url,
      tags: cur.tags,
      savedAt: new Date().toISOString(),
    };
    if (mode === "create" && versionRef.current === null) lsSet(DRAFT_NEW_KEY, draft);
    else lsSet(draftEditKey(idRef.current), draft);
  }, [mode]);

  // Warn before leaving with unsaved work.
  React.useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (dirtyRef.current || savingRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  // Retry when connectivity returns.
  React.useEffect(() => {
    function onOnline() {
      if (dirtyRef.current && !deletedRef.current) queueSave(200);
    }
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function snapshot(cur: Doc) {
    return {
      kind: cur.kind,
      title: cur.title,
      content: cur.content,
      url: group === "bookmarks" ? cur.url.trim() || null : null,
      tags: parseTagInput(cur.tags),
    };
  }

  function applyServerEntry(entry: Entry) {
    versionRef.current = entry.version;
    archivedRef.current = entry.archived;
    setVersion(entry.version);
    setLastSavedAt(entry.updated_at);
  }

  async function saveNow() {
    if (deletedRef.current) return;
    if (savingRef.current) {
      againRef.current = true;
      return;
    }
    if (!loaded) return;
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (retryRef.current) {
      clearTimeout(retryRef.current);
      retryRef.current = null;
    }
    const cur = latestRef.current;
    const snap = snapshot(cur);
    // Nothing meaningful to send on a brand-new blank entry.
    if (versionRef.current === null && !snap.title.trim() && !snap.content.trim() && !snap.url && snap.tags.length === 0) {
      dirtyRef.current = false;
      setStatus("idle");
      return;
    }
    const seq = changeSeqRef.current;
    savingRef.current = true;
    setStatus("saving");
    let keepDirty = false;
    try {
      if (versionRef.current === null) {
        const res = await fetch("/api/entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: idRef.current, ...snap, idempotency_key: idRef.current }),
        });
        if (res.status === 401) {
          if (mountedRef.current) setStatus("auth");
          keepDirty = true;
          return;
        }
        if (!res.ok) throw new Error(`HTTP_${res.status}`);
        const data = (await res.json()) as { entry: Entry };
        applyServerEntry(data.entry);
        lsRemove(DRAFT_NEW_KEY);
        lsRemove(LEGACY_DRAFT_NEW_KEY);
        if (mode === "create") {
          // Turn the "new" route into the canonical edit route without remounting.
          window.history.replaceState(null, "", `/data/${group}/${data.entry.id}`);
        }
      } else {
        const res = await fetch(`/api/entries/${idRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expected_version: versionRef.current, ...snap }),
        });
        if (res.status === 401) {
          if (mountedRef.current) setStatus("auth");
          keepDirty = true;
          return;
        }
        if (res.status === 409) {
          const data = (await res.json()) as { current?: Entry };
          if (mountedRef.current) {
            setConflict(data.current ?? null);
            setStatus("conflict");
          }
          keepDirty = true;
          return;
        }
        if (res.status === 404) {
          if (mountedRef.current) {
            setStatus("error");
            toast.error("Data ini sudah dihapus di tempat lain.");
          }
          keepDirty = true;
          deletedRef.current = true;
          return;
        }
        if (!res.ok) throw new Error(`HTTP_${res.status}`);
        const data = (await res.json()) as { entry: Entry };
        applyServerEntry(data.entry);
        lsRemove(draftEditKey(idRef.current));
      }
      if (changeSeqRef.current === seq) {
        dirtyRef.current = false;
        if (mountedRef.current) {
          setStatus("saved");
          setLastSavedAt(new Date().toISOString());
        }
      } else {
        // More edits arrived while the request was in flight.
        dirtyRef.current = true;
        keepDirty = true;
        againRef.current = true;
        persistDraft();
      }
    } catch {
      keepDirty = true;
      if (mountedRef.current) setStatus("error");
      persistDraft();
      if (!retryRef.current) {
        retryRef.current = setTimeout(() => {
          retryRef.current = null;
          if (dirtyRef.current && mountedRef.current) saveNow();
        }, 5000);
      }
    } finally {
      savingRef.current = false;
      if (keepDirty) dirtyRef.current = true;
      if (againRef.current && !deletedRef.current) {
        againRef.current = false;
        // Let the current render commit before the next request.
        setTimeout(() => {
          if (dirtyRef.current && mountedRef.current) saveNow();
        }, 50);
      }
    }
  }

  function queueSave(delay = 1200) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      if (dirtyRef.current && mountedRef.current) saveNow();
    }, delay);
  }

  function markChanged(patch: Partial<Doc>) {
    const next = { ...latestRef.current, ...patch };
    if (forceKind && next.kind !== forceKind) next.kind = forceKind;
    latestRef.current = next;
    changeSeqRef.current++;
    dirtyRef.current = true;
    setDoc(next);
    setStatus((s) => (s === "auth" ? s : s === "conflict" ? s : "dirty"));
    persistDraft();
    if (status !== "auth" && status !== "conflict") queueSave();
  }

  function forceSave() {
    if (status === "auth") {
      router.push(`/login?next=${encodeURIComponent(`/data/${group}/${idRef.current}`)}`);
      return;
    }
    if (status === "conflict") return;
    if (dirtyRef.current || versionRef.current === null) saveNow();
  }

  function restorePendingDraft() {
    if (!pendingDraft) return;
    const next: Doc = {
      kind: forceKind ?? (isEntryKind(pendingDraft.kind) ? pendingDraft.kind : latestRef.current.kind),
      title: pendingDraft.title ?? "",
      content: pendingDraft.content ?? "",
      url: pendingDraft.url ?? "",
      tags: pendingDraft.tags ?? "",
    };
    latestRef.current = next;
    setDoc(next);
    setPendingDraft(null);
    changeSeqRef.current++;
    dirtyRef.current = true;
    setStatus("dirty");
    queueSave(300);
  }

  function discardPendingDraft() {
    lsRemove(draftEditKey(idRef.current));
    setPendingDraft(null);
  }

  function resolveConflictUseServer() {
    if (!conflict) return;
    const base: Doc = {
      kind: conflict.kind,
      title: conflict.title ?? "",
      content: conflict.content ?? "",
      url: conflict.url ?? "",
      tags: (conflict.tags ?? []).join(", "),
    };
    latestRef.current = base;
    setDoc(base);
    applyServerEntry(conflict);
    lsRemove(draftEditKey(idRef.current));
    dirtyRef.current = false;
    setConflict(null);
    setStatus("saved");
  }

  async function resolveConflictOverwrite() {
    if (!conflict) return;
    const serverVersion = conflict.version;
    setConflict(null);
    versionRef.current = serverVersion;
    changeSeqRef.current++;
    dirtyRef.current = true;
    await saveNow();
  }

  async function toggleArchive() {
    const target = !archivedRef.current;
    try {
      const res = await fetch(`/api/entries/${idRef.current}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expected_version: versionRef.current, archived: target }),
      });
      if (res.status === 409) {
        const data = (await res.json()) as { current?: Entry };
        if (data.current) {
          versionRef.current = data.current.version;
          setVersion(data.current.version);
        }
        toast.error("Data berubah di tab lain. Coba lagi.");
        return;
      }
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as { entry: Entry };
      applyServerEntry(data.entry);
      toast.success(target ? "Dipindahkan ke arsip." : "Dipulihkan dari arsip.");
    } catch {
      toast.error("Gagal memperbarui. Coba lagi.");
    }
  }

  async function confirmDelete() {
    deletedRef.current = true;
    try {
      const res = await fetch(`/api/entries/${idRef.current}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) throw new Error("fail");
      lsRemove(draftEditKey(idRef.current));
      lsRemove(DRAFT_NEW_KEY);
      toast.success(group === "bookmarks" ? "Bookmark dihapus." : "Catatan dihapus.");
      router.push("/data");
      router.refresh();
    } catch {
      deletedRef.current = false;
      toast.error("Gagal menghapus. Coba lagi.");
    }
  }

  async function fetchPreview() {
    const raw = latestRef.current.url.trim();
    if (!raw) {
      setPreviewError("Isi URL terlebih dahulu.");
      return;
    }
    setPreviewBusy(true);
    setPreviewError(null);
    try {
      const res = await fetch("/api/link-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: raw }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        title?: string | null;
        description?: string | null;
        siteName?: string | null;
      };
      if (!res.ok || !data.ok) {
        setPreviewError(data.message ?? "Tidak dapat mengambil pratinjau tautan.");
        return;
      }
      const patch: Partial<Doc> = {};
      if (!latestRef.current.title.trim() && data.title) patch.title = data.title;
      if (!latestRef.current.content.trim() && data.description) patch.content = `> ${data.description}\n\n`;
      if (Object.keys(patch).length > 0) markChanged(patch);
      setPreviewDesc(data.description ?? (data.siteName ? `Situs: ${data.siteName}` : null));
      toast.success(data.title ? "Pratinjau tautan diambil." : "Halaman tidak menyediakan judul.");
    } catch {
      setPreviewError("Tidak dapat terhubung ke server.");
    } finally {
      setPreviewBusy(false);
    }
  }

  function applySnippet(snippet: string) {
    const ta = textareaRef.current;
    const start = ta ? ta.selectionStart : latestRef.current.content.length;
    const end = ta ? ta.selectionEnd : start;
    const res = insertSnippet(latestRef.current.content, snippet, start, end);
    setMobileView("write");
    markChanged({ content: res.text });
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(res.cursor, res.cursor);
      }
    });
  }

  if (notFound) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-xl font-semibold tracking-[-0.01em]">Data tidak ditemukan</h1>
        <p className="mt-2 max-w-sm text-sm text-fg-muted">
          Mungkin sudah dihapus, diarsipkan permanen, atau tautannya salah.
        </p>
        <Button asChild className="mt-5">
          <Link href="/data">Kembali ke Data</Link>
        </Button>
      </div>
    );
  }

  const isBookmark = group === "bookmarks";
  const heading = isBookmark
    ? version === null && mode === "create" && !lastSavedAt
      ? "Bookmark baru"
      : "Bookmark"
    : version === null && mode === "create" && !lastSavedAt
      ? "Catatan baru"
      : doc.kind === "journal"
        ? "Jurnal"
        : "Catatan";

  const statusText =
    status === "saving" || status === "dirty"
      ? "Menyimpan…"
      : status === "error"
        ? "Gagal menyimpan — mencoba lagi otomatis…"
        : status === "auth"
          ? "Sesi berakhir — perubahan tersimpan sebagai draf"
          : status === "conflict"
            ? "Versi berbeda dengan yang tersimpan"
            : status === "saved" || lastSavedAt
              ? "Tersimpan"
              : "";

  const tags = parseTagInput(doc.tags);

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-canvas">
      <header className="sticky top-0 z-20 border-b border-hairline bg-canvas pt-safe">
        <div className="flex h-14 items-center gap-2 px-2 md:px-4">
          <Link
            href="/data"
            aria-label="Kembali ke Data"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-fg-primary hover:bg-surface-raised"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold tracking-[-0.01em]">{heading}</p>
            <p
              aria-live="polite"
              className={cn(
                "flex items-center gap-1 truncate text-[12px]",
                status === "error" || status === "auth" || status === "conflict" ? "text-danger-fg" : "text-fg-muted",
              )}
            >
              {status === "saving" && <Loader2 className="size-3 animate-spin" aria-hidden />}
              {status === "error" && <CloudOff className="size-3" aria-hidden />}
              {status === "saved" && <Check className="size-3" aria-hidden />}
              {statusText}
            </p>
          </div>
          {status === "auth" ? (
            <Button size="sm" onClick={forceSave}>
              Masuk lagi
            </Button>
          ) : (
            <Button
              size="sm"
              variant={status === "dirty" || status === "error" ? "primary" : "secondary"}
              onClick={forceSave}
              disabled={status === "saving" || status === "conflict" || (!dirtyRef.current && version !== null)}
            >
              {status === "saving" ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Simpan
            </Button>
          )}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-4 md:px-6 lg:px-8">
        {status === "auth" && (
          <div role="alert" className="flex flex-col gap-2 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-sm text-danger-fg sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              Sesi kamu berakhir, jadi perubahan terakhir belum terkirim ke server. Draf tetap
              tersimpan di perangkat ini. Masuk lagi lalu klik Simpan.
            </p>
          </div>
        )}

        {status === "conflict" && conflict && (
          <div role="alert" className="rounded-xl border border-notice-fg/25 bg-notice-bg px-3.5 py-3 text-sm text-notice-fg">
            <p className="flex items-start gap-2 font-medium">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              Data ini sudah diubah di tab atau perangkat lain (versi {conflict.version}). Perubahanmu
              belum ditimpa.
            </p>
            <p className="mt-1 pl-6">Pilih mau memakai versi server atau menimpa dengan versi di layar ini.</p>
            <div className="mt-3 flex flex-wrap gap-2 pl-6">
              <Button size="sm" variant="outline" onClick={resolveConflictUseServer}>
                Muat versi terbaru
              </Button>
              <Button size="sm" variant="danger" onClick={resolveConflictOverwrite}>
                Timpa dengan versi saya
              </Button>
            </div>
          </div>
        )}

        {pendingDraft && (
          <div role="status" className="flex flex-col gap-2 rounded-xl border border-hairline bg-surface-raised px-3.5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p>Ada perubahan yang belum terkirim dari perangkat ini (draf lokal).</p>
            <div className="flex shrink-0 gap-2">
              <Button size="sm" variant="outline" onClick={discardPendingDraft}>
                Buang draf
              </Button>
              <Button size="sm" onClick={restorePendingDraft}>
                Pulihkan draf
              </Button>
            </div>
          </div>
        )}

        {!loaded && (
          <div aria-busy="true" className="flex flex-col gap-4">
            <span className="sr-only" role="status">
              Memuat catatan…
            </span>
            <Card className="space-y-4 p-4 sm:p-5">
              <div className="merlin-skeleton h-5 w-28" />
              <div className="merlin-skeleton h-10 w-2/3" />
              <div className="merlin-skeleton h-4 w-1/3" />
              <div className="merlin-skeleton h-4 w-1/2" />
            </Card>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="merlin-skeleton min-h-[46dvh] rounded-xl lg:min-h-[58dvh]" />
              <div className="merlin-skeleton hidden min-h-[46dvh] rounded-xl lg:block lg:min-h-[58dvh]" />
            </div>
          </div>
        )}

        {loaded && (
          <>
            <Card className="p-4 sm:p-5">
              <div className="flex flex-col gap-4">
                {!isBookmark && (
                  <div
                    role="radiogroup"
                    aria-label="Jenis catatan"
                    className="flex w-full max-w-xs gap-1 rounded-lg border border-hairline bg-surface-raised p-1"
                  >
                    {(["note", "journal"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={doc.kind === k}
                        onClick={() => markChanged({ kind: k })}
                        className={cn(
                          "h-9 flex-1 rounded-md border text-sm transition-[background-color,border-color,color,box-shadow]",
                          doc.kind === k
                            ? "border-hairline bg-surface font-semibold text-fg-primary shadow-card-sm"
                            : "border-transparent font-medium text-fg-muted hover:text-fg-primary",
                        )}
                      >
                        {k === "note" ? "Catatan" : "Jurnal"}
                      </button>
                    ))}
                  </div>
                )}

                <div>
                  <Label htmlFor="entry-title" className="sr-only">
                    Judul
                  </Label>
                  <Input
                    id="entry-title"
                    value={doc.title}
                    onChange={(e) => markChanged({ title: e.target.value })}
                    placeholder={isBookmark ? "Judul bookmark" : doc.kind === "journal" ? "Judul jurnal (mis. Refleksi hari ini)" : "Judul catatan"}
                    maxLength={200}
                    autoComplete="off"
                    className="h-12 border-transparent bg-transparent px-0 text-[19px] font-semibold tracking-[-0.015em] placeholder:font-normal focus-visible:border-transparent focus-visible:ring-0 lg:text-[19px]"
                  />
                </div>

                {isBookmark && (
                  <div>
                    <Label htmlFor="entry-url">URL</Label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="relative flex-1">
                        <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
                        <Input
                          id="entry-url"
                          type="url"
                          inputMode="url"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={doc.url}
                          onChange={(e) => {
                            setPreviewError(null);
                            markChanged({ url: e.target.value });
                          }}
                          placeholder="https://contoh.id/artikel"
                          className="pl-9"
                        />
                      </div>
                      <Button type="button" variant="outline" onClick={fetchPreview} disabled={previewBusy}>
                        {previewBusy ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
                        {previewBusy ? "Mengambil…" : "Ambil judul"}
                      </Button>
                    </div>
                    {previewError && (
                      <p role="alert" className="mt-1.5 text-[13px] text-danger-fg">
                        {previewError}
                      </p>
                    )}
                    {previewDesc && !previewError && (
                      <p className="mt-1.5 line-clamp-2 text-[13px] text-fg-muted">{previewDesc}</p>
                    )}
                  </div>
                )}

                <div>
                  <Label htmlFor="entry-tags">Tag</Label>
                  <Input
                    id="entry-tags"
                    value={doc.tags}
                    onChange={(e) => markChanged({ tags: e.target.value })}
                    placeholder="pisahkan dengan koma, mis. osilasi, fisika dasar"
                    autoComplete="off"
                  />
                  {tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {tags.map((t) => (
                        <span key={t} className="rounded-md bg-surface-raised px-2 py-0.5 text-[12px] font-medium text-fg-muted">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Content: write / preview */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div
                  className="inline-flex gap-1 rounded-lg border border-hairline bg-surface-raised p-1 lg:hidden"
                  role="tablist"
                  aria-label="Mode editor"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileView === "write"}
                    onClick={() => setMobileView("write")}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm transition-[background-color,border-color,color,box-shadow]",
                      mobileView === "write"
                        ? "border-hairline bg-surface font-semibold text-fg-primary shadow-card-sm"
                        : "border-transparent font-medium text-fg-muted",
                    )}
                  >
                    <PenLine className="size-4" aria-hidden />
                    Tulis
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileView === "preview"}
                    onClick={() => setMobileView("preview")}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm transition-[background-color,border-color,color,box-shadow]",
                      mobileView === "preview"
                        ? "border-hairline bg-surface font-semibold text-fg-primary shadow-card-sm"
                        : "border-transparent font-medium text-fg-muted",
                    )}
                  >
                    <Eye className="size-4" aria-hidden />
                    Pratinjau
                  </button>
                </div>
                <p className="hidden text-[12px] text-fg-muted lg:block">
                  Mendukung Markdown dan rumus LaTeX blok: <code className="font-mono">$$…$$</code>
                </p>
              </div>

              <div className="grid flex-1 gap-4 lg:grid-cols-2">
                {/* Write pane */}
                <div className={cn("flex min-w-0 flex-col gap-2", mobileView === "preview" && "hidden lg:flex")}>
                  <div className="hide-scrollbar -mx-0.5 flex items-center gap-1 overflow-x-auto px-0.5 pb-0.5" role="toolbar" aria-label="Sisipkan rumus">
                    {LATEX_SNIPPETS.map((s) => (
                      <button
                        key={s.title}
                        type="button"
                        title={s.title}
                        aria-label={`Sisipkan ${s.title}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applySnippet(s.snippet)}
                        className="h-9 shrink-0 rounded-[8px] border border-hairline bg-surface px-2.5 font-mono text-[13px] text-fg-primary hover:border-control hover:bg-surface-raised"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <Label htmlFor="entry-content" className="sr-only">
                    Isi
                  </Label>
                  <textarea
                    id="entry-content"
                    ref={textareaRef}
                    value={doc.content}
                    onChange={(e) => markChanged({ content: e.target.value })}
                    placeholder={
                      isBookmark
                        ? "Kenapa tautan ini penting? Catat poin utamanya…"
                        : "Tulis di sini. Blok rumus pakai $$ … $$ di baris sendiri, kode pakai ```."
                    }
                    spellCheck
                    className="min-h-[46dvh] w-full flex-1 resize-y rounded-xl border border-control bg-surface px-3.5 py-3 text-base leading-relaxed text-fg-primary outline-none transition-colors placeholder:text-fg-muted focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 lg:min-h-[58dvh] lg:text-sm"
                  />
                  <p className="text-[12px] text-fg-muted">
                    {doc.content.length.toLocaleString("id-ID")} karakter · tersimpan otomatis
                  </p>
                </div>

                {/* Preview pane */}
                <div className={cn("min-w-0", mobileView === "preview" ? "block" : "hidden lg:block")}>
                  <div className="min-h-[46dvh] border border-hairline bg-surface shadow-card-sm rounded-xl px-4 py-3.5 lg:min-h-[58dvh] lg:max-h-[70dvh] lg:overflow-y-auto">
                    {doc.title.trim() && (
                      <h2 className="mb-2 text-[20px] font-semibold tracking-[-0.02em] text-fg-primary">{doc.title.trim()}</h2>
                    )}
                    {doc.content.trim() ? (
                      <Markdown content={doc.content} />
                    ) : (
                      <p className="text-sm text-fg-muted">Pratinjau akan muncul saat kamu mulai menulis.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {version !== null && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
                <Button type="button" variant="ghost" size="sm" onClick={toggleArchive}>
                  <Archive aria-hidden />
                  {archivedRef.current ? "Pulihkan dari arsip" : "Arsipkan"}
                </Button>
                <Button type="button" variant="danger-ghost" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 aria-hidden />
                  Hapus permanen
                </Button>
              </div>
            )}
            {version === null && mode === "edit" && (
              <p className="text-[12px] text-fg-muted">Klik Simpan sekali untuk menyelesaikan penyimpanan draf ini.</p>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Hapus permanen?"
        description="Catatan ini akan dihapus selamanya dan tidak bisa dikembalikan. Untuk sekadar menyembunyikan, gunakan Arsipkan."
        confirmLabel="Hapus"
        danger
        onConfirm={confirmDelete}
      />
    </div>
  );
}
