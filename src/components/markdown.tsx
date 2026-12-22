"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSanitize from "rehype-sanitize";
import { cn } from "@/lib/utils";
import { createRehypeMerlinMath, syncMathScrollRegions } from "@/lib/math/merlin-math";
import { ensureKatexCss, loadKatex } from "@/components/merlin-math";

/** Converts `\(...\)` and `\[...\]` (common Gemini/LaTeX output) to `$$...$$` outside code. */
export function normalizeMathDelimiters(md: string): string {
  const parts = md.split(/(```[\s\S]*?```|`[^`\n]*`)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part; // code segment
      return part
        .replace(/\\\[([\s\S]+?)\\\]/g, (_m, body) => `\n\n$$\n${body.trim()}\n$$\n\n`)
        .replace(/\\\(([\s\S]+?)\\\)/g, (_m, body) => `$$${body.trim()}$$`);
    })
    .join("");
}

// Contract: single `$...$` renders inline math (Pustaka/soal content stores it that way),
// while remark-math's own currency guard keeps prices like "$5 and $10" as plain text.
const remarkPlugins = [[remarkMath, { singleDollarTextMath: true }], remarkGfm] as never;
const sanitizePlugin = [[rehypeSanitize]] as never;

export interface MarkdownProps {
  content: string;
  className?: string;
}

/**
 * Sanitized markdown renderer with lazy KaTeX. Supports `$...$` inline math,
 * `$$...$$` display math, and `\(...\)`/`\[...\]` (normalized above).
 * KaTeX JS/CSS is only fetched when a Markdown view mounts; invalid TeX renders
 * as `<code class="tex-error">`. Wide blocks scroll locally so pages never overflow.
 */
export function Markdown({ content, className }: MarkdownProps) {
  const normalized = React.useMemo(() => normalizeMathDelimiters(content), [content]);
  const [katex, setKatex] = React.useState<typeof import("katex").default | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (katex) return;
    let cancelled = false;
    ensureKatexCss();
    loadKatex()
      .then((mod) => {
        if (!cancelled) setKatex(() => mod);
      })
      .catch(() => {
        // If KaTeX fails to load, the raw TeX still renders as sanitized text.
      });
    return () => {
      cancelled = true;
    };
  }, [katex]);

  const rehypePlugins = React.useMemo(
    () =>
      (katex ? [[rehypeSanitize], createRehypeMerlinMath(katex)] : sanitizePlugin) as never,
    [katex],
  );

  // Mark overflowing formula wrappers as keyboard-scrollable regions.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => syncMathScrollRegions(el);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [katex, normalized]);

  return (
    <div
      ref={rootRef}
      className={cn("prose prose-merlin min-w-0 max-w-none break-words text-[15px] leading-relaxed", className)}
    >
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          pre: ({ children, ...props }) => (
            <pre role="region" aria-label="Kode" tabIndex={0} {...props}>
              {children}
            </pre>
          ),
          table: ({ children, ...props }) => (
            <div role="region" aria-label="Tabel" tabIndex={0} className="my-3 max-w-full overflow-x-auto">
              <table {...props}>{children}</table>
            </div>
          ),
          a: ({ href, children, ...props }) => {
            const external = typeof href === "string" && /^https?:\/\//i.test(href);
            return (
              <a
                href={href}
                {...props}
                {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}

/** Inline variant for short formula-only strings (still sanitized + KaTeX). */
export function InlineMath({ children, className }: { children: string; className?: string }) {
  return <Markdown content={children} className={cn("prose-p:my-0 text-[15px]", className)} />;
}
