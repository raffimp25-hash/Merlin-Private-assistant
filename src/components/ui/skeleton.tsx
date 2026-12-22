import * as React from "react";
import { cn } from "@/lib/utils";

/** GPU shimmer placeholder (Audit v4 §5): 250ms delay via `.merlin-skeleton`. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn("merlin-skeleton", className)} {...props} />;
}
