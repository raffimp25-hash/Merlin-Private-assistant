/**
 * Validates a `next` redirect target. Only same-origin relative paths are
 * accepted; protocol-relative (`//evil.com`), backslashes and absolute URLs
 * fall back to the provided default.
 */
export function safeNextPath(input: string | null | undefined, fallback = "/"): string {
  if (!input) return fallback;
  const value = input.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || /[\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const base = "http://merlin.local";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    const result = url.pathname + url.search + url.hash;
    // Dot-segment normalisation can surface a protocol-relative path (`/..//evil.com` → `//evil.com`).
    if (!result.startsWith("/") || result.startsWith("//") || result.includes("\\")) return fallback;
    return result;
  } catch {
    return fallback;
  }
}

/** Builds `/login?next=...` only when the path is a non-root internal path. */
export function loginHref(currentPath?: string) {
  if (!currentPath || currentPath === "/") return "/login";
  const safe = safeNextPath(currentPath, "/");
  return safe === "/" ? "/login" : `/login?next=${encodeURIComponent(safe)}`;
}
