"use client";

import * as React from "react";
import { PanelRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageWorkspaceProps {
  children: React.ReactNode;
  /** Right-hand panel content (e.g. chat history, quick preview, collection summary). */
  panel?: React.ReactNode;
  /** Accessible name for the right panel, e.g. "Riwayat obrolan". */
  panelLabel?: string;
  /** Overlay drawer state for <1280px (the panel itself is static at xl+). */
  panelOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  className?: string;
}

/**
 * 3-column workspace body: fluid center + right panel (288px, 304px ≥1536px).
 * The right panel is static at ≥1280px and an overlay drawer below that.
 */
export function PageWorkspace({
  children,
  panel,
  panelLabel = "Panel samping",
  panelOpen,
  onPanelOpenChange,
  className,
}: PageWorkspaceProps) {
  React.useEffect(() => {
    if (!panelOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onPanelOpenChange(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen, onPanelOpenChange]);

  return (
    <div className={cn("flex min-h-0 flex-1", className)}>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>

      {panel ? (
        <>
          <aside
            aria-label={panelLabel}
            className="sticky top-0 hidden h-[calc(100dvh-3.5rem)] w-[288px] shrink-0 flex-col overflow-y-auto border-l border-hairline bg-panel-right xl:flex 2xl:w-[304px]"
          >
            {panel}
          </aside>

          {panelOpen ? (
            <div className="fixed inset-0 z-50 xl:hidden">
              <button
                type="button"
                aria-label="Tutup panel samping"
                onClick={() => onPanelOpenChange(false)}
                className="absolute inset-0 bg-[var(--scrim)]"
              />
              <aside
                role="dialog"
                aria-modal="true"
                aria-label={panelLabel}
                className="absolute inset-x-0 bottom-0 flex max-h-[84dvh] flex-col overflow-hidden rounded-t-2xl border-t border-hairline bg-surface-overlay pb-[env(safe-area-inset-bottom)] shadow-overlay data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-200"
              >
                <div className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-hairline-strong" aria-hidden />
                <div className="flex h-12 shrink-0 items-center justify-between border-b border-hairline pl-4 pr-1.5">
                  <span className="truncate text-[13.5px] font-semibold text-fg-primary">{panelLabel}</span>
                  <button
                    type="button"
                    onClick={() => onPanelOpenChange(false)}
                    aria-label="Tutup panel samping"
                    className="inline-flex size-11 items-center justify-center rounded-lg text-fg-muted outline-none hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <X className="size-5" aria-hidden />
                  </button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">{panel}</div>
              </aside>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/** Toggle for the right panel below 1280px; hidden when the panel is static. */
export function PanelToggleButton({
  open,
  onToggle,
  label = "Panel samping",
  className,
}: {
  open: boolean;
  onToggle: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? `Tutup ${label.toLowerCase()}` : `Buka ${label.toLowerCase()}`}
      title={label}
      className={cn(
        "inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border-control bg-surface px-3 text-[13px] font-medium text-fg-secondary outline-none transition-colors duration-150 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring xl:hidden",
        className,
      )}
    >
      <PanelRight className="size-4" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

/** Shared heading block for right-panel sections. */
export function PanelSection({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("px-4 py-4", className)}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="text-[12.5px] font-semibold tracking-[-0.005em] text-fg-subtle">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
