/**
 * Updates the password of an existing Merlin auth user via the Supabase Admin API.
 * Never prints passwords or tokens. Requires SUPABASE_SERVICE_ROLE_KEY in .env.local.
 *
 * Usage:
 *   npm run set:password -- --email=you@example.com --password="new-password"
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ quiet: true });
import { createClient } from "@supabase/supabase-js";

function arg(prefix: string) {
  return process.argv.find((a) => a.startsWith(prefix))?.slice(prefix.length) ?? null;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const email = (arg("--email=") ?? "").trim().toLowerCase();
  const password = arg("--password=") ?? "";
  const skipVerify = process.argv.includes("--no-verify");

  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diset di .env.local.");
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diset di .env.local.");
  if (!email) throw new Error("Pakai --email=...");
  if (password.length < 8) throw new Error("Password minimal 8 karakter.");

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let user: { id: string; email?: string | null } | null = null;
  for (let page = 1; page <= 20 && !user; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(`Gagal membaca daftar pengguna: ${error.message}`);
    user = data.users.find((u) => (u.email ?? "").toLowerCase() === email) ?? null;
    if (data.users.length < 1000) break;
  }
  if (!user) throw new Error(`Pengguna ${email} tidak ditemukan.`);

  const { error: updateError } = await admin.auth.admin.updateUserById(user.id, { password });
  if (updateError) throw new Error(`Gagal memperbarui kata sandi: ${updateError.message}`);
  console.log(`Kata sandi untuk ${email} berhasil diperbarui.`);

  if (!skipVerify && anonKey) {
    const client = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: signInError } = await client.auth.signInWithPassword({ email, password });
    if (signInError) throw new Error(`Verifikasi masuk gagal: ${signInError.message}`);
    console.log("Verifikasi masuk dengan kata sandi baru: berhasil.");
  }
}

main().catch((e) => {
  console.error("set:password gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
