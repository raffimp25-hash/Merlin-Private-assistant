"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AUTH_CHANNEL } from "@/lib/offline";
import { applyGlass, applyTheme, getStoredGlass, getStoredTheme } from "@/lib/theme";

/** Re-applies the manual theme-color override after every App Router navigation. */
function ThemeRouteSync() {
  const pathname = usePathname();
  React.useEffect(() => {
    applyTheme(getStoredTheme(), false);
    applyGlass(getStoredGlass(), false);
  }, [pathname]);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const pref = getStoredTheme();
      if (pref === "system") applyTheme("system", false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return null;
}

/** Keeps other tabs in sync after an explicit logout. */
function AuthChannelListener() {
  const router = useRouter();
  React.useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel(AUTH_CHANNEL);
    ch.onmessage = (ev) => {
      if (ev.data?.type === "logout") {
        // Hard navigation so all client caches are dropped.
        window.location.replace("/login");
      }
    };
    return () => ch.close();
  }, [router]);
  return null;
}

/** Registers the service worker in production only; cleans up in dev. */
function PwaRegister() {
  React.useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => undefined);
      if ("caches" in window) {
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => undefined);
      }
      return;
    }
    const build = process.env.NEXT_PUBLIC_BUILD_ID || "v1";
    navigator.serviceWorker.register(`/sw.js?v=${encodeURIComponent(build)}`, { scope: "/" }).catch(() => undefined);
  }, []);
  return null;
}

export function ClientEffects() {
  return (
    <>
      <ThemeRouteSync />
      <AuthChannelListener />
      <PwaRegister />
    </>
  );
}
