"use client";

import * as React from "react";
import { m } from "motion/react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
  className?: string;
  optionClassName?: string;
  size?: "sm" | "md";
  showIconWhen?: "always" | "active";
}

const PILL_SPRING = { type: "spring" as const, visualDuration: 0.3, bounce: 0.12 };

/**
 * Accessible radio-group segmented control following the WAI-ARIA radio pattern
 * (roving tabindex + arrow keys) with a single sliding glass pill (layoutId).
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  optionClassName,
  size = "md",
  showIconWhen = "always",
}: SegmentedControlProps<T>) {
  const refs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const groupId = React.useId();

  function focusIndex(i: number) {
    const next = (i + options.length) % options.length;
    const target = options[next];
    onChange(target.value);
    refs.current[next]?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      focusIndex(idx + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      focusIndex(idx - 1);
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn("grid gap-0.5 rounded-lg border border-hairline bg-surface-raised p-1", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt, i) => {
        const Icon = opt.icon;
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "relative isolate inline-flex items-center justify-center rounded-md border border-transparent font-medium outline-none transition-[color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
              size === "sm" ? "min-h-11 px-2.5 text-[13px]" : "min-h-11 px-3 text-sm",
              active ? "font-semibold text-fg-primary" : "text-fg-muted hover:text-fg-primary",
              optionClassName,
            )}
          >
            {active && (
              <m.span
                layoutId={groupId}
                transition={PILL_SPRING}
                aria-hidden
                className="absolute inset-0 -z-10 rounded-md border border-hairline bg-surface shadow-card-sm"
              />
            )}
            <span className="relative inline-flex min-w-0 items-center justify-center">
              {Icon && (showIconWhen === "always" || active) ? (
                <Icon
                  className={cn("mr-1.5 size-4 shrink-0", active && "text-accent-link")}
                  aria-hidden
                />
              ) : null}
              <span className="truncate">{opt.label}</span>
              {opt.description ? <span className="sr-only"> — {opt.description}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
