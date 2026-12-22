import { describe, expect, it } from "vitest";
import { extractPlainPreview } from "@/lib/preview/extractPlainPreview";

describe("extractPlainPreview", () => {
  it("removes bare empty LaTeX fragments like \\sum {}^{}", () => {
    expect(extractPlainPreview("\\sum {}^{}")).toBe("");
    expect(extractPlainPreview("\\sum {}^{}\\int")).toBe("");
  });

  it("returns empty for null/undefined/whitespace", () => {
    expect(extractPlainPreview(null)).toBe("");
    expect(extractPlainPreview(undefined)).toBe("");
    expect(extractPlainPreview("   ")).toBe("");
  });

  it("cleans display math into readable unicode", () => {
    const out = extractPlainPreview("$$\\sum_{i=1}^{n} x_i = \\frac{n(n+1)}{2}$$");
    expect(out).toContain("∑");
    expect(out).toContain("(i=1)");
    expect(out).toContain("ⁿ");
    expect(out).toContain("(n(n+1)/2)");
    expect(out).not.toContain("$");
    expect(out).not.toContain("{");
    expect(out).not.toContain("\\");
  });

  it("keeps currency amounts intact", () => {
    expect(extractPlainPreview("Harga Rp 50.000 atau $5 sampai $10 per bulan")).toBe(
      "Harga Rp 50.000 atau $5 sampai $10 per bulan",
    );
    expect(extractPlainPreview("Biaya $100 per tahun")).toBe("Biaya $100 per tahun");
    expect(extractPlainPreview("Rentang $5-$10")).toBe("Rentang $5-$10");
  });

  it("fixes an unfinished trailing fraction", () => {
    expect(extractPlainPreview("Rumus belum selesai: $\\frac{1}{2")).toBe("Rumus belum selesai: (1/2)");
  });

  it("cleans control spaces like \\, before a letter", () => {
    expect(extractPlainPreview("$\\int_0^1 x^2\\,dx$")).toBe("∫_0¹ x² dx");
  });

  it("strips aligned environment and keeps variables with underscores", () => {
    expect(extractPlainPreview("\\begin{aligned} a &= b \\end{aligned}")).toBe("a = b");
    expect(extractPlainPreview("E_k = m_1")).toBe("E_k = m_1");
  });

  it("keeps fenced code as plain text", () => {
    const md = "Contoh kode:\n```ts\nconst total = items.reduce((a, b) => a + b, 0);\n```\nSelesai.";
    const out = extractPlainPreview(md);
    expect(out).toContain("const total = items.reduce");
    expect(out).toContain("Selesai.");
    expect(out).not.toContain("```");
  });

  it("strips markdown markers, links, images and frontmatter", () => {
    const md = "---\ntitle: Tes\n---\n# Judul\n\n- **Poin** pertama [tautan](https://example.com)\n![gambar](a.png)\n> kutipan";
    expect(extractPlainPreview(md)).toBe("Judul Poin pertama tautan gambar kutipan");
  });

  it("truncates with an ellipsis on a word boundary", () => {
    const out = extractPlainPreview("kata ".repeat(80), 40);
    expect(out.length).toBeLessThanOrEqual(41);
    expect(out.endsWith("…")).toBe(true);
  });

  it("strips <script>/<style> blocks and their content", () => {
    expect(extractPlainPreview("<script>alert(1)</script> halo")).toBe("halo");
    expect(extractPlainPreview("<style>.x{color:red}</style>Teks bersih")).toBe("Teks bersih");
    expect(extractPlainPreview("<SCRIPT type='text/javascript'>evil()</SCRIPT>aman")).toBe("aman");
  });

  it("strips raw HTML tags but keeps plain comparisons", () => {
    expect(extractPlainPreview("x<y dan a>b")).toBe("x<y dan a>b");
    expect(extractPlainPreview("Halo <b>dunia</b> <a href=\"https://x.test\">tautan</a>")).toBe(
      "Halo dunia tautan",
    );
    expect(extractPlainPreview('<img src=x onerror="alert(1)">aman')).toBe("aman");
    expect(extractPlainPreview("Nilai x<10 dan y>5 tetap utuh")).toBe("Nilai x<10 dan y>5 tetap utuh");
  });

  it("drops markdown links with nested parentheses cleanly (no leftover ')')", () => {
    expect(extractPlainPreview("[klik](javascript:alert(1)) aman")).toBe("klik aman");
    expect(extractPlainPreview("[Wiki](https://en.wikipedia.org/wiki/Foo_(bar))")).toBe("Wiki");
    expect(extractPlainPreview("Baca [berkas](https://example.com/a_(b).pdf) sekarang")).toBe(
      "Baca berkas sekarang",
    );
  });

  it("turns braced subscripts into parentheticals", () => {
    expect(extractPlainPreview("$x_{i=1}$")).toBe("x(i=1)");
    expect(extractPlainPreview("$a_{n+1} = a_n + d$")).toBe("a(n+1) = a_n + d");
  });

  it("removes HTML comments and stays plain text", () => {
    expect(extractPlainPreview("Halo <!-- rahasia --> dunia")).toBe("Halo dunia");
    expect(typeof extractPlainPreview("<script>alert(1)</script>")).toBe("string");
    expect(extractPlainPreview("<script>alert(1)</script>")).toBe("");
  });
});
