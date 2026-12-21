"use client";

import * as React from "react";
import { ChevronDown, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface NoticeBarProps {
  children: React.ReactNode;
  /** Diagnostic/admin text revealed by the "Detail" toggle. */
  detail?: React.ReactNode;
  tone?: "notice" | "info" | "danger";
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
  id?: string;
}

const TONE: Record<NonNullable<NoticeBarProps["tone"]>, string> = {
  notice: "bg-notice-bg text-notice-fg border-notice-fg/30",
  info: "bg-info-bg text-info-fg border-info-fg/30",
  danger: "bg-danger-bg text-danger-fg border-danger-fg/30",
};

/** Compact inline notice (~40px) with an optional collapsible detail block. */
export function NoticeBar({ children, detail, tone = "notice", icon: Icon = Info, className, id }: NoticeBarProps) {
  const [open, setOpen] = React.useState(false);
  const detailId = React.useId();
  const baseId = id ?? detailId;
  return (
    <div
      role="status"
      className={cn("rounded-xl border px-3 py-2 text-[13px] leading-snug backdrop-blur-md", TONE[tone], className)}
    >
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{children}</span>
            {detail ? (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={`${baseId}-detail`}
                className="inline-flex items-center gap-0.5 rounded-sm font-medium underline decoration-current/40 underline-offset-2 outline-none hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                Detail
                <ChevronDown
                  className={cn("size-3.5 transition-transform duration-150 ease-out motion-reduce:transition-none", open && "rotate-180")}
                  aria-hidden
                />
              </button>
            ) : null}
          </div>
          {detail ? (
            <div
              id={`${baseId}-detail`}
              hidden={!open}
              className="mt-1.5 text-[12px] leading-relaxed opacity-90"
            >
              {detail}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
