import { Suspense } from "react";
import type { Metadata } from "next";
import { EntryEditor } from "@/components/data/entry-editor";

export const metadata: Metadata = { title: "Ubah bookmark" };

export default async function EditBookmarkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <EntryEditor mode="edit" group="bookmarks" entryId={id} />
    </Suspense>
  );
}
