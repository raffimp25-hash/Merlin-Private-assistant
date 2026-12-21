"use client";

import * as React from "react";
import { Check, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getOfflineMaterial, putOfflineMaterial, removeOfflineMaterial } from "@/lib/offline";
import { Button } from "@/components/ui/button";

export interface OfflineMaterialInput {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  source_url?: string | null;
}

/** Saves / removes a library material in IndexedDB for offline reading. */
export function OfflineToggle({ material }: { material: OfflineMaterialInput }) {
  const [saved, setSaved] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    getOfflineMaterial(material.slug).then((m) => {
      if (!alive) return;
      setSaved(Boolean(m));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [material.slug]);

  async function toggle() {
    if (!ready || busy) return;
    setBusy(true);
    try {
      if (saved) {
        await removeOfflineMaterial(material.slug);
        setSaved(false);
        toast.success("Materi dihapus dari penyimpanan offline.");
      } else {
        await putOfflineMaterial({ ...material, savedAt: new Date().toISOString() });
        setSaved(true);
        toast.success("Materi disimpan untuk dibaca offline.");
      }
    } catch {
      toast.error("Gagal memperbarui penyimpanan offline di perangkat ini.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant={saved ? "secondary" : "outline"}
        onClick={() => void toggle()}
        disabled={!ready || busy}
        aria-pressed={saved}
      >
        {busy ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : saved ? (
          <Check aria-hidden />
        ) : (
          <Check className="opacity-0" aria-hidden />
        )}
        {saved ? "Tersimpan offline" : "Simpan offline"}
      </Button>
      {saved && (
        <Button type="button" variant="ghost" size="sm" onClick={() => void toggle()} disabled={busy}>
          <Trash2 aria-hidden />
          Hapus dari offline
        </Button>
      )}
    </div>
  );
}
