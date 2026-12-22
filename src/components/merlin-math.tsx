"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { MERLIN_MATH_OPTIONS, syncMathScrollRegions } from "@/lib/math/merlin-math";

interface MerlinMathProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

let katexLoader: Promise<typeof import("katex").default> | null = null;
const KATEX_CSS_HREF = "/katex/katex.min.css";

export function ensureKatexCss() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`link[href="${KATEX_CSS_HREF}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = KATEX_CSS_HREF;
  document.head.appendChild(link);
}

/** Lazily loads KaTeX JS (and its stylesheet) only when a formula actually renders. */
export function loadKatex() {
  if (!katexLoader) {
    ensureKatexCss();
    katexLoader = import("katex").then((m) => m.default);
  }
  return katexLoader;
}

/**
 * Renders a single TeX formula with KaTeX (loaded on demand).
 * Invalid TeX falls back to `<code class="tex-error">` without crashing the view.
 */
export function MerlinMath({ tex, displayMode = false, className }: MerlinMathProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [state, setState] = React.useState<{ html: string | null; error: boolean }>({ html: null, error: false });

  React.useEffect(() => {
    let cancelled = false;
    loadKatex()
      .then((katex) => {
        if (cancelled) return;
        try {
          const html = katex.renderToString(tex, {
            ...MERLIN_MATH_OPTIONS,
            displayMode,
            throwOnError: true,
          });
          setState({ html, error: false });
        } catch {
          setState({ html: null, error: true });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ html: null, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [tex, displayMode]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => syncMathScrollRegions(el);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [state.html]);

  return (
    <div ref={ref} className={cn(className)}>
      {state.html ? (
        <div
          className={cn("merlin-math-scroll", displayMode ? "merlin-math-block" : "merlin-math-inline")}
          // KaTeX output is generated from trusted options (trust: false) by the KaTeX library.
          dangerouslySetInnerHTML={{ __html: state.html }}
        />
      ) : state.error ? (
        <code className="tex-error">{tex}</code>
      ) : (
        <code className="font-mono text-[0.92em] text-fg-muted">{tex}</code>
      )}
    </div>
  );
}
