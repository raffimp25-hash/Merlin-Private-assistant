import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DataClient } from "@/components/data/data-client";

export const metadata: Metadata = { title: "Data" };

export default async function DataPage({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string | string[] }>;
}) {
  const sp = await searchParams;
  const baru = Array.isArray(sp.baru) ? sp.baru[0] : sp.baru;
  if (baru === "1") redirect("/data/notes/new");
  return <DataClient />;
}
