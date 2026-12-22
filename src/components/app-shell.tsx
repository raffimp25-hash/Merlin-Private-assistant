"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { m } from "motion/react";
import {
  ChevronDown,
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
import { ConfirmDialog, SideDrawer } from "@/components/ui/dialog";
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

const TAB_PILL_SPRING = { type: "spring" as const, visualDuration: 0.3, bounce: 0.12 };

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

function nameFor(email: string, displayName?: string | null) {
  if (displayName && displayName.trim()) return displayName.trim();
  const local = (email.split("@")[0] ?? "").replace(/[._-]+/g, " ").trim();
  if (!local) return "Pengguna";
  return local.charAt(0).toUpperCase() + local.slice(1);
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

export function AppShell({
  userEmail,
  displayName = null,
  children,
}: {
  userEmail: string;
  displayName?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [logoutOpen, setLogoutOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const online = useOnline();
  useVisualKeyboard();

  const rootTab = isRootTab(pathname);
  const fullScreen = isFullScreen(pathname);
  const selfPadded = SELF_PADDED.has(pathname);
  const initials = initialsFor(userEmail);
  const userName = nameFor(userEmail, displayName);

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
    <div className="relative min-h-dvh text-fg-primary">
      <a
        href="#konten-utama"
        className="sr-only z-[100] rounded-lg bg-brand-btn px-4 py-2.5 text-sm font-semibold text-brand-btn-on shadow-overlay outline-none focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Loncat ke konten utama
      </a>

      {/* Left chrome: 64px icon rail at tablet, 240px sidebar at ≥1024, 248px at ≥1440 (solid). */}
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
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg px-1 outline-none transition-[background-color,scale] duration-150 hover:bg-surface-raised active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:justify-start"
              >
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-bold text-brand-on"
                >
                  {initials}
                </span>
                <span className="sr-only">Menu akun</span>
                <span className="hidden min-w-0 flex-1 truncate text-left text-[13px] font-semibold text-fg-primary lg:block">
                  {userName}
                </span>
                <ChevronDown className="hidden size-4 shrink-0 text-fg-muted lg:block" aria-hidden />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                side="top"
                align="start"
                sideOffset={8}
                collisionPadding={8}
                className="merlin-glass z-50 w-64 rounded-xl p-1.5 text-fg-primary outline-none"
              >
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold tracking-[-0.01em]">{userName}</p>
                  <p className="mt-0.5 truncate text-[12.5px] text-fg-muted" title={userEmail}>
                    {userEmail || "—"}
                  </p>
                </div>
                <DropdownMenu.Separator className="my-1 h-px bg-hairline" />
                <DropdownMenu.Item asChild>
                  <Link
                    href="/pengaturan"
                    className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-[13.5px] font-medium text-fg-primary outline-none select-none data-[highlighted]:bg-surface-raised data-[highlighted]:text-fg-primary"
                  >
                    <Settings className="size-4 text-fg-muted" aria-hidden />
                    Pengaturan
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onSelect={() => setLogoutOpen(true)}
                  className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-[13.5px] font-medium text-danger-fg outline-none select-none data-[highlighted]:bg-danger-bg"
                >
                  <LogOut className="size-4" aria-hidden />
                  Keluar
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </aside>

      <div className="flex h-dvh flex-col overflow-hidden md:pl-16 lg:pl-60 xl:pl-[248px]">
        {/* Floating glass topbar: hamburger (<md) + command trigger + quick theme */}
        {!(fullScreen && pathname !== "/") && (
          <header className="merlin-glass merlin-topbar relative z-30 shrink-0 rounded-b-2xl pt-safe md:rounded-b-none">
            <div className="flex h-14 items-center justify-between gap-2 px-4 md:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="inline-flex size-11 items-center justify-center rounded-lg text-fg-secondary outline-none transition-[background-color,scale] duration-150 hover:bg-surface-raised hover:text-fg-primary active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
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
            pathname === "/" ? "overflow-hidden" : "overflow-y-auto",
            !selfPadded && !fullScreen && "px-4 pb-8 pt-5 md:px-8 md:pt-6",
            rootTab && "pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0",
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

      {/* Global thin offline pill */}
      {!online && (
        <div
          role="status"
          className="merlin-glass fixed left-1/2 top-[calc(4.5rem+env(safe-area-inset-top))] z-40 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium text-notice-fg"
        >
          <WifiOff className="size-3.5" aria-hidden />
          Offline — membaca dari cache lokal
        </div>
      )}

      {/* Floating glass bottom tab bar: 4 core tabs with labels always visible (<768px) */}
      {rootTab && (
        <nav
          aria-label="Navigasi bawah"
          className="tabbar fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-30 md:hidden"
        >
          <div className="merlin-glass flex min-h-14 items-stretch gap-1 rounded-2xl p-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative isolate flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] leading-none outline-none transition-[color,scale] duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring",
                    active ? "font-semibold text-accent-link" : "font-medium text-fg-muted",
                  )}
                >
                  {active && (
                    <m.span
                      layoutId="tabbar-active-pill"
                      transition={TAB_PILL_SPRING}
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-xl bg-accent-soft"
                    />
                  )}
                  <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                  <span className="relative">{item.label}</span>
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
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-bold text-brand-on">
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-semibold text-fg-primary">{userName}</span>
              <span className="block truncate text-[12px] text-fg-muted" title={userEmail}>
                {userEmail}
              </span>
            </span>
          </div>
          <div className="mb-3">
            <p className="mb-1.5 px-1 text-[12.5px] font-medium text-fg-subtle">Tema</p>
            <ThemeSegmented compact />
          </div>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setLogoutOpen(true);
            }}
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

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={(open) => {
          if (!loggingOut) setLogoutOpen(open);
        }}
        title="Keluar dari Merlin?"
        description="Keluar akan menghapus draf lokal yang belum terkirim dan cache offline di perangkat ini. Data yang sudah tersimpan di akunmu tetap aman."
        confirmLabel={loggingOut ? "Keluar…" : "Ya, keluar"}
        danger
        onConfirm={() => void logout()}
      />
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
        "relative flex items-center gap-2.5 rounded-lg px-3 text-[13.5px] font-medium outline-none transition-[background-color,color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring motion-reduce:transition-none",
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
