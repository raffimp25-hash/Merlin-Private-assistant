import type { ChatSource } from "./db-types";

/** Matches `[[e:uuid]]` (personal entry), `[[l:slug]]` (library item) and `[[w:n]]` (web result). */
export const CITATION_EXACT = /^\[\[(e|l|w):([A-Za-z0-9_-]+)\]\]$/;
export const CITATION_GLOBAL = /\[\[(e|l|w):([A-Za-z0-9_-]+)\]\]/g;

type SourceKeyInput = Pick<ChatSource, "t" | "id" | "slug">;

/** Canonical key used in markers: library items cite by slug, everything else by id. */
export function sourceKey(s: SourceKeyInput) {
  return `${s.t}:${s.t === "l" ? s.slug ?? s.id : s.id}`;
}

/** Builds the citation marker for a source. */
export function citationMarker(source: SourceKeyInput) {
  return `[[${sourceKey(source)}]]`;
}

function buildAllowedMap(sources: ChatSource[]) {
  const map = new Map<string, ChatSource>();
  for (const s of sources) map.set(sourceKey(s), s);
  return map;
}

/** Removes markers that do not reference a source from this turn. */
export function sanitizeCitations(text: string, sources: ChatSource[]) {
  const allowed = buildAllowedMap(sources);
  return text.replace(CITATION_GLOBAL, (m, t: string, id: string) => (allowed.has(`${t}:${id}`) ? m : ""));
}

export type CitationSegment =
  | { type: "text"; value: string }
  | { type: "cite"; source: ChatSource; key: string };

/** Splits text into plain text and resolvable citation chips. Unknown ids are stripped. */
export function splitCitations(text: string, sources: ChatSource[]): CitationSegment[] {
  const map = buildAllowedMap(sources);
  const out: CitationSegment[] = [];
  const re = new RegExp(CITATION_GLOBAL.source, "g");
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: "text", value: text.slice(last, m.index) });
    const key = `${m[1]}:${m[2]}`;
    const src = map.get(key);
    if (src) out.push({ type: "cite", source: src, key });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", value: text.slice(last) });
  return out;
}

/**
 * Replaces resolvable markers with numbered references `[n]` (1-based, ordered like the
 * sources list) so the rendered answer and the "Sumber" chips share the same numbering.
 * Markers inside code spans / fences are left untouched.
 */
export function renderCitationRefs(text: string, sources: ChatSource[]): string {
  const map = buildAllowedMap(sources);
  const index = new Map<string, number>();
  const ordered: string[] = [];
  // Number by first appearance in the text, then any remaining sources.
  const re = new RegExp(CITATION_GLOBAL.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const key = `${m[1]}:${m[2]}`;
    if (map.has(key) && !index.has(key)) {
      ordered.push(key);
      index.set(key, ordered.length);
    }
  }
  for (const key of map.keys()) {
    if (!index.has(key)) {
      ordered.push(key);
      index.set(key, ordered.length);
    }
  }
  const parts = text.split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part.replace(re, (whole, t: string, id: string) => {
        const n = index.get(`${t}:${id}`);
        return n ? `[${n}]` : "";
      });
    })
    .join("");
}

/** Returns sources ordered by their reference number for the given text. */
export function orderSourcesByText(text: string, sources: ChatSource[]): { source: ChatSource; n: number }[] {
  const map = buildAllowedMap(sources);
  const seen = new Map<string, ChatSource>();
  const re = new RegExp(CITATION_GLOBAL.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const key = `${m[1]}:${m[2]}`;
    const src = map.get(key);
    if (src && !seen.has(key)) seen.set(key, src);
  }
  const out: { source: ChatSource; n: number }[] = [];
  let n = 1;
  for (const src of seen.values()) out.push({ source: src, n: n++ });
  for (const s of sources) {
    const k = sourceKey(s);
    if (!seen.has(k)) out.push({ source: s, n: n++ });
  }
  return out;
}

const MAX_MARKER_BODY = 92;

function isPotentialMarkerPrefix(rest: string) {
  // rest = text after `[[`
  if (rest.length === 0) return true;
  if (rest.length === 1) return "e:".startsWith(rest) || "l:".startsWith(rest) || "w:".startsWith(rest);
  const head = rest.slice(0, 2);
  return head === "e:" || head === "l:" || head === "w:";
}

export interface CitationStreamFilter {
  feed(delta: string): string;
  flush(): string;
  readonly pendingLength: number;
}

/**
 * Streaming filter: holds back a trailing `[[e:` / `[[l:` / `[[w:` marker until `]]`
 * arrives so raw markers never flash. Code fences and inline code are skipped.
 * Call flush() when the stream ends (or is stopped) to release any remainder.
 */
export function createCitationStreamFilter(): CitationStreamFilter {
  let pending = "";
  let inFence = false;
  let inInline = false;

  function advanceCodeState(text: string) {
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (ch === "\n") {
        inInline = false;
        i++;
        continue;
      }
      if (ch === "`") {
        let run = 1;
        while (text[i + run] === "`") run++;
        if (run >= 3) {
          inFence = !inFence;
          inInline = false;
        } else if (!inFence) {
          inInline = !inInline;
        }
        i += run;
        continue;
      }
      i++;
    }
  }

  /** Index from which the text may be an incomplete marker (or -1). Assumes not in code. */
  function holdIndex(s: string): number {
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== "[") continue;
      if (i + 1 >= s.length) return i; // trailing single `[`
      if (s[i + 1] !== "[") continue;
      const rest = s.slice(i + 2);
      if (!isPotentialMarkerPrefix(rest)) continue;
      if (rest.length < 2) return i;
      const body = rest.slice(2);
      if (/\s/.test(body)) continue;
      const end = body.indexOf("]]");
      if (end >= 0) {
        const candidate = `[[${rest.slice(0, 2)}${body.slice(0, end)}]]`;
        if (CITATION_EXACT.test(candidate)) continue; // complete: emit now
        i = i + candidate.length - 1;
        continue;
      }
      if (body.length > MAX_MARKER_BODY) continue;
      return i;
    }
    return -1;
  }

  return {
    feed(delta: string): string {
      if (!delta) return "";
      const work = pending + delta;
      pending = "";
      if (inFence || inInline) {
        advanceCodeState(work);
        return work;
      }
      let searchFrom = 0;
      while (searchFrom < work.length) {
        const idx = holdIndex(work.slice(searchFrom));
        if (idx < 0) break;
        const abs = searchFrom + idx;
        const before = work.slice(0, abs);
        const prevFence: boolean = inFence;
        const prevInline: boolean = inInline;
        advanceCodeState(before);
        const inCode: boolean = inFence || inInline;
        inFence = prevFence;
        inInline = prevInline;
        if (inCode) {
          searchFrom = abs + 1;
          continue;
        }
        const emit = work.slice(0, abs);
        advanceCodeState(emit);
        pending = work.slice(abs);
        return emit;
      }
      advanceCodeState(work);
      return work;
    },
    flush(): string {
      const out = pending;
      pending = "";
      return out;
    },
    get pendingLength() {
      return pending.length;
    },
  };
}

/** Drops a trailing unclosed `$$` block while streaming so KaTeX never renders half a formula. */
export function trimUnclosedMath(text: string): string {
  let count = 0;
  let lastPos = -1;
  let inFence = false;
  let i = 0;
  while (i < text.length) {
    if (text.startsWith("```", i)) {
      inFence = !inFence;
      i += 3;
      continue;
    }
    if (!inFence && text.startsWith("$$", i)) {
      count++;
      lastPos = i;
      i += 2;
      continue;
    }
    i++;
  }
  if (count % 2 === 1 && lastPos >= 0) return text.slice(0, lastPos);
  return text;
}
