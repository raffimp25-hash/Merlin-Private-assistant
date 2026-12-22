"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterRailOption {
  value: string;
  label: string;
}

interface FilterRailProps {
  options: FilterRailOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Single-row horizontally scrollable filter chips with edge fade, scroll padding,
 * and desktop arrow controls for mouse users.
 */
export function FilterRail({ options, value, onChange, ariaLabel, className }: FilterRailProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = React.useState(false);
  const [canRight, setCanRight] = React.useState(false);

  const update = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 2);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  React.useEffect(() => {
    update();
    const el = scrollerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, options.length]);

  function scrollBy(delta: number) {
    scrollerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scrollerRef}
        onScroll={update}
        role="region"
        aria-label={ariaLabel}
        tabIndex={-1}
        className="no-scrollbar mask-fade-x flex snap-x snap-proximity items-center gap-1.5 overflow-x-auto py-0.5 [scroll-padding-inline:24px] scroll-px-6"
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                "inline-flex h-11 shrink-0 snap-start items-center whitespace-nowrap rounded-lg border px-3 text-[13px] font-medium outline-none transition-[background-color,border-color,color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
                active
                  ? "border-brand bg-brand-btn font-semibold text-brand-btn-on"
                  : "border-hairline bg-surface text-fg-secondary hover:border-border-control hover:text-fg-primary",
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-label="Geser kategori ke kiri"
        onClick={() => scrollBy(-240)}
        disabled={!canLeft}
        className="absolute inset-y-0 left-0 hidden min-w-11 items-center justify-center bg-gradient-to-r from-canvas via-canvas/90 to-transparent text-fg-muted transition-opacity duration-150 hover:text-fg-primary disabled:pointer-events-none disabled:opacity-0 md:flex"
      >
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Geser kategori ke kanan"
        onClick={() => scrollBy(240)}
        disabled={!canRight}
        className="absolute inset-y-0 right-0 hidden min-w-11 items-center justify-center bg-gradient-to-l from-canvas via-canvas/90 to-transparent text-fg-muted transition-opacity duration-150 hover:text-fg-primary disabled:pointer-events-none disabled:opacity-0 md:flex"
      >
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </div>
  );
}
