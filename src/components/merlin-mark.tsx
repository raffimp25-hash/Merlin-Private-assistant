import * as React from "react";
import { cn } from "@/lib/utils";

const STAR =
  "M256 98 C260 124 269 132 299 140 C269 148 260 160 256 188 C252 160 243 148 213 140 C243 132 252 124 256 98 Z";

export const MERLIN_BOOK_PATHS = [
  "M107 192 V360 Q107 372 121 375 L185 391 Q228 402 256 407 Q284 402 327 391 L391 375 Q405 372 405 360 V192",
  "M256 201 L138 166 V350 Q138 372 160 378 Q210 390 256 402",
  "M256 201 L374 166 V350 Q374 372 352 378 Q302 390 256 402",
  "M181 220 V322 M181 220 L256 282 L331 220 V322",
  "M256 282 V402",
];

/**
 * Merlin brand mark: violet squircle with the book-M and star glyph.
 * Violet is #6D28D9 in light mode and #7C3AED in the dark companion (via --merlin-logo).
 */
export function MerlinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={cn("size-8 shrink-0", className)} aria-hidden focusable="false">
      <rect width="512" height="512" rx="112" fill="var(--merlin-logo, #6D28D9)" />
      <g transform="translate(256 252) scale(0.86) translate(-256 -252)">
        <path d={STAR} fill="#FFFFFF" />
        <g fill="none" stroke="#FFFFFF" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round">
          {MERLIN_BOOK_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/** Merlin wordmark: display serif "Merlin" next to the mark. */
export function MerlinBrand({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <MerlinMark className={cn("size-8", markClassName)} />
      <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.01em] text-fg-primary">
        Merlin
      </span>
    </span>
  );
}
