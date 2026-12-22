"use client";

import * as React from "react";
import Link from "next/link";
import { strToU8, zipSync } from "fflate";
import {
  AlertTriangle,
  Check,
  CloudDownload,
  HardDriveDownload,
  Info,
  KeyRound,
  Loader2,
  LogOut,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from "@/lib/app-config";
import { formatNumberId } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { performLogout } from "@/lib/logout";
import { listOfflineMaterials, purgeLocalPersonalData } from "@/lib/offline";
import { applyReading, getStoredReading, type ReadingPref } from "@/lib/theme";
import { cn, formatDateID } from "@/lib/utils";
import { GlassSegmented, ThemeSegmented } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";

const SECTIONS = [
  { id: "grp-tampilan", label: "Tampilan" },
  { id: "grp-akun", label: "Akun" },
  { id: "grp-data", label: "Data & privasi" },
] as const;

const READING_OPTIONS: { value: ReadingPref; label: string; description: string }[] = [
  { value: "serif", label: "Literata", description: "Huruf serif untuk bacaan panjang" },
  { value: "sans", label: "Inter", description: "Huruf sans-serif yang lebih ringkas" },
];

function safeFilenamePart(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "catatan";
}

function GroupLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-2 scroll-mt-24 px-1 text-[13px] font-semibold text-fg-secondary">
      {children}
    </h2>
  );
}

function SavedNote({ show }: { show: boolean }) {
  return (
    <span
      aria-live="polite"
      className={cn(
        "inline-flex min-w-[64px] items-center gap-1 text-[12px] font-medium text-ok-fg transition-opacity duration-150 motion-reduce:transition-none",
        show ? "opacity-100" : "opacity-0",
      )}
    >
      {show ? (
        <>
          <Check className="size-3.5" aria-hidden />
          Tersimpan
        </>
      ) : (
        <span className="sr-only">Belum ada perubahan</span>
      )}
    </span>
  );
}

function SettingsRow({
  title,
  description,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        className ?? "flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg-primary">{title}</p>
        {description && (
          <p className="mt-0.5 max-w-[52ch] text-[13px] leading-relaxed text-fg-muted">{description}</p>
        )}
      </div>
      {children && <div className="shrink-0 self-start sm:self-auto">{children}</div>}
    </div>
  );
}

export function SettingsClient({
  userEmail,
  hasKey,
}: {
  userEmail: string;
  hasKey: boolean;
}) {
  const [exporting, setExporting] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);
  const [offlineCount, setOfflineCount] = React.useState<number | null>(null);
  const [confirmLogout, setConfirmLogout] = React.useState(false);
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [clearing, setClearing] = React.useState(false);
  const [localDraftCount, setLocalDraftCount] = React.useState(0);
  const [reading, setReading] = React.useState<ReadingPref>("serif");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [savingPassword, setSavingPassword] = React.useState(false);
  const [exportProgress, setExportProgress] = React.useState<{ percent: number; label: string } | null>(null);
  const [savedFlash, setSavedFlash] = React.useState<"theme" | "glass" | "reading" | null>(null);
  const savedTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  function markSaved(key: "theme" | "glass" | "reading") {
    setSavedFlash(key);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSavedFlash(null), 1600);
  }

  React.useEffect(() => {
    return () => {
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
  }, []);

  React.useEffect(() => {
    let alive = true;
    listOfflineMaterials().then((list) => {
      if (alive) setOfflineCount(list.length);
    });
    try {
      let drafts = 0;
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && (k.startsWith("merlin:draft:") || k.startsWith("pandu:draft:"))) drafts += 1;
      }
      // Count local drafts once on mount (localStorage is browser-only).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocalDraftCount(drafts);
      setReading(getStoredReading());
    } catch {
      // ignore
    }
    return () => {
      alive = false;
    };
  }, []);

  function chooseReading(value: ReadingPref) {
    setReading(value);
    applyReading(value);
    markSaved("reading");
  }

  async function logout() {
    const supabase = createClient();
    await performLogout(() => supabase.auth.signOut());
  }

  async function exportData() {
    if (exporting) return;
    setExporting(true);
    setExportError(null);
    setExportProgress({ percent: 4, label: "Mengambil data dari akun…" });
    try {
      const supabase = createClient();
      const [entriesRes, threadsRes, messagesRes, quizRes] = await Promise.all([
        supabase.from("entries").select("*").order("created_at", { ascending: true }),
        supabase.from("chat_threads").select("*").order("updated_at", { ascending: false }),
        supabase.from("chat_messages").select("*").order("created_at", { ascending: true }),
        supabase.rpc("list_quiz_attempts"),
      ]);
      if (entriesRes.error) throw entriesRes.error;
      if (threadsRes.error) throw threadsRes.error;
      if (messagesRes.error) throw messagesRes.error;

      const entries = (entriesRes.data ?? []) as Record<string, unknown>[];
      const threads = (threadsRes.data ?? []) as Record<string, unknown>[];
      const messages = (messagesRes.data ?? []) as Record<string, unknown>[];
      setExportProgress({ percent: 18, label: "Memuat materi luring…" });
      const offline = await listOfflineMaterials();
      const now = new Date();
      const stamp = now.toISOString().slice(0, 10);

      const messagesByThread = new Map<string, Record<string, unknown>[]>();
      for (const m of messages) {
        const tid = String(m.thread_id ?? "");
        const list = messagesByThread.get(tid) ?? [];
        list.push(m);
        messagesByThread.set(tid, list);
      }

      const files: Record<string, Uint8Array> = {};

      files["README.txt"] = strToU8(
        [
          `${APP_NAME} — ekspor data pribadi`,
          `Tanggal ekspor: ${formatDateID(now)}`,
          "",
          "Isi arsip:",
          "- catatan.json        : seluruh catatan, jurnal, dan bookmark",
          "- catatan/*.md        : versi Markdown per catatan",
          "- percakapan.json     : daftar percakapan dengan asisten AI",
          "- kuis.json           : riwayat percobaan kuis (jika ada)",
          "- pustaka-offline.json: materi Pustaka yang disimpan offline di perangkat ini",
          "",
          "Berkas ini dibuat di perangkatmu dan tidak dikirim ke mana pun.",
        ].join("\n"),
      );

      files["catatan.json"] = strToU8(JSON.stringify(entries, null, 2));
      files["percakapan.json"] = strToU8(
        JSON.stringify(
          threads.map((t) => ({ ...t, messages: messagesByThread.get(String(t.id)) ?? [] })),
          null,
          2,
        ),
      );
      files["kuis.json"] = strToU8(JSON.stringify(quizRes.error ? [] : quizRes.data ?? [], null, 2));
      files["pustaka-offline.json"] = strToU8(JSON.stringify(offline, null, 2));
      setExportProgress({ percent: 28, label: `Menyiapkan 0 / ${entries.length} catatan` });

      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        if ((i + 1) % 5 === 0 || i + 1 === entries.length) {
          setExportProgress({
            percent: 28 + Math.round(((i + 1) / Math.max(1, entries.length)) * 52),
            label: `Menyiapkan ${i + 1} / ${entries.length} catatan`,
          });
          if ((i + 1) % 10 === 0) await new Promise<void>((resolve) => setTimeout(resolve, 0));
        }
        const id = String(e.id ?? "");
        const kind = String(e.kind ?? "note");
        const title = String(e.title ?? "catatan");
        const tags = Array.isArray(e.tags) ? (e.tags as unknown[]).map(String).join(", ") : "";
        const header = [
          `# ${title}`,
          "",
          `- Jenis: ${kind}`,
          `- Dibuat: ${String(e.created_at ?? "")}`,
          `- Diperbarui: ${String(e.updated_at ?? "")}`,
          e.url ? `- URL: ${String(e.url)}` : null,
          tags ? `- Tag: ${tags}` : null,
          "",
          "---",
          "",
        ]
          .filter((line) => line !== null)
          .join("\n");
        files[`catatan/${kind}-${safeFilenamePart(title)}-${id.slice(0, 8)}.md`] = strToU8(
          `${header}${String(e.content ?? "")}\n`,
        );
      }

      setExportProgress({ percent: 88, label: "Mengompres arsip ZIP…" });
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      const zipped = zipSync(files, { level: 6 });
      const blob = new Blob([zipped.slice()], { type: "application/zip" });
      setExportProgress({
        percent: 100,
        label: `Mengunduh ${Object.keys(files).length} berkas…`,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `merlin-ekspor-${stamp}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast.success("Arsip data berhasil dibuat dan diunduh.");
    } catch {
      setExportError("Gagal membuat arsip data. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setExporting(false);
      setExportProgress(null);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (savingPassword) return;
    setPasswordError(null);
    if (!currentPassword) {
      setPasswordError("Masukkan kata sandi saat ini.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("Kata sandi baru tidak boleh sama dengan yang lama.");
      return;
    }
    setSavingPassword(true);
    try {
      const supabase = createClient();
      // Re-authenticate first so a stolen session alone cannot change the password.
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: userEmail,
        password: currentPassword,
      });
      if (authErr) {
        setPasswordError("Kata sandi saat ini salah.");
        return;
      }
      const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updErr) {
        setPasswordError(
          updErr.message.toLowerCase().includes("same") || updErr.message.toLowerCase().includes("different")
            ? "Kata sandi baru tidak boleh sama dengan yang lama."
            : "Gagal menyimpan kata sandi baru. Coba lagi beberapa saat lagi.",
        );
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Kata sandi berhasil diganti.");
    } catch {
      setPasswordError("Tidak dapat terhubung ke server. Periksa koneksi internetmu.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function clearLocal() {
    setClearing(true);
    try {
      await purgeLocalPersonalData();
      setOfflineCount(0);
      setLocalDraftCount(0);
      toast.success("Data lokal di perangkat ini sudah dihapus.");
    } catch {
      toast.error("Gagal menghapus sebagian data lokal. Coba muat ulang halaman lalu ulangi.");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1">
      <nav aria-label="Bagian pengaturan" className="hidden w-48 shrink-0 lg:block">
        <div className="sticky top-20 px-4 pt-7 md:pl-8">
          <p className="mb-2 px-2 text-[12px] font-medium text-fg-subtle">Di halaman ini</p>
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex h-11 items-center rounded-lg px-2.5 text-[13.5px] font-medium text-fg-muted outline-none transition-colors duration-150 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="min-w-0 flex-1 px-4 pb-16 pt-5 md:px-8 md:pt-6">
        <div className="mx-auto w-full max-w-[740px]">
          <div className="mb-6">
            <h1 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.015em] md:text-[34px]">
              Pengaturan
            </h1>
            <p className="mt-1 text-sm text-fg-muted">Tampilan, akun, dan kendali atas datamu.</p>
          </div>

          <div className="space-y-7">
            {/* Tampilan */}
            <section aria-labelledby="grp-tampilan">
              <GroupLabel id="grp-tampilan">Tampilan</GroupLabel>
              <div className="divide-y divide-hairline border-y border-hairline">
                <SettingsRow
                  title="Tema antarmuka"
                  description="Pilih tema terang, gelap, atau ikuti pengaturan perangkat. Preferensi tersimpan di perangkat ini."
                >
                  <div className="flex items-center gap-3">
                    <ThemeSegmented onSaved={() => markSaved("theme")} />
                    <SavedNote show={savedFlash === "theme"} />
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Mode kaca"
                  description="Atur kepekatan lapisan kaca di composer, topbar, dan menu. Solid cocok untuk perangkat dengan GPU terbatas."
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <GlassSegmented onSaved={() => markSaved("glass")} />
                    <SavedNote show={savedFlash === "glass"} />
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Font bacaan panjang"
                  description="Huruf untuk materi Pustaka dan bacaan panjang. Literata lebih nyaman untuk teks panjang; Inter lebih ringkas."
                >
                  <div className="flex items-center gap-3">
                    <SegmentedControl
                      ariaLabel="Font bacaan panjang"
                      value={reading}
                      onChange={chooseReading}
                      options={READING_OPTIONS}
                      size="sm"
                      className="min-w-[200px]"
                    />
                    <SavedNote show={savedFlash === "reading"} />
                  </div>
                </SettingsRow>
              </div>
            </section>

            {/* Akun */}
            <section aria-labelledby="grp-akun">
              <GroupLabel id="grp-akun">Akun</GroupLabel>
              <div className="divide-y divide-hairline border-y border-hairline">
                <SettingsRow
                  title="Sesi aktif"
                  description={
                    <>
                      <span className="block truncate text-fg-secondary" title={userEmail}>
                        {userEmail || "—"}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-fg-muted">
                        Sesi privat · hanya akun ini yang dapat mengakses datamu.
                      </span>
                    </>
                  }
                >
                  <Button type="button" variant="outline" onClick={() => setConfirmLogout(true)}>
                    <LogOut aria-hidden />
                    Keluar
                  </Button>
                </SettingsRow>

                <div className="px-5 py-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-raised text-fg-muted">
                      <KeyRound className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-fg-primary">Kata sandi</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-fg-muted">
                        Ganti kata sandi akunmu. Disarankan memakai kata sandi yang panjang dan tidak dipakai di layanan
                        lain.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={changePassword} className="mt-4 space-y-3 sm:pl-11" noValidate>
                    <div className="space-y-1.5">
                      <Label htmlFor="pw-current">Kata sandi saat ini</Label>
                      <Input
                        id="pw-current"
                        type="password"
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Masukkan kata sandi saat ini"
                        disabled={savingPassword}
                        required
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="pw-new">Kata sandi baru</Label>
                        <Input
                          id="pw-new"
                          type="password"
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          disabled={savingPassword}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="pw-confirm">Ulangi kata sandi baru</Label>
                        <Input
                          id="pw-confirm"
                          type="password"
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Ketik ulang kata sandi baru"
                          disabled={savingPassword}
                          required
                        />
                      </div>
                    </div>
                    {passwordError && (
                      <p
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-bg px-3 py-2.5 text-[13px] text-danger-fg"
                      >
                        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                        <span>{passwordError}</span>
                      </p>
                    )}
                    <Button type="submit" disabled={savingPassword}>
                      {savingPassword ? (
                        <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
                      ) : (
                        <KeyRound aria-hidden />
                      )}
                      {savingPassword ? "Menyimpan…" : "Ganti kata sandi"}
                    </Button>
                  </form>
                </div>
              </div>
            </section>

            {/* Data & privasi */}
            <section aria-labelledby="grp-data">
              <GroupLabel id="grp-data">Data &amp; privasi</GroupLabel>
              <div className="divide-y divide-hairline border-y border-hairline">
                <SettingsRow
                  title="Ekspor ZIP"
                  description="Unduh arsip ZIP berisi catatan (JSON + Markdown), percakapan, riwayat kuis, dan materi luring. Dibuat langsung di perangkatmu — data hanya dapat diakses oleh akunmu."
                >
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void exportData()}
                    disabled={exporting}
                  >
                    {exporting ? (
                      <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
                    ) : (
                      <CloudDownload aria-hidden />
                    )}
                    {exporting ? "Menyiapkan…" : "Ekspor ZIP"}
                  </Button>
                </SettingsRow>

                {exportProgress && (
                  <div className="px-5 py-4" role="status" aria-live="polite">
                    <div className="flex items-center justify-between gap-3 text-[12.5px] text-fg-muted">
                      <span className="truncate">{exportProgress.label}</span>
                      <span className="shrink-0 tabular-nums font-medium text-fg-secondary">
                        {exportProgress.percent}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Progres ekspor ZIP"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={exportProgress.percent}
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-raised"
                    >
                      <div
                        className="h-full rounded-full bg-brand transition-[width] duration-200 ease-out"
                        style={{ width: `${exportProgress.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                {exportError && (
                  <div className="px-5 py-4">
                    <p
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-bg px-3 py-2.5 text-[13px] text-danger-fg"
                    >
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>{exportError}</span>
                    </p>
                  </div>
                )}

                <SettingsRow
                  title="Penyimpanan luring"
                  description={
                    offlineCount == null
                      ? "Menghitung materi luring…"
                      : offlineCount > 0
                        ? `${formatNumberId(offlineCount)} materi tersimpan di perangkat ini dan bisa dibaca tanpa internet.`
                        : "Belum ada materi Pustaka yang disimpan luring di perangkat ini."
                  }
                >
                  <Button asChild variant="outline">
                    <Link href="/pustaka/offline">
                      <HardDriveDownload aria-hidden />
                      Kelola
                    </Link>
                  </Button>
                </SettingsRow>

                <SettingsRow
                  title="Bersihkan cache"
                  description={
                    offlineCount == null ? (
                      "Menghitung data lokal…"
                    ) : (
                      <>
                        {formatNumberId(offlineCount)} materi luring
                        {localDraftCount > 0 ? ` · ${formatNumberId(localDraftCount)} draf editor` : ""}. Membersihkan
                        data lokal tidak menghapus data di akunmu.
                      </>
                    )
                  }
                >
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmClear(true)}
                    disabled={clearing || offlineCount == null}
                  >
                    {clearing ? (
                      <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
                    ) : (
                      <Trash2 aria-hidden />
                    )}
                    Bersihkan cache
                  </Button>
                </SettingsRow>
              </div>
            </section>
          </div>

          <footer className="mt-8 rounded-xl border border-hairline bg-surface-raised/60 px-5 py-4">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-fg-primary">
              <Info className="size-4 text-fg-muted" aria-hidden />
              Tentang {APP_NAME}
            </p>
            <div className="mt-1.5 space-y-1 text-[12.5px] leading-relaxed text-fg-muted">
              <p>
                {APP_TAGLINE} — {APP_DESCRIPTION}
              </p>
              <p>
                Status asisten AI:{" "}
                <span className={hasKey ? "font-medium text-ok-fg" : "font-medium text-warn-fg"}>
                  {hasKey ? "aktif" : "belum aktif"}
                </span>
                . Pustaka, catatan, dan Kuis tetap bisa dipakai tanpa asisten AI.
              </p>
              <p>
                Bisa dipasang sebagai aplikasi (PWA) lewat menu browser: Chrome Android →{" "}
                <span className="font-medium text-fg-secondary">Instal aplikasi</span>; Safari iPhone/iPad → Bagikan →{" "}
                <span className="font-medium text-fg-secondary">Tambah ke Layar Utama</span>.
              </p>
            </div>
          </footer>
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="Keluar dari akun?"
        description="Draf lokal dan materi luring di perangkat ini akan dihapus. Pastikan data penting sudah tersimpan."
        confirmLabel="Keluar"
        danger
        onConfirm={() => void logout()}
      />

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Bersihkan cache di perangkat ini?"
        description="Materi luring dan draf editor yang belum terkirim di perangkat ini akan dihapus. Catatan, percakapan, dan hasil kuis di akunmu tidak terpengaruh."
        confirmLabel="Bersihkan cache"
        danger
        onConfirm={() => void clearLocal()}
      />
    </div>
  );
}
