"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { safeNextPath } from "@/lib/next-url";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

function loginErrorMessage(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Email atau kata sandi salah.";
  if (m.includes("email not confirmed")) return "Email belum diverifikasi. Cek kotak masukmu.";
  if (m.includes("rate limit") || m.includes("too many")) return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
  if (m.includes("fetch") || m.includes("network")) return "Tidak dapat terhubung ke server. Periksa koneksi internetmu.";
  return "Gagal masuk. Coba lagi.";
}

export function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState<string | null>(linkError ? "Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru." : null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Isi email dan kata sandi.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (err) {
        setError(loginErrorMessage(err.message));
        setLoading(false);
        return;
      }
      const target = safeNextPath(next, "/");
      router.replace(target);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi internetmu.");
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-[400px] p-1">
      <CardHeader className="px-5 pt-5 pb-1">
        <CardTitle className="text-[20px] font-semibold tracking-[-0.02em]">Masuk</CardTitle>
        <CardDescription>Gunakan akun yang sudah terdaftar.</CardDescription>
      </CardHeader>
      <CardContent className="px-5 py-4">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error && !email ? true : undefined}
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Kata sandi</Label>
              <Link href="/forgot-password" className="mb-1.5 text-[13px] font-medium text-accent-link hover:underline">
                Lupa kata sandi?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute right-0.5 top-0.5 inline-flex size-10 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
              >
                {show ? <EyeOff className="size-[18px]" aria-hidden /> : <Eye className="size-[18px]" aria-hidden />}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-[13px] leading-relaxed text-danger-fg">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
            {loading ? "Memeriksa…" : "Masuk"}
          </Button>
        </form>
        <p className="mt-4 text-center text-[13px] text-fg-muted">
          Akun dibuat oleh pemilik aplikasi. Tidak ada pendaftaran publik.
        </p>
      </CardContent>
    </Card>
  );
}
