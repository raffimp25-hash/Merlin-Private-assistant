import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { KuisClient, type AttemptListRow } from "@/components/kuis/kuis-client";

export const metadata: Metadata = { title: "Kuis" };
export const dynamic = "force-dynamic";

export default async function KuisPage() {
  const supabase = await createClient();

  // PostgREST caps a single response at 1000 rows, so page through the bank
  // explicitly to get accurate totals for every category.
  async function loadProblemCounts() {
    const counts: Record<string, number> = {};
    let total = 0;
    const pageSize = 1000;
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase
        .from("library_items")
        .select("category")
        .eq("type", "problem")
        .eq("is_active", true)
        .is("deleted_at", null)
        .order("id", { ascending: true })
        .range(from, from + pageSize - 1);
      if (error) {
        console.error("[kuis] gagal menghitung bank soal:", error.message);
        break;
      }
      const rows = (data ?? []) as { category?: string | null }[];
      for (const row of rows) {
        total += 1;
        const key = row.category || "umum";
        counts[key] = (counts[key] ?? 0) + 1;
      }
      if (rows.length < pageSize) break;
    }
    return { counts, total };
  }

  const [attemptsRes, problemCounts] = await Promise.all([
    supabase.rpc("list_quiz_attempts"),
    loadProblemCounts(),
  ]);

  const attempts: AttemptListRow[] = Array.isArray(attemptsRes.data)
    ? (attemptsRes.data as AttemptListRow[]).map((a) => ({
        ...a,
        total_count: Number(a.total_count ?? 0),
        score: a.score == null ? null : Number(a.score),
        correct_count: a.correct_count == null ? null : Number(a.correct_count),
        mode: String(a.mode ?? "tryout"),
        status: String(a.status ?? "submitted"),
      }))
    : [];

  const { counts, total: totalProblems } = problemCounts;

  return <KuisClient initialAttempts={attempts} counts={counts} totalProblems={totalProblems} />;
}
