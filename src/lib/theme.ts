"use client";

import { THEME_KEY } from "./offline";

export type ThemePref = "light" | "dark" | "system";

export const THEME_COLOR = { light: "#F7F8FA", dark: "#090A0D" } as const;

export function getStoredTheme(): ThemePref {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
    // The bootstrap script stores the value unquoted; tolerate JSON quotes too.
    const parsed = raw ? (JSON.parse(raw) as string) : null;
    if (parsed === "light" || parsed === "dark" || parsed === "system") return parsed;
  } catch {
    // ignore
  }
  return "system";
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
    } catch {
      // ignore
    }
  }
  applyThemeColor(theme);
}
