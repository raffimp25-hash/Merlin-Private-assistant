# Merlin — asisten pribadi untuk belajar & mencatat

Merlin adalah aplikasi web pribadi (PWA, mobile-first) untuk menyimpan catatan, jurnal, dan bookmark; mencari dengan pencarian hibrida; berdiskusi dengan asisten AI yang mengutip sumber; serta belajar dari Pustaka STEM terkurasi (materi, bank rumus, bank soal, kuis dan try-out berskor).

Nama aplikasi diatur lewat `NEXT_PUBLIC_APP_NAME` dan dibaca dari `src/lib/app-config.ts`.

## Stack

- Next.js 16 (App Router, `src/proxy.ts`) · React 19 · TypeScript
- Tailwind CSS v4 + komponen bergaya shadcn/ui (Radix) + lucide-react
- Supabase (Auth + Postgres + RLS + RPC) via `@supabase/ssr`
- Vercel AI SDK (`ai`, `@ai-sdk/google`) dengan model Gemini untuk chat, ekstraksi, dan embedding
- react-markdown + remark-math/rehype-katex, Zod v4, fflate, sonner
- Vitest untuk unit test, tsx untuk skrip

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`.

### Variabel lingkungan

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | ya | Nama aplikasi, mis. `Merlin` |
| `NEXT_PUBLIC_BUILD_ID` | tidak | Penanda versi cache service worker (diisi otomatis di Vercel) |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | Publishable/anon key Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | untuk skrip | Hanya untuk `seed:library`, `create:user`, `test:rls`; jangan pernah diekspos ke klien |
| `GOOGLE_GENERATIVE_AI_API_KEY` | untuk AI | Chat, ringkasan, dan embedding. Tanpa ini chat mengembalikan `NO_AI_KEY` dan pencarian tetap berjalan dengan FTS + trigram |
| `GEMINI_CHAT_MODEL` | tidak | Default `gemini-2.5-flash` |
| `GEMINI_EMBEDDING_MODEL` | tidak | Default `gemini-embedding-001` (768 dimensi) |
| `CRON_SECRET` | untuk cron | Mengamankan `/api/health` yang dipanggil cron Vercel |
| `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | untuk `check:retrieval` | Akun uji untuk mengukur hit@8 pencarian hibrida |
| `NEW_USER_EMAIL` / `NEW_USER_PASSWORD` | tidak | Alternatif argumen `create:user` |
| `VERIFY_SOURCES_TIMEOUT` | tidak | Timeout verifikasi URL (detik), default 25 |

> Jangan mengirim kunci rahasia lewat chat. Isi sendiri `GOOGLE_GENERATIVE_AI_API_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` di `.env.local` (lokal) dan di pengaturan Environment Variables Vercel.

## Perintah npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` / `npm start` | Build dan menjalankan produksi |
| `npm run lint` | ESLint |
| `npm test` | Unit test Vitest (`tests/**/*.test.ts`) |
| `npm run test:rls` | Uji isolasi RLS terhadap project Supabase sungguhan (butuh service role key) |
| `npm run check:content` | Validasi seluruh konten Pustaka (`-- --strict` menggagalkan warning/target) |
| `npm run generate:content` | Bangkitkan bank soal dari generator (`-- --only=matematika,fisika`) |
| `npm run seed:library` | Unggah konten ke `library_items` lalu buat embedding (`--no-embed`, `--reembed`, `--force-embed`, `--only-type=`) |
| `npm run reembed` | Hanya membuat ulang embedding |
| `npm run verify:sources` | Verifikasi HTTP semua `source_url` (`--only-fail`, `--type=`, `--timeout=`) |
| `npm run check:retrieval` | Uji hit@8 `hybrid_search` dengan akun uji |
| `npm run create:user` | Buat akun auth (`--email= --password=`) lewat service role |
| `npm run generate:icons` / `npm run sync:katex` | Utilitas ikon PWA dan aset KaTeX lokal |

## Konten Pustaka

Sumber kebenaran ada di `content/pustaka/**` (bukan di database):

- `materials/<slug>.md` — materi Markdown dengan frontmatter `title/category/summary/tags`
- `formulas/<kategori>.json` — bank rumus (`metadata.latex`, `description`, `variables`, `example`)
- `problems/<kategori>.json` — bank soal; dihasilkan deterministik oleh `scripts/content/problems-<kategori>.ts` melalui `npm run generate:content`
- `research/ideas.json` — ide riset orisinal
- `research/thesis-refs.json` — referensi open-access terverifikasi
- `campus/<berkas>.json` — info kampus PENS dengan `source_url` dan `verified_at`

Kategori valid: `matematika, fisika, elektronika, komputer, jaringan, umum, riset, kampus`.

Alur pembaruan konten:

```bash
npm run generate:content
npm run check:content -- --strict
npm run verify:sources
npm run seed:library        # butuh SUPABASE_SERVICE_ROLE_KEY dan GOOGLE_GENERATIVE_AI_API_KEY
npm run check:retrieval     # butuh TEST_USER_EMAIL / TEST_USER_PASSWORD
```

Tanpa `GOOGLE_GENERATIVE_AI_API_KEY`, `seed:library` tetap mengunggah teks tetapi melewati embedding. Jalankan `npm run reembed` setelah kunci AI diisi.

## Database

Migrasi berada di `supabase/migrations/`:

1. `schema` — tabel `entries`, `library_items`, `chat_threads`, `chat_messages`, `quiz_attempts`, `rate_limits`, indeks FTS/trigram/pgvector, RLS, dan grant kolom.
2. `functions` — `hybrid_search`, RPC kuis (`start_quiz_attempt`, `sync_quiz_answers`, `submit_quiz_attempt`, `get_quiz_attempt`, `list_quiz_attempts`), `consume_rate_limit`, dan `health_ping`.
3. `rls_hardening` — memastikan `chat_messages` hanya bisa ditulis ke thread milik pengguna yang sama.
4. `quiz_rpc_definer` — RPC kuis berjalan `SECURITY DEFINER` dengan `search_path` terkunci agar bisa menilai jawaban yang menyimpan `question_snapshots`/`answers` (kolom itu sendiri tidak bisa dibaca `authenticated`); helper internal `_quiz_grade`/`_finalize_quiz` hanya untuk `service_role`.

Aplikasi ini dirancang untuk **satu pengguna**:

- Tidak ada halaman pendaftaran publik. Matikan public signup di Supabase Dashboard (Authentication → Providers / Sign In / Up) setelah akun pemilik dibuat.
- Buat akun dengan `npm run create:user -- --email=... --password=...` atau lewat Dashboard, lalu masuk di `/login`.
- Ganti kata sandi kapan pun lewat **Pengaturan → Kata sandi** (wajib memasukkan kata sandi saat ini).
- Lupa kata sandi memakai `/forgot-password` + `/reset-password` (butuh SMTP/Resend yang dikonfigurasi di Supabase).

## Keamanan singkat

- `hybrid_search` berjalan sebagai `SECURITY INVOKER` dengan `search_path = ''`; fungsi `SECURITY DEFINER` hanyalah RPC kuis, `consume_rate_limit`, dan `health_ping`, semuanya dengan `search_path = ''` dan otorisasi dari `auth.uid()`.
- Pencarian web di chat memakai pengambil HTML dengan blokir IP privat/loopback/metadata dan validasi skema, port, serta redirect.
- Peran `anon` tidak bisa membaca tabel pengguna maupun Pustaka; `authenticated` hanya bisa membaca `library_items`.
- Service worker (`/sw.js`) dan halaman `/offline` serta `/pustaka/offline` mendukung pemakaian luring terbatas.

## Deploy

Status saat ini: project Vercel `personal-assistant` (tim Vav) sudah ter-deploy ke produksi di
`https://personal-assistant-blond-nine.vercel.app` (alias `https://personal-assistant-vav2.vercel.app`).
Variabel non-rahasia (`NEXT_PUBLIC_*`, `GEMINI_*`, `CRON_SECRET`) sudah terpasang untuk Production dan Preview.
Akun pemilik sudah dibuat dan Pustaka sudah ter-seed: `/api/health` (dengan `Bearer CRON_SECRET`) mengembalikan
`library_active: 1645` (78 materi, 420 rumus, 1.100 bank soal, 18 ide riset, 24 referensi, 4 program, 1 admission).
Embedding masih `0` dan chat AI belum aktif sampai `GOOGLE_GENERATIVE_AI_API_KEY` diisi di Vercel lalu redeploy;
pencarian Pustaka, kuis/try-out, catatan, dan PWA sudah berjalan.

1. Impor repositori ke project Vercel baru (jangan mencampur dengan project lama) dan isi Environment Variables.
   Untuk deploy ulang dari CLI: `vercel --prod --yes` (pastikan `GOOGLE_GENERATIVE_AI_API_KEY` dan
   `SUPABASE_SERVICE_ROLE_KEY` sudah ditambahkan lewat dashboard Vercel atau `vercel env add`).
2. Terapkan migrasi `supabase/migrations/` ke project Supabase.
3. Matikan public signup di Supabase, buat akun pemilik, lalu masuk.
4. Jalankan `npm run seed:library` dan `npm run check:retrieval` dari mesin lokal dengan `.env.local` yang benar.
5. Verifikasi di HP fisik: pasang PWA dari browser, uji login, buat catatan luring lalu sinkronkan, coba kuis/try-out, dan cek indikator tema terang/gelap.
