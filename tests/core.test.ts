import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatTime, isCorrectAnswer, normalizeAnswers, remainingMs, scoreTone } from "@/lib/quiz-grade";
import { cleanTags, cleanUrl, parseTagInput, UUID_RE } from "@/lib/entry-input";
import { insertSnippet, LATEX_SNIPPETS } from "@/lib/snippets";
import { excerpt, slugifyID, stableId, uuid } from "@/lib/utils";

describe("quiz-grade", () => {
  it("grades only exact numeric matches", () => {
    expect(isCorrectAnswer(2, 2)).toBe(true);
    expect(isCorrectAnswer(1, 2)).toBe(false);
    expect(isCorrectAnswer(undefined, 2)).toBe(false);
    expect(isCorrectAnswer(2, undefined)).toBe(false);
  });

  describe("remainingMs", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-20T10:00:00.000Z"));
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it("uses the server offset (serverNow - deviceNow), not the device clock alone", () => {
      const deadline = "2026-12-20T10:01:00.000Z";
      expect(remainingMs(deadline, 0)).toBe(60_000);
      // Device clock is 30s fast → offset -30s → server estimate is 09:59:30 → 90s left.
      expect(remainingMs(deadline, -30_000)).toBe(90_000);
      // Device clock is 30s slow → offset +30s → server estimate is 10:00:30 → 30s left.
      expect(remainingMs(deadline, 30_000)).toBe(30_000);
    });

    it("never returns negative time", () => {
      expect(remainingMs("2026-12-20T09:59:00.000Z", 0)).toBe(0);
    });
  });

  it("formats countdown minutes and seconds with ceiling", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(1)).toBe("00:01");
    expect(formatTime(59_001)).toBe("01:00");
    expect(formatTime(600_000)).toBe("10:00");
    expect(formatTime(3_600_000)).toBe("60:00");
    expect(formatTime(-5)).toBe("00:00");
  });

  it("maps score to tone thresholds", () => {
    expect(scoreTone(null)).toBe("muted");
    expect(scoreTone(undefined)).toBe("muted");
    expect(scoreTone(80)).toBe("success");
    expect(scoreTone(79)).toBe("warning");
    expect(scoreTone(60)).toBe("warning");
    expect(scoreTone(59)).toBe("danger");
  });

  it("normalizes answer payloads to integer option indexes", () => {
    expect(
      normalizeAnswers({ a: 0, b: "3", c: -1, d: 10, e: 1.5, f: "x", g: null }),
    ).toEqual({ a: 0, b: 3 });
    expect(normalizeAnswers({} as Record<string, unknown>)).toEqual({});
  });
});

describe("entry-input", () => {
  it("validates UUID shape", () => {
    expect(UUID_RE.test("11111111-1111-4111-8111-111111111111")).toBe(true);
    expect(UUID_RE.test("not-a-uuid")).toBe(false);
  });

  it("cleans URLs", () => {
    expect(cleanUrl("  ")).toBeNull();
    expect(cleanUrl(null)).toBeNull();
    expect(cleanUrl("example.com/x")).toBe("https://example.com/x");
    expect(cleanUrl("http://example.com")).toBe("http://example.com");
  });

  it("dedupes and lowercases tags, capped at 20", () => {
    expect(cleanTags(["  Fisika ", "fisika", "Belajar  Aktif", "", "a".repeat(60)])).toEqual([
      "fisika",
      "belajar aktif",
      "a".repeat(40),
    ]);
    const many = Array.from({ length: 30 }, (_, i) => `t${i}`);
    expect(cleanTags(many)).toHaveLength(20);
    expect(parseTagInput("Aljabar, fisika , ALJABAR,")).toEqual(["aljabar", "fisika"]);
  });
});

describe("insertSnippet", () => {
  it("inserts at cursor and places the caret at |", () => {
    const res = insertSnippet("a + b", "^{|}", 1, 1);
    expect(res).toEqual({ text: "a^{} + b", cursor: 3 });
  });

  it("replaces the selection and appends at the end when selection is null", () => {
    expect(insertSnippet("abc", "\\frac{|}{}", 0, 3)).toEqual({ text: "\\frac{}{}", cursor: 6 });
    expect(insertSnippet("abc", "\\pi", null, null)).toEqual({ text: "abc\\pi", cursor: 6 });
  });

  it("clamps out-of-range selections", () => {
    expect(insertSnippet("ab", "X", 99, 99).text).toBe("abX");
    expect(insertSnippet("ab", "X", -5, -1).text).toBe("Xab");
  });

  it("every built-in snippet has a label and title", () => {
    for (const s of LATEX_SNIPPETS) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.snippet.length).toBeGreaterThan(0);
      expect(s.title.length).toBeGreaterThan(0);
    }
  });
});

describe("utils", () => {
  it("slugifyID strips diacritics and symbols", () => {
    expect(slugifyID("Persamaan Kuadrat — Dasar!")).toBe("persamaan-kuadrat-dasar");
    expect(slugifyID("   ")).toBe("item");
  });

  it("stableId is deterministic and UUID-shaped", () => {
    const a = stableId("materi-1");
    expect(a).toBe(stableId("materi-1"));
    expect(a).not.toBe(stableId("materi-2"));
    expect(UUID_RE.test(a)).toBe(true);
    expect(UUID_RE.test(uuid())).toBe(true);
  });

  it("excerpt strips markdown and truncates", () => {
    const out = excerpt("# Judul\n\nIni **tebal** dengan `kode` dan $x^2$.", 20);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toContain("#");
    expect(out.length).toBeLessThanOrEqual(21);
  });
});
