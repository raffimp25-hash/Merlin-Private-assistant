import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

const PUBLIC_EXACT = new Set(["/login", "/forgot-password", "/reset-password"]);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { response, user } = await updateSession(request);

  if (pathname.startsWith("/auth/")) return response;

  const isPublic = PUBLIC_EXACT.has(pathname);

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    const next = pathname === "/" ? "" : `next=${encodeURIComponent(pathname + search)}`;
    if (next) url.search = next;
    return NextResponse.redirect(url);
  }

  if (user && pathname === "/login") {
    const nextRaw = request.nextUrl.searchParams.get("next");
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // Auth gate excludes PWA assets, offline shell, health probe and API routes
  // (each API route verifies the session itself and answers 401 JSON).
  matcher: [
    "/((?!api/|_next/static|_next/image|offline|sw\\.js|manifest\\.webmanifest|fonts/|katex/|favicon\\.svg|favicon\\.ico|apple-touch-icon\\.png|icon-192\\.png|icon-512\\.png|icon-512-maskable\\.png|og-image\\.png).*)",
  ],
};
