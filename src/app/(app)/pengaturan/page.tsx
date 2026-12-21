import type { Metadata } from "next";
import { getSessionUser } from "@/lib/supabase/server";
import { hasGeminiKey } from "@/lib/ai/models";
import { SettingsClient } from "@/components/settings/settings-client";

export const metadata: Metadata = { title: "Pengaturan" };
export const dynamic = "force-dynamic";

export default async function PengaturanPage() {
  const user = await getSessionUser();
  return <SettingsClient userEmail={user?.email ?? ""} hasKey={hasGeminiKey()} />;
}
