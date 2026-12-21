"use client";

import * as React from "react";
import { strToU8, zipSync } from "fflate";
import {
  AlertTriangle,
  BookMarked,
  Check,
  CloudDownload,
  Info,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from "@/lib/app-config";
import { formatNumberId } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { performLogout } from "@/lib/logout";
import { listOfflineMaterials, purgeLocalPersonalData } from "@/lib/offline";
import { formatDateID } from "@/lib/utils";
import { ThemeSegmented } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";

function safeFilenamePart(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "catatan";
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-wider text-fg-muted">{children}</h2>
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
        className ??
        "flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg-primary">{title}</p>
        {description && <p className="mt-0.5 max-w-[52ch] text-[13px] leading-relaxed text-fg-muted">{description}</p>}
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
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [savingPassword, setSavingPassword] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    listOfflineMaterials().then((list) => {
      if (alive) setOfflineCount(list.length);
    });
    try {
      let drafts = 0;
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith("pandu:draft:")) drafts += 1;
      }
      // Count local drafts once on mount (localStorage is browser-only).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocalDraftCount(drafts);
    } catch {
      // ignore
    }
    return () => {
      alive = false;
    };
  }, []);

  async function logout() {
    const supabase = createClient();
    await performLogout(() => supabase.auth.signOut());
  }

  async function exportData() {
    if (exporting) return;
    setExporting(true);
    setExportError(null);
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

      for (const e of entries) {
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

      const zipped = zipSync(files, { level: 6 });
      const blob = new Blob([zipped.slice()], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `merlin-export-${stamp}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast.success("Arsip data berhasil dibuat dan diunduh.");
    } catch {
      setExportError("Gagal membuat arsip data. Periksa koneksi internetmu lalu coba lagi.");
    } finally {
      setExporting(false);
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
    <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="eyebrow mb-2">Pengaturan // Akun &amp; Tampilan</p>
        <h1 className="font-display text-[32px] font-extrabold uppercase leading-[1.0] tracking-[-0.035em] md:text-[36px]">Pengaturan</h1>
        <p className="mt-1 text-sm text-fg-muted">Tampilan, akun, dan kendali atas datamu.</p>
      </div>

      <div className="space-y-6">
        {/* Tampilan */}
        <section aria-labelledby="grp-tampilan">
          <div id="grp-tampilan">
            <GroupLabel>Tampilan</GroupLabel>
          </div>
          <div className="glass-panel rounded-2xl">
            <SettingsRow
              title="Tema antarmuka"
              description="Pilih tema terang, gelap, atau ikuti pengaturan perangkat. Preferensi tersimpan di perangkat ini."
            >
              <ThemeSegmented />
            </SettingsRow>
          </div>
        </section>

        {/* Akun */}
        <section aria-labelledby="grp-akun">
          <div id="grp-akun">
            <GroupLabel>Akun</GroupLabel>
          </div>
          <div className="divide-y divide-hairline glass-panel rounded-2xl">
            <div className="px-5 py-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg-primary">Sesi aktif</p>
                  <p className="mt-0.5 truncate text-sm text-fg-secondary" title={userEmail}>
                    {userEmail || "—"}
                  </p>
                  <p className="mt-0.5 text-[12px] text-fg-muted">Akun pribadi tunggal</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setConfirmLogout(true)}
                  className="self-start sm:self-auto"
                >
                  <LogOut aria-hidden />
                  Keluar
                </Button>
              </div>
              <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-fg-muted">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  Draf lokal dan materi luring di perangkat ini akan dibersihkan saat keluar. Catatan dan riwayat kuis
                  tetap tersimpan di akunmu.
                </span>
              </p>
            </div>

            <div className="px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-raised text-fg-muted">
                  <KeyRound className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg-primary">Kata sandi</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-fg-muted">
                    Ganti kata sandi akunmu. Disarankan memakai kata sandi yang panjang dan tidak dipakai di layanan lain.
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
          <div id="grp-data">
            <GroupLabel>Data &amp; privasi</GroupLabel>
          </div>
          <div className="divide-y divide-hairline glass-panel rounded-2xl">
            <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-medium text-fg-primary">
                  <ShieldCheck className="size-4 text-fg-muted" aria-hidden />
                  Ekspor semua data
                </p>
                <p className="mt-0.5 max-w-[52ch] text-[13px] leading-relaxed text-fg-muted">
                  Unduh arsip ZIP berisi catatan (JSON + Markdown), percakapan, riwayat kuis, dan materi luring. Dibuat
                  langsung di perangkatmu — catatan, percakapan, dan hasil kuismu disimpan aman dan hanya dapat diakses
                  oleh akunmu.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => void exportData()}
                disabled={exporting}
                className="self-start sm:self-auto"
              >
                {exporting ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <CloudDownload aria-hidden />}
                {exporting ? "Menyiapkan…" : "Ekspor ZIP"}
              </Button>
            </div>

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
              title="Data di perangkat ini"
              description={
                offlineCount == null ? (
                  "Menghitung materi luring…"
                ) : (
                  <>
                    {formatNumberId(offlineCount)} materi luring
                    {localDraftCount > 0 ? ` · ${formatNumberId(localDraftCount)} draf editor` : ""}. Membersihkan data
                    lokal tidak menghapus data di akun.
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

        {/* Aplikasi */}
        <section aria-labelledby="grp-aplikasi">
          <div id="grp-aplikasi">
            <GroupLabel>Aplikasi</GroupLabel>
          </div>
          <div className="divide-y divide-hairline glass-panel rounded-2xl">
            <SettingsRow
              title={
                <span className="inline-flex items-center gap-2">
                  <Smartphone className="size-4 text-fg-muted" aria-hidden />
                  Pasang di perangkat
                </span>
              }
              description="Bisa dipasang seperti aplikasi biasa (PWA) dan tetap ringan dipakai di HP."
            />
            <div className="px-5 py-4">
              <ul className="space-y-2 text-[13px] leading-relaxed text-fg-muted">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-ok-fg" aria-hidden />
                  <span>
                    <span className="font-medium text-fg-primary">Android (Chrome):</span> buka menu tiga titik →{" "}
                    <span className="font-medium text-fg-primary">Instal aplikasi</span> /{" "}
                    <span className="font-medium text-fg-primary">Tambahkan ke layar utama</span>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-ok-fg" aria-hidden />
                  <span>
                    <span className="font-medium text-fg-primary">iPhone/iPad (Safari):</span> tombol Bagikan →{" "}
                    <span className="font-medium text-fg-primary">Tambah ke Layar Utama</span>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <BookMarked className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
                  <span>
                    Materi Pustaka yang kamu simpan luring dapat dibaca lewat menu Pustaka → Luring, termasuk saat tidak
                    ada koneksi.
                  </span>
                </li>
              </ul>
            </div>
            <div className="px-5 py-4">
              <p className="flex items-center gap-2 text-sm font-medium text-fg-primary">
                <Info className="size-4 text-fg-muted" aria-hidden />
                Tentang {APP_NAME}
              </p>
              <div className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed text-fg-muted">
                <p className="text-sm text-fg-secondary">{APP_TAGLINE}</p>
                <p>{APP_DESCRIPTION}</p>
                <p>
                  Status asisten AI:{" "}
                  <span className={hasKey ? "font-medium text-ok-fg" : "font-medium text-warn-fg"}>
                    {hasKey ? "aktif" : "belum aktif"}
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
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
