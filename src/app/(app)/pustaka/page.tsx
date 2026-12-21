import { Suspense } from "react";
import type { Metadata } from "next";
import { PustakaClient } from "@/components/pustaka/pustaka-client";

export const metadata: Metadata = { title: "Pustaka" };

export default function PustakaPage() {
  return (
    <Suspense fallback={null}>
      <PustakaClient />
    </Suspense>
  );
}
