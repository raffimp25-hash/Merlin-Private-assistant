import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { UUID_RE } from "@/lib/entry-input";
import type { QuizAttemptPayload } from "@/lib/db-types";
import { QuizPlayer } from "@/components/kuis/quiz-player";

export const metadata: Metadata = { title: "Kuis" };
export const dynamic = "force-dynamic";

export default async function KuisAttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_quiz_attempt", { p_attempt_id: id });
  const payload = (data as QuizAttemptPayload | null) ?? null;
  if (payload?.error === "NOT_FOUND") notFound();

  return (
    <QuizPlayer
      attemptId={id}
      initial={payload}
      initialError={error ? "Tidak dapat memuat kuis. Periksa koneksi internetmu lalu coba lagi." : null}
    />
  );
}
