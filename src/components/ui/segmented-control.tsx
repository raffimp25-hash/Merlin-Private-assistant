"use client";

import * as React from "react";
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

/**
 * Accessible radio-group segmented control following the WAI-ARIA radio pattern
 * (roving tabindex + arrow keys).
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
      className={cn("grid gap-1 rounded-full border-[1.5px] border-bold bg-inset p-1 backdrop-blur-md", className)}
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
              "inline-flex items-center justify-center rounded-full border-[1.5px] border-transparent font-medium text-fg-muted outline-none transition-[background-color,border-color,color,box-shadow] duration-150 ease-out hover:bg-surface-raised/60 hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
              size === "sm" ? "min-h-8 px-2.5 text-[13px]" : "min-h-10 px-3 text-sm",
              active && "border-bold bg-accent font-semibold text-accent-on shadow-pop-sm hover:bg-accent hover:text-accent-on",
              optionClassName,
            )}
          >
            {Icon && (showIconWhen === "always" || active) ? (
              <Icon className="mr-1.5 size-4 shrink-0" aria-hidden />
            ) : null}
            <span className="truncate">{opt.label}</span>
            {opt.description ? <span className="sr-only"> — {opt.description}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
