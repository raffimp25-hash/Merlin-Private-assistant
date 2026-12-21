"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { applyTheme, getStoredTheme, type ThemePref } from "@/lib/theme";
import { SegmentedControl } from "@/components/ui/segmented-control";

const OPTIONS: { value: ThemePref; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
];

export function ThemeSegmented({ className, compact = false }: { className?: string; compact?: boolean }) {
  const [theme, setTheme] = React.useState<ThemePref>("system");
  React.useEffect(() => {
    // Hydration-safe: localStorage is only readable after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(getStoredTheme());
  }, []);

  function choose(value: ThemePref) {
    setTheme(value);
    applyTheme(value);
  }

  return (
    <SegmentedControl
      ariaLabel="Tema tampilan"
      value={theme}
      onChange={choose}
      options={OPTIONS}
      size="sm"
      className={cn("rounded-full", className)}
      optionClassName={compact ? "min-h-9 px-1.5 text-[12px] [&_svg]:mr-1 [&_svg]:size-3.5" : "min-h-9"}
    />
  );
}

/** Compact cycling button for the topbar. */
export function ThemeCycleButton() {
  const [theme, setTheme] = React.useState<ThemePref>("system");
  React.useEffect(() => {
    // Hydration-safe: localStorage is only readable after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(getStoredTheme());
  }, []);
  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[2];
  const Icon = current.icon;
  function cycle() {
    const next: ThemePref = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
    applyTheme(next);
  }
  return (
    <button
      type="button"
      onClick={cycle}
      title={`Tema: ${current.label} (klik untuk ganti)`}
      aria-label={`Tema ${current.label}. Klik untuk mengganti tema.`}
      className="inline-flex h-9 items-center gap-2 rounded-full border-[1.5px] border-transparent px-2.5 text-[13px] font-semibold text-fg-muted outline-none transition-colors duration-150 ease-out hover:border-hairline hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
    >
      <Icon className="size-[18px]" aria-hidden />
      <span className="hidden xl:inline">{current.label}</span>
    </button>
  );
}
