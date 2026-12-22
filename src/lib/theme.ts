"use client";

import { THEME_KEY, LEGACY_THEME_KEY } from "./offline";

export type ThemePref = "light" | "dark" | "system";
export type ReadingPref = "serif" | "sans";
export type GlassPref = "auto" | "regular" | "tinted" | "solid";

export const READING_KEY = "merlin:reading";
export const GLASS_KEY = "merlin:glass";

export const THEME_COLOR = { light: "#FAF8F5", dark: "#141210" } as const;

function parseTheme(raw: string | null): ThemePref | null {
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as string;
    if (parsed === "light" || parsed === "dark" || parsed === "system") return parsed;
  } catch {
    // ignore malformed values
  }
  return null;
}

/** Reads `merlin:theme`, falling back to the legacy `pandu:theme`, then the light default. */
export function getStoredTheme(): ThemePref {
  if (typeof window === "undefined") return "light";
  try {
    const current = parseTheme(window.localStorage.getItem(THEME_KEY));
    if (current) return current;
    const legacy = parseTheme(window.localStorage.getItem(LEGACY_THEME_KEY));
    if (legacy) {
      // One-time migration: keep the preference, drop the legacy key.
      try {
        window.localStorage.setItem(THEME_KEY, legacy);
        window.localStorage.removeItem(LEGACY_THEME_KEY);
      } catch {
        // ignore storage failures
      }
      return legacy;
    }
  } catch {
    // ignore
  }
  return "light";
}

export function systemPrefersDark() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveDark(theme: ThemePref) {
  return theme === "dark" || (theme === "system" && systemPrefersDark());
}

/**
 * Updates the existing `<meta name="theme-color">` tags in place (adding new
 * tags loses to the original media-scoped tags in Safari/Chrome). Must be
 * re-applied after route changes because App Router may reconcile metadata.
 */
export function applyThemeColor(theme: ThemePref) {
  if (typeof document === "undefined") return;
  const metas = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
  if (metas.length === 0) return;
  if (theme === "system") {
    metas.forEach((el, i) => {
      el.setAttribute("media", i === 0 ? "(prefers-color-scheme: light)" : "(prefers-color-scheme: dark)");
      el.setAttribute("content", i === 0 ? THEME_COLOR.light : THEME_COLOR.dark);
    });
    return;
  }
  metas.forEach((el, i) => {
    el.setAttribute("content", theme === "dark" ? THEME_COLOR.dark : THEME_COLOR.light);
    el.setAttribute("media", i === 0 ? "all" : "not all");
  });
}

export function applyTheme(theme: ThemePref, persist = true) {
  if (typeof document === "undefined") return;
  const dark = resolveDark(theme);
  const resolved = dark ? "dark" : "light";
  document.documentElement.classList.toggle("dark", dark);
  // data-theme carries the RESOLVED theme so CSS `[data-theme="dark"]` works in system mode too.
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePref = theme;
  document.documentElement.style.colorScheme = resolved;
  if (persist) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
      window.localStorage.removeItem(LEGACY_THEME_KEY);
    } catch {
      // ignore
    }
  }
  applyThemeColor(theme);
}

export function getStoredReading(): ReadingPref {
  if (typeof window === "undefined") return "serif";
  try {
    return window.localStorage.getItem(READING_KEY) === "sans" ? "sans" : "serif";
  } catch {
    return "serif";
  }
}

export function getStoredGlass(): GlassPref {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(GLASS_KEY);
    if (raw === "regular" || raw === "tinted" || raw === "solid" || raw === "auto") return raw;
  } catch {
    // ignore
  }
  return "auto";
}

/** Mode Kaca manual: regular (default), tinted (88%), solid (tanpa blur). */
export function applyGlass(pref: GlassPref, persist = true) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (pref === "tinted" || pref === "solid") root.dataset.glassMode = pref;
  else root.dataset.glassMode = "regular";
  if (persist) {
    try {
      window.localStorage.setItem(GLASS_KEY, pref);
    } catch {
      // ignore
    }
  }
}

/** Long-form reading font preference: Literata (serif, default) or Inter (sans). */
export function applyReading(pref: ReadingPref, persist = true) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.reading = pref;
  if (persist) {
    try {
      window.localStorage.setItem(READING_KEY, pref);
    } catch {
      // ignore
    }
  }
}
