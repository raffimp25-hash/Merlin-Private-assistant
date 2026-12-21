import { Suspense } from "react";
import type { Metadata } from "next";
import { EntryEditor } from "@/components/data/entry-editor";

export const metadata: Metadata = { title: "Catatan baru" };

export default function NewNotePage() {
  return (
    <Suspense fallback={null}>
      <EntryEditor mode="create" group="notes" />
    </Suspense>
  );
}
