import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-config";
import { ClientEffects } from "@/components/client-effects";
import { MotionProvider } from "@/components/motion-provider";

// Self-hosted variable fonts (latin subset):
// Inter Variable for UI, JetBrains Mono for keycaps/code. Newsreader (display) and
// Literata (long-form reading) are declared in globals.css and only fetched when used.
const sans = localFont({
  src: [
    { path: "./fonts/InterVariable-latin.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/InterVariable-latin-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-inter",
  display: "swap",
  fallback: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
});
const mono = localFont({
  src: [{ path: "./fonts/JetBrainsMono-latin.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
  fallback: ["JetBrains Mono", "ui-monospace", "monospace"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://raffii.web.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${APP_NAME} — Asisten & Pustaka Belajar`, template: `%s · ${APP_NAME}` },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: `${APP_NAME} — Asisten & Pustaka Belajar`,
    description: APP_DESCRIPTION,
    type: "website",
    locale: "id_ID",
    siteName: APP_NAME,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${APP_NAME} — Asisten & Pustaka Belajar`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} — Asisten & Pustaka Belajar`,
    description: APP_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

const LIGHT_BG = "#F8F7F6";
const DARK_BG = "#141210";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: LIGHT_BG },
    { media: "(prefers-color-scheme: dark)", color: DARK_BG },
  ],
};

// Applies the stored theme before first paint (anti-flash). Reads `merlin:theme`
// (falling back to the legacy `pandu:theme`, then the light default), resolves
// light/dark/system into data-theme + .dark, restores the reading-font preference,
// and aligns theme-color meta tags.
const themeScript = `(function(){try{var K='merlin:theme',L='pandu:theme';var t=localStorage.getItem(K);if(t!=='light'&&t!=='dark'&&t!=='system'){var o=localStorage.getItem(L);if(o==='light'||o==='dark'||o==='system'){t=o;try{localStorage.setItem(K,o);localStorage.removeItem(L)}catch(e){}}}if(t!=='light'&&t!=='dark'&&t!=='system'){t='light'}var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=d?'dark':'light';var de=document.documentElement;de.classList.toggle('dark',d);de.dataset.theme=r;de.dataset.themePref=t;de.style.colorScheme=r;var rd=localStorage.getItem('merlin:reading');de.dataset.reading=rd==='sans'?'sans':'serif';var g=localStorage.getItem('merlin:glass');de.dataset.glassMode=(g==='tinted'||g==='solid')?g:'regular';var m=document.querySelectorAll('meta[name="theme-color"]');m.forEach(function(el,i){if(t==='system'){el.setAttribute('media',i===0?'(prefers-color-scheme: light)':'(prefers-color-scheme: dark)');el.setAttribute('content',i===0?'${LIGHT_BG}':'${DARK_BG}')}else{el.setAttribute('media',i===0?'all':'not all');el.setAttribute('content',d?'${DARK_BG}':'${LIGHT_BG}')}})}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      data-theme="light"
      data-reading="serif"
      className={`${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-fg-primary antialiased">
        <MotionProvider>
          {children}
          <ClientEffects />
        </MotionProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "merlin-glass flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-fg-primary",
              title: "font-medium text-fg-primary",
              description: "text-fg-muted",
              actionButton:
                "ml-auto inline-flex h-9 shrink-0 items-center rounded-lg bg-accent-soft px-3 text-[13px] font-semibold text-accent-link outline-none hover:bg-accent-soft/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
              cancelButton:
                "ml-auto inline-flex h-9 shrink-0 items-center rounded-lg px-3 text-[13px] font-semibold text-fg-muted hover:text-fg-primary",
            },
          }}
        />
      </body>
    </html>
  );
}
