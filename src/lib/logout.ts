"use client";

import { broadcastLogout, purgeLocalPersonalData } from "./offline";

/** Explicit logout: wipes personal local data (keeps static caches) and signs out everywhere. */
export async function performLogout(signOut: () => Promise<unknown>) {
  try {
    await purgeLocalPersonalData();
  } catch {
    // best effort
  }
  broadcastLogout();
  try {
    await signOut();
  } catch {
    // ignore
  }
  window.location.href = "/login";
}
