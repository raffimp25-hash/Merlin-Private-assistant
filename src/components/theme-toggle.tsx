"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  applyGlass,
  applyTheme,
  getStoredGlass,
  getStoredTheme,
  type GlassPref,
  type ThemePref,
} from "@/lib/theme";
import { SegmentedControl } from "@/components/ui/segmented-control";

const GLASS_OPTIONS: { value: GlassPref; label: string }[] = [
  { value: "auto", label: "Otomatis" },
  { value: "regular", label: "Regular" },
  { value: "tinted", label: "Tinted" },
  { value: "solid", label: "Solid" },
];

/** Mode Kaca (Audit v4 §3): Otomatis / Regular / Tinted / Solid. */
export function GlassSegmented({ className, onSaved }: { className?: string; onSaved?: () => void }) {
  const [glass, setGlass] = React.useState<GlassPref>("auto");
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGlass(getStoredGlass());
  }, []);
  function choose(value: GlassPref) {
    setGlass(value);
    applyGlass(value);
    onSaved?.();
  }
  return (
    <SegmentedControl
      ariaLabel="Mode kaca"
      value={glass}
      onChange={choose}
      options={GLASS_OPTIONS}
      size="sm"
      className={cn(className)}
      optionClassName="px-1.5 text-[12px]"
    />
  );
}


const OPTIONS: { value: ThemePref; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
];

export function ThemeSegmented({
  className,
  compact = false,
  onSaved,
}: {
  className?: string;
  compact?: boolean;
  onSaved?: () => void;
}) {
  const [theme, setTheme] = React.useState<ThemePref>("light");
  React.useEffect(() => {
    // Hydration-safe: localStorage is only readable after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(getStoredTheme());
  }, []);

  function choose(value: ThemePref) {
    setTheme(value);
    applyTheme(value);
    onSaved?.();
  }

  return (
    <SegmentedControl
      ariaLabel="Tema tampilan"
      value={theme}
      onChange={choose}
      options={OPTIONS}
      size="sm"
      className={cn(className)}
      optionClassName={compact ? "min-h-11 px-1 text-[12px] [&_svg]:mr-1 [&_svg]:size-3.5" : "min-h-11"}
    />
  );
}

/** Compact cycling button for the topbar. */
export function ThemeCycleButton() {
  const [theme, setTheme] = React.useState<ThemePref>("light");
  React.useEffect(() => {
    // Hydration-safe: localStorage is only readable after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(getStoredTheme());
  }, []);
  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[0];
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
      className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-fg-muted outline-none transition-colors duration-150 ease-out hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
    >
      <Icon className="size-[18px]" aria-hidden />
      <span className="hidden xl:inline">{current.label}</span>
    </button>
  );
}
