"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ListChecks,
  Library,
  LogOut,
  Menu,
  MessageCircle,
  NotebookPen,
  Search,
  Settings,
  WifiOff,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/app-config";
import { createClient } from "@/lib/supabase/client";
import { performLogout } from "@/lib/logout";
import { SideDrawer } from "@/components/ui/dialog";
import { ThemeCycleButton, ThemeSegmented } from "@/components/theme-toggle";
import { CommandPalette, CommandTriggerButton } from "@/components/command-palette";
import { MerlinMark } from "@/components/merlin-mark";

const ROOT_TABS = ["/", "/pustaka", "/kuis", "/data"] as const;

const NAV = [
  { href: "/", label: "Asisten", icon: MessageCircle },
  { href: "/pustaka", label: "Pustaka", icon: Library },
  { href: "/kuis", label: "Kuis", icon: ListChecks },
  { href: "/data", label: "Data", icon: NotebookPen },
] as const;

const TITLES: Record<string, string> = {
  "/": "Asisten",
  "/pustaka": "Pustaka",
  "/kuis": "Kuis",
  "/data": "Data",
  "/cari": "Cari",
  "/pengaturan": "Pengaturan",
};

const SELF_PADDED = new Set(["/", "/pustaka", "/kuis", "/data", "/pengaturan"]);

function isRootTab(pathname: string) {
  return (ROOT_TABS as readonly string[]).includes(pathname);
}

function isFullScreen(pathname: string) {
  return /^\/data\/(notes|bookmarks)\//.test(pathname) || /^\/kuis\/[^/]+/.test(pathname);
}

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

function initialsFor(email: string) {
  const local = email.split("@")[0] ?? "";
  const parts = local.split(/[._-]+/).filter(Boolean);
  const raw = parts.length >= 2 ? parts[0][0] + parts[1][0] : local.slice(0, 2);
  return (raw || "M").toUpperCase();
}

function useOnline() {
  const [online, setOnline] = React.useState(true);
  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

/** Tracks the on-screen keyboard via visualViewport (immune to pinch-zoom & missing blur events). */
function useVisualKeyboard() {
  React.useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (Math.abs(vv.scale - 1) > 0.01) return; // pinch-zoom, not a keyboard
        const kb = window.innerHeight - (vv.height + vv.offsetTop);
        if (kb > 120) {
          root.style.setProperty("--kb-offset", `${Math.round(kb)}px`);
          root.classList.add("kb-open");
        } else {
          root.style.setProperty("--kb-offset", "0px");
          root.classList.remove("kb-open");
        }
      });
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("orientationchange", update);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("orientationchange", update);
      root.style.removeProperty("--kb-offset");
      root.classList.remove("kb-open");
    };
  }, []);
}

export function AppShell({ userEmail, children }: { userEmail: string; children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const online = useOnline();
  useVisualKeyboard();

  const rootTab = isRootTab(pathname);
  const fullScreen = isFullScreen(pathname);
  const selfPadded = SELF_PADDED.has(pathname);
  const initials = initialsFor(userEmail);

  const title =
    TITLES[pathname] ??
    (pathname.startsWith("/pustaka")
      ? "Pustaka"
      : pathname.startsWith("/kuis")
        ? "Kuis"
        : pathname.startsWith("/data")
          ? "Data"
          : pathname.startsWith("/cari")
            ? "Cari"
            : APP_NAME);

  async function logout() {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await performLogout(() => supabase.auth.signOut());
    } finally {
      setLoggingOut(false);
    }
  }

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close transient nav surfaces on route change.
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <div className="relative min-h-dvh bg-canvas text-fg-primary">
      <a
        href="#konten-utama"
        className="sr-only z-[100] rounded-lg bg-brand-btn px-4 py-2.5 text-sm font-semibold text-brand-btn-on shadow-overlay outline-none focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Loncat ke konten utama
      </a>

      {/* Left chrome: 64px icon rail at tablet, 240px sidebar at ≥1024, 248px at ≥1440 */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-16 flex-col border-r border-hairline bg-chrome md:flex lg:w-60 xl:w-[248px]">
        <Link
          href="/"
          aria-label={`${APP_NAME} — beranda`}
          className="flex h-14 shrink-0 items-center justify-center gap-2.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring lg:justify-start lg:px-4"
        >
          <MerlinMark className="size-8 shrink-0" />
          <span className="hidden font-display text-[22px] font-semibold leading-none tracking-[-0.01em] lg:inline">
            {APP_NAME}
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex-1 space-y-0.5 px-2 py-2 lg:px-3">
          {NAV.map((item) => (
            <SidebarLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavActive(pathname, item.href)}
            />
          ))}
        </nav>

        <div className="px-2 pb-1 lg:px-3">
          <SidebarLink
            href="/pengaturan"
            label="Pengaturan"
            icon={Settings}
            active={isNavActive(pathname, "/pengaturan")}
          />
        </div>

        <div className="border-t border-hairline p-2 lg:p-3">
          <div className="flex flex-col items-center gap-1 lg:flex-row lg:gap-2.5 lg:px-1">
            <span
              aria-hidden
              title={userEmail}
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-[11px] font-bold text-brand-on"
            >
              {initials}
            </span>
            <span className="hidden min-w-0 flex-1 truncate text-[12.5px] text-fg-muted lg:block" title={userEmail}>
              {userEmail}
            </span>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              aria-label="Keluar"
              aria-busy={loggingOut}
              title="Keluar"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-fg-muted outline-none transition-colors duration-150 hover:bg-surface-raised hover:text-danger-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-55"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col md:pl-16 lg:pl-60 xl:pl-[248px]">
        {/* Topbar: hamburger (<md) + command trigger + offline status + quick theme */}
        {!(fullScreen && pathname !== "/") && (
          <header className="sticky top-0 z-30 border-b border-hairline bg-canvas pt-safe">
            <div className="flex h-14 items-center justify-between gap-2 px-4 md:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="inline-flex size-11 items-center justify-center rounded-lg text-fg-secondary outline-none hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
                >
                  <Menu className="size-5" aria-hidden />
                </button>
                <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2 md:hidden">
                  <MerlinMark className="size-7 shrink-0" />
                  <span className="truncate font-display text-[19px] font-semibold leading-none tracking-[-0.01em]">
                    {title}
                  </span>
                </Link>
                <div className="hidden min-w-0 md:block">
                  <CommandTriggerButton onClick={() => setPaletteOpen(true)} />
                </div>
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Cari catatan, Pustaka, atau perintah"
                  className="inline-flex size-11 items-center justify-center rounded-lg border border-hairline bg-surface text-fg-muted outline-none hover:border-border-control hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
                >
                  <Search className="size-[18px]" aria-hidden />
                </button>
              </div>
              <div className="flex items-center gap-1">
                {!online && (
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-md bg-notice-bg px-2.5 text-[12px] font-semibold text-notice-fg">
                    <WifiOff className="size-3.5" aria-hidden />
                    Mode luring
                  </span>
                )}
                <ThemeCycleButton />
              </div>
            </div>
          </header>
        )}

        <main
          id="konten-utama"
          tabIndex={-1}
          className={cn(
            "flex min-h-0 flex-1 flex-col outline-none",
            !selfPadded && !fullScreen && "px-4 pb-8 pt-5 md:px-8 md:pt-6",
            rootTab && "pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0",
            pathname === "/" && "pb-0",
          )}
        >
          <div
            className={cn(
              "flex min-h-0 w-full flex-1 flex-col",
              !selfPadded && !fullScreen && "mx-auto max-w-5xl",
              pathname === "/" && "min-h-0 flex-1",
            )}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom tab bar: 4 core tabs (<768px) */}
      {rootTab && (
        <nav
          aria-label="Navigasi bawah"
          className="tabbar fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-chrome pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <div className="flex h-16 items-stretch">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring",
                    active ? "font-semibold text-accent-link" : "font-medium text-fg-muted",
                  )}
                >
                  {active && <span className="absolute top-0 h-0.5 w-9 rounded-b-full bg-brand" aria-hidden />}
                  <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Mobile navigation drawer */}
      <SideDrawer open={drawerOpen} onOpenChange={setDrawerOpen} title="Navigasi">
        <div className="flex h-14 items-center justify-between border-b border-hairline px-4">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setDrawerOpen(false)}>
            <MerlinMark className="size-8" />
            <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.01em]">{APP_NAME}</span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
            className="inline-flex size-11 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-raised hover:text-fg-primary"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <nav aria-label="Navigasi utama" className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map((item) => (
            <SidebarLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavActive(pathname, item.href)}
              touch
              onNavigate={() => setDrawerOpen(false)}
            />
          ))}
          <div className="my-2 h-px bg-hairline" />
          <SidebarLink
            href="/pengaturan"
            label="Pengaturan"
            icon={Settings}
            active={isNavActive(pathname, "/pengaturan")}
            touch
            onNavigate={() => setDrawerOpen(false)}
          />
        </nav>
        <div className="border-t border-hairline p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-[11px] font-bold text-brand-on">
              {initials}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-fg-muted" title={userEmail}>
              {userEmail}
            </span>
          </div>
          <div className="mb-3">
            <p className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Tema</p>
            <ThemeSegmented compact />
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            aria-busy={loggingOut}
            className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-danger-fg hover:bg-danger-bg disabled:opacity-55"
          >
            <LogOut className="size-[18px]" aria-hidden />
            Keluar
          </button>
        </div>
      </SideDrawer>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}

function SidebarLink({
  href,
  label,
  icon: Icon,
  active,
  touch = false,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  active: boolean;
  touch?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      title={label}
      onClick={onNavigate}
      className={cn(
        "relative flex items-center gap-2.5 rounded-lg px-3 text-[13.5px] font-medium outline-none transition-[background-color,color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none",
        touch ? "h-11" : "h-11 justify-center lg:justify-start",
        active
          ? "bg-accent-soft font-semibold text-accent-link"
          : "text-fg-muted hover:bg-surface-raised hover:text-fg-primary",
      )}
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
      <span className={cn(touch ? "truncate" : "hidden truncate lg:inline")}>{label}</span>
    </Link>
  );
}
