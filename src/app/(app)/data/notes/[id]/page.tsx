import { Suspense } from "react";
import type { Metadata } from "next";
import { EntryEditor } from "@/components/data/entry-editor";

export const metadata: Metadata = { title: "Ubah catatan" };

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <EntryEditor mode="edit" group="notes" entryId={id} />
    </Suspense>
  );
}
