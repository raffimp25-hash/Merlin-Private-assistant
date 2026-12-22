/**
 * Creates the single Merlin auth user via the Supabase Admin API.
 * Never prints the password. Requires SUPABASE_SERVICE_ROLE_KEY in .env.local.
 *
 * Usage:
 *   npm run create:user -- --email kamu@contoh.id --password "rahasia-panjang"
 * or set NEW_USER_EMAIL / NEW_USER_PASSWORD in .env.local.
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
  const email = (arg("--email=") ?? process.env.NEW_USER_EMAIL ?? "").trim().toLowerCase();
  const password = arg("--password=") ?? process.env.NEW_USER_PASSWORD ?? "";

  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diset di .env.local.");
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diset di .env.local.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Email belum diisi/valid. Pakai --email=... atau NEW_USER_EMAIL.");
  }
  if (password.length < 10) {
    throw new Error("Password minimal 10 karakter. Pakai --password=... atau NEW_USER_PASSWORD (jangan dikirim ke chat).");
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) {
      console.error(`Akun ${email} sepertinya sudah terdaftar. Gunakan fitur reset password di halaman masuk bila perlu.`);
    } else {
      console.error("Gagal membuat akun:", error.message);
    }
    process.exit(1);
  }

  console.log("Akun berhasil dibuat:");
  console.log(`  email : ${data.user?.email ?? email}`);
  console.log(`  id    : ${data.user?.id ?? "(tidak dikembalikan)"}`);
  console.log("\nLangkah berikutnya di dashboard Supabase:");
  console.log("  1. Authentication → Sign In / Providers → matikan 'Allow new users to sign up'.");
  console.log("  2. Isi TEST_USER_EMAIL dan TEST_USER_PASSWORD di .env.local untuk `npm run check:retrieval`.");
  console.log("  3. Masuk lewat /login dengan email & password tersebut.");
}

main().catch((e) => {
  console.error("create:user gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
