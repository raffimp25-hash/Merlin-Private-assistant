import { describe, expect, it } from "vitest";
import {
  CITATION_EXACT,
  citationMarker,
  createCitationStreamFilter,
  orderSourcesByText,
  renderCitationRefs,
  sanitizeCitations,
  splitCitations,
  sourceKey,
  trimUnclosedMath,
} from "@/lib/citations";
import type { ChatSource } from "@/lib/db-types";

const entry: ChatSource = { t: "e", id: "11111111-1111-4111-8111-111111111111", title: "Catatan listrik", href: "/data/notes/x" };
const lib: ChatSource = { t: "l", id: "22222222-2222-4222-8222-222222222222", slug: "hukum-ohm", title: "Hukum Ohm" };
const web: ChatSource = { t: "w", id: "3", title: "Web result", href: "https://example.com" };
const sources: ChatSource[] = [entry, lib, web];

describe("sourceKey / citationMarker", () => {
  it("uses slug for library items and id for others", () => {
    expect(sourceKey(lib)).toBe("l:hukum-ohm");
    expect(sourceKey(entry)).toBe(`e:${entry.id}`);
    expect(citationMarker(lib)).toBe("[[l:hukum-ohm]]");
    expect(citationMarker(web)).toBe("[[w:3]]");
  });

  it("CITATION_EXACT accepts valid marker shapes", () => {
    expect(CITATION_EXACT.test("[[e:abc-123]]")).toBe(true);
    expect(CITATION_EXACT.test("[[l:hukum-ohm]]")).toBe(true);
    expect(CITATION_EXACT.test("[[x:abc]]")).toBe(false);
  });
});

describe("sanitizeCitations / splitCitations", () => {
  it("removes markers that are not in the source list", () => {
    const text = "A [[e:unknown]] B [[l:hukum-ohm]] C [[w:3]]";
    expect(sanitizeCitations(text, sources)).toBe("A  B [[l:hukum-ohm]] C [[w:3]]");
  });

  it("splits into text and resolvable cite segments", () => {
    const segs = splitCitations("Lihat [[l:hukum-ohm]] dan [[w:99]].", sources);
    expect(segs).toEqual([
      { type: "text", value: "Lihat " },
      { type: "cite", source: lib, key: "l:hukum-ohm" },
      { type: "text", value: " dan " },
      { type: "text", value: "." },
    ]);
  });
});

describe("renderCitationRefs", () => {
  it("numbers refs by first appearance and appends unused sources", () => {
    const out = renderCitationRefs("Utamakan [[w:3]], lalu [[l:hukum-ohm]] dan [[e:bad]].", sources);
    expect(out).toBe("Utamakan [1], lalu [2] dan .");
    const ordered = orderSourcesByText("Utamakan [[w:3]], lalu [[l:hukum-ohm]] dan [[e:bad]].", sources);
    expect(ordered.map((o) => [o.n, o.source.title])).toEqual([
      [1, "Web result"],
      [2, "Hukum Ohm"],
      [3, "Catatan listrik"],
    ]);
  });

  it("leaves markers inside code spans and fences untouched", () => {
    const text = "Teks [[w:3]] dan `[[l:hukum-ohm]]`.\n```\n[[w:3]]\n```";
    const out = renderCitationRefs(text, sources);
    expect(out).toContain("Teks [1] dan `[[l:hukum-ohm]]`.");
    expect(out).toContain("```\n[[w:3]]\n```");
  });

  it("strips unknown markers", () => {
    expect(renderCitationRefs("a [[e:zzz]] b", sources)).toBe("a  b");
  });
});

describe("createCitationStreamFilter", () => {
  function run(chunks: string[]) {
    const f = createCitationStreamFilter();
    let out = "";
    for (const c of chunks) out += f.feed(c);
    out += f.flush();
    return out;
  }

  it("passes plain text through and holds partial markers until complete", () => {
    const f = createCitationStreamFilter();
    expect(f.feed("Halo [")).toBe("Halo ");
    expect(f.pendingLength).toBe(1);
    expect(f.feed("[l:hukum")).toBe("");
    expect(f.feed("-ohm]] dunia")).toBe("[[l:hukum-ohm]] dunia");
    expect(f.flush()).toBe("");
  });

  it("reassembles markers split at arbitrary boundaries", () => {
    const full = "Jawaban [[e:abc123]] dan [[w:2]]. Selesai.";
    const chunks = full.split("");
    expect(run(chunks)).toBe(full);
  });

  it("does not hold markers inside inline code or fenced blocks", () => {
    const f = createCitationStreamFilter();
    expect(f.feed("`[[l:")).toBe("`[[l:");
    expect(f.feed("]]` ")).toBe("]]` ");
    expect(f.feed("[[w:1]]")).toBe("[[w:1]]");
  });

  it("does not hold brackets that cannot start a marker", () => {
    const f = createCitationStreamFilter();
    expect(f.feed("a [b] [[x:1]] ")).toBe("a [b] [[x:1]] ");
  });

  it("releases overly long unfinished marker candidates", () => {
    const f = createCitationStreamFilter();
    const long = "[[l:" + "a".repeat(100);
    const emitted = f.feed(long);
    expect(emitted).toBe(long);
    expect(f.flush()).toBe("");
  });

  it("releases pending text on flush when stream stops mid-marker", () => {
    const f = createCitationStreamFilter();
    expect(f.feed("Teks [[l:hukum")).toBe("Teks ");
    expect(f.flush()).toBe("[[l:hukum");
  });
});

describe("trimUnclosedMath", () => {
  it("leaves complete or absent display math untouched", () => {
    expect(trimUnclosedMath("a $x$ b")).toBe("a $x$ b");
    expect(trimUnclosedMath("$$a+b$$ ok")).toBe("$$a+b$$ ok");
  });

  it("drops a trailing unclosed $$ block", () => {
    expect(trimUnclosedMath("Lihat $$\\frac{a}{b}")).toBe("Lihat ");
  });

  it("ignores $$ inside fenced code", () => {
    const text = "```\n$$ not math\n```\n$$x$$";
    expect(trimUnclosedMath(text)).toBe(text);
  });
});
