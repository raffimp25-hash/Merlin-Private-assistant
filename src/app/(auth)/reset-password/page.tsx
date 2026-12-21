"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = React.useState<boolean | null>(null);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setReady(Boolean(data.user)));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) {
        setError(err.message.toLowerCase().includes("same") ? "Kata sandi baru tidak boleh sama dengan yang lama." : "Gagal menyimpan kata sandi. Tautan mungkin kedaluwarsa.");
        setLoading(false);
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 900);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-[400px] p-1">
      <CardHeader className="px-5 pt-5 pb-1">
        <CardTitle className="text-[20px] font-semibold tracking-[-0.02em]">Kata sandi baru</CardTitle>
        <CardDescription>Masukkan kata sandi baru untuk akunmu.</CardDescription>
      </CardHeader>
      <CardContent className="px-5 py-4">
        {ready === null && <p className="text-sm text-fg-muted">Memeriksa tautan…</p>}
        {ready === false && (
          <div className="space-y-4">
            <p role="alert" className="rounded-lg border border-notice-fg/20 bg-notice-bg px-3 py-2 text-[13px] leading-relaxed text-notice-fg">
              Tautan reset tidak valid atau sudah kedaluwarsa.
            </p>
            <Button asChild className="w-full">
              <Link href="/forgot-password">Minta tautan baru</Link>
            </Button>
          </div>
        )}
        {ready && !done && (
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="np">Kata sandi baru</Label>
              <Input id="np" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" required />
            </div>
            <div>
              <Label htmlFor="np2">Konfirmasi kata sandi baru</Label>
              <Input id="np2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Ulangi kata sandi" required />
            </div>
            {error && (
              <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-[13px] leading-relaxed text-danger-fg">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
              {loading ? "Menyimpan…" : "Simpan kata sandi"}
            </Button>
          </form>
        )}
        {done && (
          <p role="status" className="rounded-lg border border-ok-fg/20 bg-ok-bg px-3 py-2 text-[13px] leading-relaxed text-ok-fg">
            Kata sandi tersimpan. Mengalihkan ke beranda…
          </p>
        )}
      </CardContent>
    </Card>
  );
}
