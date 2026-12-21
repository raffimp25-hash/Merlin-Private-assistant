/**
 * RLS verification against the live Supabase project.
 * Creates two disposable auth users, checks cross-user isolation on personal
 * tables, anon restrictions, library write protection, and quiz RPC isolation,
 * then removes the disposable users.
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY.
 * Usage: npm run test:rls
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ quiet: true });
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const results: { name: string; pass: boolean; detail: string }[] = [];

function check(name: string, pass: boolean, detail = "") {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function errText(e: unknown) {
  if (!e) return "";
  if (typeof e === "string") return e;
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return String(e);
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !anon) throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diset.");
  if (!service) {
    console.log("test:rls dilewati: SUPABASE_SERVICE_ROLE_KEY belum diset di .env.local.");
    return;
  }

  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const emailA = `rls-a-${suffix}@example.com`;
  const emailB = `rls-b-${suffix}@example.com`;
  const password = `Rls!${suffix}-${Math.random().toString(36).slice(2, 10)}`;

  const created: string[] = [];
  const mk = (client: SupabaseClient) => client;

  try {
    const ua = await admin.auth.admin.createUser({ email: emailA, password, email_confirm: true });
    if (ua.error || !ua.data.user) throw new Error(`Gagal membuat user A: ${ua.error?.message}`);
    created.push(ua.data.user.id);
    const ub = await admin.auth.admin.createUser({ email: emailB, password, email_confirm: true });
    if (ub.error || !ub.data.user) throw new Error(`Gagal membuat user B: ${ub.error?.message}`);
    created.push(ub.data.user.id);
    const idA = ua.data.user.id;
    const idB = ub.data.user.id;

    const anonClient = mk(createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }));
    const clientA = mk(createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }));
    const clientB = mk(createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }));
    const sA = await clientA.auth.signInWithPassword({ email: emailA, password });
    if (sA.error) throw new Error(`Sign in A gagal: ${sA.error.message}`);
    const sB = await clientB.auth.signInWithPassword({ email: emailB, password });
    if (sB.error) throw new Error(`Sign in B gagal: ${sB.error.message}`);

    // --- anon restrictions -------------------------------------------------
    const anonEntries = await anonClient.from("entries").select("id").limit(1);
    check("anon tidak bisa membaca entries", Boolean(anonEntries.error) || (anonEntries.data ?? []).length === 0, errText(anonEntries.error));

    const anonLib = await anonClient.from("library_items").select("id").limit(1);
    check("anon tidak bisa membaca library_items", Boolean(anonLib.error) || (anonLib.data ?? []).length === 0, errText(anonLib.error));

    const anonInsert = await anonClient.from("entries").insert({ user_id: idA, kind: "note", title: "anon", content: "x" }).select("id");
    check("anon tidak bisa menulis entries", Boolean(anonInsert.error), errText(anonInsert.error));

    const ping = await anonClient.rpc("health_ping");
    check("anon bisa memanggil health_ping", !ping.error && Boolean((ping.data as { ok?: boolean } | null)?.ok), errText(ping.error));

    // --- user A creates data ------------------------------------------------
    const ins = await clientA
      .from("entries")
      .insert({ user_id: idA, kind: "note", title: "Catatan RLS A", content: "hanya untuk A", tags: ["rls"] })
      .select("id")
      .single();
    const entryId = (ins.data as { id?: string } | null)?.id;
    check("user A bisa membuat catatan sendiri", !ins.error && Boolean(entryId), errText(ins.error));

    const threadIns = await clientA.from("chat_threads").insert({ user_id: idA, title: "Thread A" }).select("id").single();
    const threadId = (threadIns.data as { id?: string } | null)?.id;
    check("user A bisa membuat thread sendiri", !threadIns.error && Boolean(threadId), errText(threadIns.error));

    let messageId: string | undefined;
    if (threadId) {
      const msgIns = await clientA
        .from("chat_messages")
        .insert({ thread_id: threadId, user_id: idA, role: "user", content: "pesan A", sources: [] })
        .select("id")
        .single();
      messageId = (msgIns.data as { id?: string } | null)?.id;
      check("user A bisa membuat pesan di thread sendiri", !msgIns.error && Boolean(messageId), errText(msgIns.error));
    }

    // --- user B cannot see or mutate A's data -------------------------------
    if (entryId) {
      const sel = await clientB.from("entries").select("id,title").eq("id", entryId);
      check("user B tidak bisa membaca catatan A", !sel.error && (sel.data ?? []).length === 0, errText(sel.error));

      const upd = await clientB.from("entries").update({ title: "diretas B" }).eq("id", entryId).select("id");
      check("user B tidak bisa mengubah catatan A", (upd.data ?? []).length === 0, errText(upd.error));

      const del = await clientB.from("entries").delete().eq("id", entryId).select("id");
      check("user B tidak bisa menghapus catatan A", (del.data ?? []).length === 0, errText(del.error));

      const still = await clientA.from("entries").select("id,title").eq("id", entryId).maybeSingle();
      check("catatan A tetap utuh setelah percobaan B", !still.error && (still.data as { title?: string } | null)?.title === "Catatan RLS A", errText(still.error));

      const spoof = await clientB.from("entries").insert({ user_id: idA, kind: "note", title: "spoof", content: "x" }).select("id");
      check("user B tidak bisa menulis atas nama user A", Boolean(spoof.error), errText(spoof.error));
    }

    if (threadId) {
      const tsel = await clientB.from("chat_threads").select("id").eq("id", threadId);
      check("user B tidak bisa membaca thread A", !tsel.error && (tsel.data ?? []).length === 0, errText(tsel.error));

      const msel = await clientB.from("chat_messages").select("id").eq("thread_id", threadId);
      check("user B tidak bisa membaca pesan thread A", !msel.error && (msel.data ?? []).length === 0, errText(msel.error));

      const mspoof = await clientB.from("chat_messages").insert({ thread_id: threadId, user_id: idB, role: "user", content: "x", sources: [] }).select("id");
      check("user B tidak bisa menyisipkan pesan ke thread A", Boolean(mspoof.error), errText(mspoof.error));
    }

    // --- library read-only for authenticated users --------------------------
    const libSel = await clientA.from("library_items").select("id").limit(1);
    check("user terautentikasi bisa membaca library_items", !libSel.error, errText(libSel.error));

    const libIns = await clientA
      .from("library_items")
      .insert({ slug: `rls-test-${suffix}`, type: "material", category: "umum", title: "Rls", summary: "x", content: "x" })
      .select("id");
    check("user terautentikasi tidak bisa menulis library_items", Boolean(libIns.error), errText(libIns.error));

    // --- rate limit RPC -----------------------------------------------------
    const rl = await clientA.rpc("consume_rate_limit", { p_bucket: "rls-test", p_limit: 2, p_window_seconds: 60 });
    const rl2 = await clientA.rpc("consume_rate_limit", { p_bucket: "rls-test", p_limit: 2, p_window_seconds: 60 });
    const rl3 = await clientA.rpc("consume_rate_limit", { p_bucket: "rls-test", p_limit: 2, p_window_seconds: 60 });
    const okSeq = !rl.error && !rl2.error && !rl3.error;
    check(
      "consume_rate_limit mengizinkan 2 lalu menolak yang ke-3",
      okSeq && rl.data === true && rl2.data === true && rl3.data === false,
      `${errText(rl.error)} ${JSON.stringify([rl.data, rl2.data, rl3.data])}`,
    );
    await admin.from("rate_limits").delete().eq("user_id", idA).eq("bucket", "rls-test");

    const anonRl = await anonClient.rpc("consume_rate_limit", { p_bucket: "rls-test", p_limit: 2, p_window_seconds: 60 });
    check("anon tidak bisa memanggil consume_rate_limit", Boolean(anonRl.error), errText(anonRl.error));

    // --- quiz RPC isolation -------------------------------------------------
    const startA = await clientA.rpc("start_quiz_attempt", {
      p_mode: "practice",
      p_category: null,
      p_topic: null,
      p_count: 5,
      p_duration_seconds: 0,
    });
    if (startA.error) {
      check("start_quiz_attempt dapat dipanggil user A", false, errText(startA.error));
    } else {
      const payload = startA.data as { error?: string; attempt?: { id?: string } };
      if (payload?.error === "NO_PROBLEMS") {
        check("start_quiz_attempt: bank soal kosong (jalankan seed:library dulu)", true, "NO_PROBLEMS");
      } else if (payload?.attempt?.id) {
        const attemptId = payload.attempt.id;
        const getA = await clientA.rpc("get_quiz_attempt", { p_attempt_id: attemptId });
        check("user A bisa membaca attempt kuis sendiri", !getA.error && !(getA.data as { error?: string })?.error, errText(getA.error));
        const getB = await clientB.rpc("get_quiz_attempt", { p_attempt_id: attemptId });
        const blocked = Boolean(getB.error) || (getB.data as { error?: string } | null)?.error === "NOT_FOUND";
        check("user B tidak bisa membaca attempt kuis A", blocked, errText(getB.error));
        // clean up the attempt (service role bypasses RLS)
        await admin.from("quiz_attempts").delete().eq("id", attemptId);
      } else {
        check("start_quiz_attempt mengembalikan payload dikenal", false, JSON.stringify(payload).slice(0, 160));
      }
    }
    const anonQuiz = await anonClient.rpc("list_quiz_attempts");
    check("anon tidak bisa memanggil list_quiz_attempts", Boolean(anonQuiz.error), errText(anonQuiz.error));
  } finally {
    // Delete disposable users (cascade removes their rows) and any stray test rows.
    for (const id of created) {
      await admin.auth.admin.deleteUser(id).catch(() => undefined);
    }
  }

  const failed = results.filter((r) => !r.pass);
  console.log(`\ntest:rls: ${results.length - failed.length}/${results.length} lolos.`);
  if (failed.length) {
    console.error(`GAGAL: ${failed.map((f) => f.name).join("; ")}`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("test:rls gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
