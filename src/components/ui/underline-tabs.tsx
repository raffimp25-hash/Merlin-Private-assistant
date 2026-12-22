"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface UnderlineTabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface UnderlineTabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: UnderlineTabOption<T>[];
  ariaLabel: string;
  className?: string;
}

/** Editorial underline tabs with a 2px brand active bar and horizontal scroll on narrow screens. */
export function UnderlineTabs<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: UnderlineTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("no-scrollbar -mb-px flex min-w-0 items-center gap-1 overflow-x-auto border-b border-hairline", className)}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-sm font-medium outline-none transition-colors duration-150 ease-out hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none",
              active ? "font-semibold text-fg-primary" : "text-fg-muted",
            )}
          >
            {opt.label}
            {opt.count != null ? (
              <span
                className={cn(
                  "rounded px-1.5 py-px text-[11px] font-semibold tabular-nums",
                  active ? "bg-accent-soft text-accent-link" : "text-fg-subtle",
                )}
              >
                {opt.count}
              </span>
            ) : null}
            {active ? <span aria-hidden className="absolute inset-x-2 -bottom-px h-0.5 bg-brand" /> : null}
          </button>
        );
      })}
    </div>
  );
}
