const TEX_WORD_SYMBOLS: Record<string, string> = {
  sum: "∑",
  int: "∫",
  prod: "∏",
  sqrt: "√",
  infty: "∞",
  pi: "π",
  alpha: "α",
  beta: "β",
  gamma: "γ",
  theta: "θ",
  lambda: "λ",
  mu: "μ",
  sigma: "σ",
  Delta: "Δ",
  Omega: "Ω",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  ne: "≠",
  neq: "≠",
  approx: "≈",
  times: "×",
  cdot: "·",
  pm: "±",
  to: "→",
  rightarrow: "→",
};

const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  n: "ⁿ",
  "+": "⁺",
  "-": "⁻",
};

function cleanTexFragment(tex: string): string {
  let t = tex;
  // 1. Drop environment wrappers & alignment tokens before touching \commands
  t = t.replace(/\\(?:begin|end)\{[^}]*\}/g, " ");
  t = t.replace(/\\\\/g, " ");
  t = t.replace(/&(?==)/g, "");
  // 2. Control spaces/symbols without a letter lookahead (fixes \,dx)
  t = t.replace(/\\[,;:! ]/g, " ");
  // 3. Complete fractions & unfinished trailing fractions
  t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)");
  t = t.replace(/\\frac\{([^{}]*)\}\{([^{}\s]*)(?=\s|$)/g, "($1/$2)");
  t = t.replace(/\\text\{([^{}]*)\}/g, "$1");
  // 4. Map known letter commands to Unicode symbols
  t = t.replace(/\\([a-zA-Z]+)/g, (_, cmd: string) => TEX_WORD_SYMBOLS[cmd] ?? "");
  // 5. Strip empty sub/superscripts, then turn simple powers into Unicode
  t = t.replace(/[_^]\s*\{\s*\}/g, "");
  t = t.replace(/\^\{([0-9n+-])\}/g, (_, ch: string) => SUPERSCRIPT_MAP[ch] ?? `^${ch}`);
  t = t.replace(/\^([0-9n+-])(?![0-9a-zA-Z])/g, (_, ch: string) => SUPERSCRIPT_MAP[ch] ?? `^${ch}`);
  // 6. Drop braces & dangling operators
  t = t.replace(/[{}]/g, "");
  t = t.replace(/[_^](?=\s|$)/g, "");
  return t.replace(/\s+/g, " ").trim();
}

function isLikelyInlineMath(inner: string): boolean {
  const trimmed = inner.trim();
  if (!trimmed || inner.startsWith(" ") || inner.endsWith(" ")) return false;
  // Avoid currency false positives like "$5-$10", "$100", or "$5 sampai $10"
  if (/^\d[\d.,]*$/.test(trimmed)) return false;
  if (/^\d/.test(trimmed) && !/^\d+[a-zA-Z]/.test(trimmed)) return false;
  return /[\\_^=+\-*/<>a-zA-Z]/.test(trimmed);
}

/**
 * Zero-dependency Markdown/LaTeX sanitizer for list previews.
 * Pure function: safe for client render, server precompute, and unit tests.
 */
export function extractPlainPreview(raw: string | null | undefined, maxLen = 160): string {
  if (!raw) return "";
  let s = raw;

  // 1. Strip YAML frontmatter & HTML comments
  s = s.replace(/^---\s*[\s\S]*?\s*---\s*/, "");
  s = s.replace(/<!--[\s\S]*?-->/g, " ");

  // 2. Protect fenced/inline code before touching Markdown/LaTeX
  const codePlaceholders: string[] = [];
  const stashCode = (text: string) => {
    const idx = codePlaceholders.push(text.replace(/\s+/g, " ").trim()) - 1;
    return `\u0000CODE_${idx}\u0000`;
  };
  s = s.replace(/```[\w-]*\n([\s\S]*?)```/g, (_, body: string) => ` ${stashCode(body)} `);
  s = s.replace(/```([\s\S]*)$/, (_, body: string) => ` ${stashCode(body)} `);
  s = s.replace(/`([^`]+)`/g, (_, body: string) => stashCode(body));

  // 3. Markdown images & links -> keep label text only
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  // 4. Block/inline LaTeX delimiters (currency-safe) and unfinished trailing math
  s = s.replace(/\$\$([\s\S]*?)\$\$/g, (_, m: string) => ` ${cleanTexFragment(m)} `);
  s = s.replace(/\\\[([\s\S]*?)\\\]/g, (_, m: string) => ` ${cleanTexFragment(m)} `);
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, (_, m: string) => ` ${cleanTexFragment(m)} `);
  s = s.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, (full, m: string) =>
    isLikelyInlineMath(m) ? cleanTexFragment(m) : full,
  );
  s = s.replace(/(?<!\\)\$([^$\n]*\\[a-zA-Z][^$\n]*)$/, (_, m: string) => cleanTexFragment(m));

  // 5. Bare LaTeX fragments (e.g. "\sum {}^{}")
  if (/\\[a-zA-Z]+|[_^]\s*\{\s*\}/.test(s)) {
    s = cleanTexFragment(s);
  }

  // 6. Markdown markers (headings, quotes, list bullets, variable-safe emphasis)
  s = s.replace(/^\s{0,3}(?:#{1,6}|>+|-|\*|\d+\.)\s+/gm, "");
  s = s.replace(/(\*\*|__)([^\s][\s\S]*?)\1/g, "$2");
  s = s.replace(/(?<!\w)\*([^\s*][^*]*?)\*(?!\w)/g, "$1");
  s = s.replace(/(?<!\w)_([^\s_][^_]*?)_(?!\w)/g, "$1");

  // 7. Restore code snippets as plain text
  s = s.replace(/\u0000CODE_(\d+)\u0000/g, (_, i: string) => codePlaceholders[Number(i)] ?? "");
  s = s.replace(/\s+/g, " ").trim();

  // 8. Never leave a single meaningless operator behind
  if (!s || /^[∑∫∏√+\-*/=·,;:.!?\s]+$/.test(s)) return "";

  if (s.length <= maxLen) return s;
  const slice = s.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
}
