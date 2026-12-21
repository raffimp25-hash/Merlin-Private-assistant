"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSanitize from "rehype-sanitize";
import { cn } from "@/lib/utils";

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

const KATEX_CSS_HREF = "/katex/katex.min.css";
let katexLoader: Promise<typeof import("rehype-katex").default> | null = null;

/** Lazily loads rehype-katex (JS chunk) and its stylesheet only when a Markdown view mounts. */
function loadKatex() {
  if (!katexLoader) {
    if (typeof document !== "undefined" && !document.querySelector(`link[href="${KATEX_CSS_HREF}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = KATEX_CSS_HREF;
      document.head.appendChild(link);
    }
    katexLoader = import("rehype-katex").then((m) => m.default);
  }
  return katexLoader;
}

// Contract: single `$...$` renders inline math (Pustaka/soal content stores it that way),
// while remark-math's own currency guard keeps prices like "$5 and $10" as plain text.
const remarkPlugins = [[remarkMath, { singleDollarTextMath: true }]] as never;
const sanitizePlugin = [[rehypeSanitize]] as never;

export interface MarkdownProps {
  content: string;
  className?: string;
}

/**
 * Sanitized markdown renderer with KaTeX. Supports `$...$` inline math, `$$...$$`
 * display math, and `\(...\)`/`\[...\]` (normalized above).
 * Wide blocks (math, code, tables) scroll locally so pages never overflow at 360px.
 */
export function Markdown({ content, className }: MarkdownProps) {
  const normalized = React.useMemo(() => normalizeMathDelimiters(content), [content]);
  const [katex, setKatex] = React.useState<typeof import("rehype-katex").default | null>(null);

  React.useEffect(() => {
    if (katex) return;
    let cancelled = false;
    loadKatex()
      .then((plugin) => {
        if (!cancelled) setKatex(() => plugin);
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
      (katex
        ? [
            [rehypeSanitize],
            [katex, { trust: false, maxExpand: 1000, throwOnError: false, output: "htmlAndMathml", strict: "ignore" }],
          ]
        : sanitizePlugin) as never,
    [katex],
  );

  return (
    <div className={cn("prose prose-pandu min-w-0 max-w-none break-words text-[15px] leading-relaxed", className)}>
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
