"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError("Masukkan email akunmu.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      setSent(true);
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-[400px] p-1">
      <CardHeader className="px-5 pt-5 pb-1">
        <CardTitle className="text-[20px] font-semibold tracking-[-0.02em]">Atur ulang kata sandi</CardTitle>
        <CardDescription>Kami akan mengirim tautan reset ke email akunmu jika terdaftar.</CardDescription>
      </CardHeader>
      <CardContent className="px-5 py-4">
        {sent ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-xl bg-ok-bg text-ok-fg">
              <MailCheck className="size-5" aria-hidden />
            </div>
            <p className="text-sm leading-relaxed text-fg-primary">
              Jika <span className="font-medium">{email.trim()}</span> terdaftar, tautan reset sudah dikirim. Cek juga folder spam.
            </p>
            <p className="text-[13px] leading-relaxed text-fg-muted">
              Email bisa memakan waktu beberapa menit. Jika tidak sampai, kamu bisa minta ulang tautan atau tetap memakai kata sandi yang sekarang.
            </p>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/login">Kembali ke halaman masuk</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="fp-email">Email</Label>
              <Input
                id="fp-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error && !email.trim() ? true : undefined}
                required
              />
            </div>
            {error && (
              <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-[13px] leading-relaxed text-danger-fg">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
              {loading ? "Mengirim…" : "Kirim tautan reset"}
            </Button>
            <p className="text-center text-[13px]">
              <Link href="/login" className="font-medium text-accent-link hover:underline">
                Kembali ke halaman masuk
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
