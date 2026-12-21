import { Suspense } from "react";
import type { Metadata } from "next";
import { EntryEditor } from "@/components/data/entry-editor";

export const metadata: Metadata = { title: "Bookmark baru" };

export default function NewBookmarkPage() {
  return (
    <Suspense fallback={null}>
      <EntryEditor mode="create" group="bookmarks" />
    </Suspense>
  );
}
