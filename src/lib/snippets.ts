export interface SnippetResult {
  text: string;
  cursor: number;
}

/**
 * Inserts a LaTeX snippet at the current selection (or replaces the selected
 * text). A `|` inside the snippet marks where the cursor should land; the
 * placeholder itself is removed. If text is selected and the snippet contains
 * `|`, the selection is kept available via the next `|`? No — the selection is
 * simply replaced by the snippet template.
 */
export function insertSnippet(
  value: string,
  snippet: string,
  selectionStart: number | null,
  selectionEnd: number | null,
): SnippetResult {
  const start = clamp(selectionStart ?? value.length, 0, value.length);
  const end = clamp(selectionEnd ?? start, start, value.length);
  const placeholder = snippet.indexOf("|");
  const clean = placeholder >= 0 ? snippet.slice(0, placeholder) + snippet.slice(placeholder + 1) : snippet;
  const before = value.slice(0, start);
  const after = value.slice(end);
  const cursor = start + (placeholder >= 0 ? placeholder : clean.length);
  return { text: before + clean + after, cursor };
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export const LATEX_SNIPPETS: { label: string; snippet: string; title: string }[] = [
  { label: "x²", snippet: "^{|}", title: "Pangkat" },
  { label: "x₂", snippet: "_{|}", title: "Indeks bawah" },
  { label: "a/b", snippet: "\\frac{|}{}", title: "Pecahan" },
  { label: "√", snippet: "\\sqrt{|}", title: "Akar" },
  { label: "π", snippet: "\\pi", title: "Pi" },
  { label: "θ", snippet: "\\theta", title: "Theta" },
  { label: "∑", snippet: "\\sum_{|}^{}", title: "Sigma" },
  { label: "∫", snippet: "\\int_{|}^{}", title: "Integral" },
  { label: "≤≥≠", snippet: "\\le ", title: "Lebih kecil / sama dengan" },
  { label: "→", snippet: "\\to ", title: "Panah" },
  { label: "$$", snippet: "$$|$$", title: "Blok rumus" },
];
