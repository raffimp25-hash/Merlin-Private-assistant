"use client";

import * as React from "react";
import { m } from "motion/react";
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

/** Editorial pill tabs with a shared sliding indicator and horizontal scroll on narrow screens. */
export function UnderlineTabs<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: UnderlineTabsProps<T>) {
  const groupId = React.useId();
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "no-scrollbar mask-fade-x -mb-px flex min-w-0 snap-x snap-proximity items-center gap-1 overflow-x-auto border-b border-hairline py-1",
        className,
      )}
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
              "relative inline-flex h-11 shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium outline-none transition-[color,scale] duration-150 ease-out active:scale-[0.97] hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none",
              active ? "font-semibold text-accent-link" : "text-fg-muted",
            )}
          >
            {active ? (
              <m.span
                layoutId={`tab-pill-${groupId}`}
                className="absolute inset-0 rounded-lg bg-accent-soft"
                transition={{ type: "spring", visualDuration: 0.3, bounce: 0.12 }}
                aria-hidden
              />
            ) : null}
            <span className="relative z-[1]">{opt.label}</span>
            {opt.count != null ? (
              <span
                className={cn(
                  "relative z-[1] rounded px-1.5 py-px text-[11px] font-semibold tabular-nums",
                  active ? "bg-surface/70 text-accent-link" : "text-fg-subtle",
                )}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
