import { Suspense } from "react";
import type { Metadata } from "next";
import { PustakaClient } from "@/components/pustaka/pustaka-client";
import PustakaLoading from "./loading";

export const metadata: Metadata = { title: "Pustaka" };

export default function PustakaPage() {
  return (
    <Suspense fallback={<PustakaLoading />}>
      <PustakaClient />
    </Suspense>
  );
}
