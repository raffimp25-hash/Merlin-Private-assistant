import type { Metadata } from "next";
import { DataClient } from "@/components/data/data-client";

export const metadata: Metadata = { title: "Data" };

export default function DataPage() {
  return <DataClient />;
}
