import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-config";
import { ClientEffects } from "@/components/client-effects";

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

const LIGHT_BG = "#FAF8F5";
const DARK_BG = "#141210";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: LIGHT_BG },
    { media: "(prefers-color-scheme: dark)", color: DARK_BG },
  ],
};

// Applies the stored theme before first paint (anti-flash). Reads `merlin:theme`
// (falling back to the legacy `pandu:theme`, then the light default), resolves
// light/dark/system into data-theme + .dark, restores the reading-font preference,
// and aligns theme-color meta tags.
const themeScript = `(function(){try{var K='merlin:theme',L='pandu:theme';var t=localStorage.getItem(K);if(t!=='light'&&t!=='dark'&&t!=='system'){var o=localStorage.getItem(L);if(o==='light'||o==='dark'||o==='system'){t=o;try{localStorage.setItem(K,o);localStorage.removeItem(L)}catch(e){}}}if(t!=='light'&&t!=='dark'&&t!=='system'){t='light'}var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=d?'dark':'light';var de=document.documentElement;de.classList.toggle('dark',d);de.dataset.theme=r;de.dataset.themePref=t;de.style.colorScheme=r;var rd=localStorage.getItem('merlin:reading');de.dataset.reading=rd==='sans'?'sans':'serif';var m=document.querySelectorAll('meta[name="theme-color"]');m.forEach(function(el,i){if(t==='system'){el.setAttribute('media',i===0?'(prefers-color-scheme: light)':'(prefers-color-scheme: dark)');el.setAttribute('content',i===0?'${LIGHT_BG}':'${DARK_BG}')}else{el.setAttribute('media',i===0?'all':'not all');el.setAttribute('content',d?'${DARK_BG}':'${LIGHT_BG}')}})}catch(e){}})();`;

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
        {children}
        <ClientEffects />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--merlin-surface-overlay)",
              color: "var(--merlin-fg-primary)",
              border: "1px solid var(--merlin-hairline-strong)",
              borderRadius: "12px",
              boxShadow: "var(--merlin-shadow-overlay)",
            },
          }}
        />
      </body>
    </html>
  );
}
