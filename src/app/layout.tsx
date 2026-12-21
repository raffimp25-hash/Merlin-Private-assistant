import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-config";
import { ClientEffects } from "@/components/client-effects";

// Self-hosted variable fonts (latin subset):
// Manrope for UI, Bricolage Grotesque for bold display headings, JetBrains Mono for keycaps/code.
const sans = localFont({
  src: [{ path: "./fonts/Manrope-latin.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
  fallback: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
});
const display = localFont({
  src: [{ path: "./fonts/BricolageGrotesque-latin.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  fallback: ["Bricolage Grotesque", "Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
});
const mono = localFont({
  src: [{ path: "./fonts/JetBrainsMono-latin.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
  fallback: ["JetBrains Mono", "ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  title: { default: `${APP_NAME} — Asisten pribadimu`, template: `%s · ${APP_NAME}` },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: APP_NAME,
    description: APP_DESCRIPTION,
    type: "website",
    locale: "id_ID",
    siteName: APP_NAME,
  },
};

const LIGHT_BG = "#F4F1EA";
const DARK_BG = "#0A0A0C";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: LIGHT_BG },
    { media: "(prefers-color-scheme: dark)", color: DARK_BG },
  ],
};

// Applies the stored theme before first paint (anti-flash), resolves three-state
// light/dark/system into data-theme + .dark, and aligns theme-color meta tags.
const themeScript = `(function(){try{var t=localStorage.getItem('pandu:theme');if(t!=='light'&&t!=='dark'&&t!=='system'){t='system'}var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=d?'dark':'light';document.documentElement.classList.toggle('dark',d);document.documentElement.dataset.theme=r;document.documentElement.dataset.themePref=t;document.documentElement.style.colorScheme=r;var m=document.querySelectorAll('meta[name="theme-color"]');m.forEach(function(el,i){if(t==='system'){el.setAttribute('media',i===0?'(prefers-color-scheme: light)':'(prefers-color-scheme: dark)');el.setAttribute('content',i===0?'${LIGHT_BG}':'${DARK_BG}')}else{el.setAttribute('media',i===0?'all':'not all');el.setAttribute('content',d?'${DARK_BG}':'${LIGHT_BG}')}})}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} ${display.variable} ${mono.variable}`}>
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
              background: "var(--pandu-glass-bg-strong)",
              color: "var(--pandu-text-primary)",
              border: "1px solid var(--pandu-glass-border)",
              borderRadius: "16px",
              backdropFilter: "blur(18px) saturate(150%)",
              boxShadow: "var(--pandu-glass-shadow)",
            },
          }}
        />
      </body>
    </html>
  );
}
