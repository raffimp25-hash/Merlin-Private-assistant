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
  Settings,
  WifiOff,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/app-config";
import { createClient } from "@/lib/supabase/client";
import { performLogout } from "@/lib/logout";
import { SideDrawer, Sheet } from "@/components/ui/dialog";
import { ThemeCycleButton, ThemeSegmented } from "@/components/theme-toggle";
import { CommandPalette, CommandTriggerButton } from "@/components/command-palette";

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
  return (raw || "P").toUpperCase();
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
  const [accountOpen, setAccountOpen] = React.useState(false);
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
    setAccountOpen(false);
  }, [pathname]);

  return (
    <div className="relative min-h-dvh bg-transparent text-fg-primary">
      {/* Signature rainbow rule (sky → yellow → pink → teal) pinned above the chrome */}
      <div aria-hidden className="rainbow-line pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" />

      {/* Desktop sidebar ≥1024px — frosted chrome bar, the single owner of the right hairline border */}
      <aside className="glass-bar fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-hairline lg:flex">
        <Link href="/" className="flex h-14 items-center gap-2.5 px-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring">
          <span className="brand-tile grid size-8 place-items-center rounded-xl border-[1.5px] border-bold shadow-pop-sm">
            <CompassMark className="size-[18px]" />
          </span>
          <span className="font-display text-[19px] font-extrabold uppercase leading-none tracking-[-0.03em]">
            {APP_NAME}
            <span className="text-brand">_</span>
          </span>
        </Link>
        <nav aria-label="Navigasi utama" className="flex-1 px-3 py-2">
          <div className="space-y-0.5">
            {NAV.map((item) => (
              <SidebarLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={isNavActive(pathname, item.href)}
              />
            ))}
          </div>
        </nav>
        <div className="px-3 pb-2">
          <SidebarLink href="/pengaturan" label="Pengaturan" icon={Settings} active={isNavActive(pathname, "/pengaturan")} />
        </div>
        <div className="border-t border-hairline p-3">
          <div className="flex items-center gap-2.5 px-1">
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] border-bold bg-accent text-[11px] font-bold text-accent-on"
            >
              {initials}
            </span>
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-fg-muted" title={userEmail}>
              {userEmail}
            </span>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              aria-label="Keluar"
              aria-busy={loggingOut}
              title="Keluar"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-fg-muted outline-none transition-colors duration-150 hover:bg-surface-raised hover:text-danger-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-55"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col lg:pl-[248px]">
        {/* Topbar: hamburger (<lg) + command trigger + offline status + quick theme */}
        {!(fullScreen && pathname !== "/") && (
          <header className="glass-bar sticky top-0 z-30 border-b border-hairline pt-safe lg:pt-0">
            <div className="flex h-14 items-center justify-between gap-2 px-4 lg:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="inline-flex size-10 items-center justify-center rounded-full text-fg-secondary outline-none hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:hidden"
                >
                  <Menu className="size-5" aria-hidden />
                </button>
                <Link href="/" className="flex items-center gap-2 lg:hidden">
                  <span className="brand-tile grid size-8 place-items-center rounded-xl border-[1.5px] border-bold shadow-pop-sm">
                    <CompassMark className="size-4" />
                  </span>
                  <span className="truncate font-display text-[17px] font-extrabold tracking-[-0.02em]">{title}</span>
                </Link>
                <div className="hidden lg:block">
                  <CommandTriggerButton onClick={() => setPaletteOpen(true)} />
                </div>
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Cari catatan, Pustaka, atau perintah"
                  className="glass-chip inline-flex size-10 items-center justify-center rounded-full border-[1.5px] border-hairline text-fg-muted outline-none hover:border-bold hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:hidden"
                >
                  <CommandIcon />
                </button>
              </div>
              <div className="flex items-center gap-1">
                {!online && (
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-notice-bg px-2.5 text-[12px] font-semibold text-notice-fg">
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
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            !selfPadded && !fullScreen && "px-4 pb-8 pt-4 md:px-6 md:pt-5 lg:px-8",
            rootTab && "pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0",
            pathname === "/" && "pb-0",
          )}
        >
          <div
            className={cn(
              "flex w-full flex-1 flex-col",
              !selfPadded && !fullScreen && "mx-auto max-w-5xl",
              pathname === "/" && "min-h-0 flex-1",
            )}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom tab bar: 4 core tabs */}
      {rootTab && (
        <nav
          aria-label="Navigasi bawah"
          className="tabbar glass-bar fixed inset-x-0 bottom-0 z-30 border-t border-hairline pb-[env(safe-area-inset-bottom)] lg:hidden"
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
                  {active && <span className="absolute top-0 h-[3px] w-9 rounded-b-full bg-accent" aria-hidden />}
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
          <Link href="/" className="flex items-center gap-2.5">
            <span className="brand-tile grid size-8 place-items-center rounded-xl border-[1.5px] border-bold shadow-pop-sm">
              <CompassMark className="size-4" />
            </span>
            <span className="font-display text-[18px] font-extrabold uppercase leading-none tracking-[-0.03em]">
              {APP_NAME}
              <span className="text-brand">_</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
            className="inline-flex size-10 items-center justify-center rounded-full text-fg-muted hover:bg-surface-raised hover:text-fg-primary"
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
            <span className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-bold bg-accent text-[11px] font-bold text-accent-on">
              {initials}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-fg-muted" title={userEmail}>
              {userEmail}
            </span>
          </div>
          <div className="mb-3">
            <p className="eyebrow mb-1.5 px-1">Tema</p>
            <ThemeSegmented compact />
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            aria-busy={loggingOut}
            className="flex h-11 w-full items-center gap-3 rounded-full px-3 text-sm font-semibold text-danger-fg hover:bg-danger-bg disabled:opacity-55"
          >
            <LogOut className="size-[18px]" aria-hidden />
            Keluar
          </button>
        </div>
      </SideDrawer>

      {/* Mobile account sheet kept for editor-facing account actions */}
      <Sheet open={accountOpen} onOpenChange={setAccountOpen} title="Akun" description={userEmail}>
        <div className="space-y-2 pb-2">
          <Link
            href="/pengaturan"
            onClick={() => setAccountOpen(false)}
            className="flex h-12 items-center gap-3 rounded-full px-3 text-sm font-semibold hover:bg-surface-raised"
          >
            <Settings className="size-[18px] text-fg-muted" aria-hidden />
            Pengaturan
          </Link>
          <div className="glass-panel rounded-2xl p-3">
            <p className="eyebrow mb-2">Tema</p>
            <ThemeSegmented />
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex h-12 w-full items-center gap-3 rounded-full px-3 text-sm font-semibold text-danger-fg hover:bg-danger-bg"
          >
            <LogOut className="size-[18px]" aria-hidden />
            Keluar
          </button>
        </div>
      </Sheet>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}

function CommandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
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
      onClick={onNavigate}
      className={cn(
        "relative flex items-center gap-2.5 rounded-full border-[1.5px] px-3 text-[13.5px] font-medium outline-none transition-[background-color,border-color,color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none",
        touch ? "h-11" : "h-9",
        active
          ? "border-bold bg-accent font-semibold text-accent-on shadow-pop-sm"
          : "border-transparent text-fg-muted hover:bg-surface-raised hover:text-fg-primary",
      )}
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
      {label}
    </Link>
  );
}

export function CompassMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" fill="none" className={className} aria-hidden>
      <path
        d="M256 98 C260 124 269 132 299 140 C269 148 260 160 256 188 C252 160 243 148 213 140 C243 132 252 124 256 98 Z"
        fill="currentColor"
      />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M107 192 V360 Q107 372 121 375 L185 391 Q228 402 256 407 Q284 402 327 391 L391 375 Q405 372 405 360 V192" />
        <path d="M256 201 L138 166 V350 Q138 372 160 378 Q210 390 256 402" />
        <path d="M256 201 L374 166 V350 Q374 372 352 378 Q302 390 256 402" />
        <path d="M181 220 V322 M181 220 L256 282 L331 220 V322" />
        <path d="M256 282 V402" />
      </g>
    </svg>
  );
}
