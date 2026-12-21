/**
 * Generator butir soal Matematika (220 soal, 22 topik x 10 varian).
 * Semua jawaban dan pengecoh dihitung dari parameter tiap varian sehingga
 * hasilnya deterministik dan dapat diregenerasi kapan saja.
 */
import { buildProblem, type ProblemDifficulty, type ProblemSeed } from "./problem-kit";

const CATEGORY = "matematika";

/** 3 mudah, 4 sedang, 3 sulit */
const POLA_A: ProblemDifficulty[] = [
  "mudah", "mudah", "mudah",
  "sedang", "sedang", "sedang", "sedang",
  "sulit", "sulit", "sulit",
];

/** 3 mudah, 5 sedang, 2 sulit */
const POLA_B: ProblemDifficulty[] = [
  "mudah", "mudah", "mudah",
  "sedang", "sedang", "sedang", "sedang", "sedang",
  "sulit", "sulit",
];

interface Draft {
  q: string;
  correct: string;
  wrong: string[];
  exp: string;
}

function topicSeeds(
  prefix: string,
  topic: string,
  titleTopic: string,
  tags: string[],
  pola: ProblemDifficulty[],
  drafts: Draft[],
): ProblemSeed[] {
  if (drafts.length !== 10) throw new Error(`${prefix}: butuh 10 varian, ditemukan ${drafts.length}.`);
  return drafts.map((d, i) =>
    buildProblem({
      prefix,
      index: i + 1,
      category: CATEGORY,
      topic,
      titleTopic,
      difficulty: pola[i],
      tags,
      question: d.q,
      correct: d.correct,
      distractors: d.wrong,
      explanation: d.exp,
    }),
  );
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/** Pecahan tereduksi dalam LaTeX (tanpa tanda $). */
function rat(n: number, d: number): string {
  if (d === 0) throw new Error("Penyebut nol.");
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return String(n);
  return `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
}

/** Akar kuadrat bilangan bulat non-negatif, disederhanakan (tanpa tanda $). */
function sqrtStr(n: number): string {
  if (!Number.isInteger(n) || n < 0) throw new Error(`sqrtStr tidak valid: ${n}`);
  let m = n;
  let k = 1;
  for (let p = 2; p * p <= m; p++) {
    while (m % (p * p) === 0) {
      m /= p * p;
      k *= p;
    }
  }
  if (m === 1) return String(k);
  if (k === 1) return `\\sqrt{${m}}`;
  return `${k}\\sqrt{${m}}`;
}

/** Akar kuadrat dari pecahan n/d (n >= 0, d > 0), disederhanakan (tanpa tanda $). */
function sqrtRat(n: number, d: number): string {
  if (n < 0 || d <= 0) throw new Error("sqrtRat tidak valid.");
  const g = gcd(n, d);
  n /= g;
  d /= g;
  let m = n * d;
  let k = 1;
  for (let p = 2; p * p <= m; p++) {
    while (m % (p * p) === 0) {
      m /= p * p;
      k *= p;
    }
  }
  const g2 = gcd(k, d);
  const num = k / g2;
  const den = d / g2;
  if (m === 1) return den === 1 ? String(num) : rat(num, den);
  const rad = `\\sqrt{${m}}`;
  if (den === 1) return `${num === 1 ? "" : num}${rad}`;
  return `\\frac{${num === 1 ? "" : num}${rad}}{${den}}`;
}

/** Bentuk linear satu variabel: "3x + 5", "-2x - 7". */
function lin(a: number, b: number): string {
  const x = a === 0 ? "" : a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
  if (b === 0) return x || "0";
  if (!x) return String(b);
  return `${x} ${b > 0 ? "+" : "-"} ${Math.abs(b)}`;
}

/** Bentuk linear dua variabel dengan ruas kanan: "2x + 3y = 12". */
function lin2(a: number, b: number, c: number): string {
  const parts: string[] = [];
  if (a !== 0) parts.push(a === 1 ? "x" : a === -1 ? "-x" : `${a}x`);
  if (b !== 0) {
    const mag = Math.abs(b) === 1 ? "y" : `${Math.abs(b)}y`;
    if (parts.length === 0) parts.push(b > 0 ? mag : `-${mag}`);
    else parts.push(`${b > 0 ? "+" : "-"} ${mag}`);
  }
  if (parts.length === 0) parts.push("0");
  return `${parts.join(" ")} = ${c}`;
}

/** Persamaan kuadrat ax^2 + bx + c = 0. */
function quad(a: number, b: number, c: number): string {
  const parts: string[] = [];
  const push = (coef: number, body: string) => {
    if (coef === 0) return;
    const mag = Math.abs(coef) === 1 ? body : `${Math.abs(coef)}${body}`;
    if (parts.length === 0) parts.push(coef > 0 ? mag : `-${mag}`);
    else parts.push(`${coef > 0 ? "+" : "-"} ${mag}`);
  };
  push(a, "x^2");
  push(b, "x");
  if (c !== 0) {
    const mag = String(Math.abs(c));
    if (parts.length === 0) parts.push(c > 0 ? mag : `-${mag}`);
    else parts.push(`${c > 0 ? "+" : "-"} ${mag}`);
  }
  if (parts.length === 0) parts.push("0");
  return `${parts.join(" ")} = 0`;
}

function par(n: number): string {
  return n < 0 ? `(${n})` : String(n);
}

// ---------------------------------------------------------------------------
// 1. Persamaan linear satu variabel
// ---------------------------------------------------------------------------
function topikPersamaanLinear(): ProblemSeed[] {
  const rows: Array<{ q: string; a: number; b: number; c: number; d: number; intro?: string }> = [
    { q: "3x + 5 = 17", a: 3, b: 5, c: 0, d: 17 },
    { q: "5x - 7 = 18", a: 5, b: -7, c: 0, d: 18 },
    { q: "4(x + 3) = 28", a: 4, b: 12, c: 0, d: 28, intro: "Jabarkan $4(x + 3) = 4x + 12$." },
    { q: "2x + 9 = 5x - 6", a: 2, b: 9, c: 5, d: -6 },
    { q: "7x - 4 = 4x + 17", a: 7, b: -4, c: 4, d: 17 },
    { q: "3(x - 2) = 2x + 5", a: 3, b: -6, c: 2, d: 5, intro: "Jabarkan $3(x - 2) = 3x - 6$." },
    { q: "5(2x - 3) = 4x + 33", a: 10, b: -15, c: 4, d: 33, intro: "Jabarkan $5(2x - 3) = 10x - 15$." },
    { q: "2(3x + 4) - 5 = 5x + 12", a: 6, b: 3, c: 5, d: 12, intro: "Jabarkan $2(3x + 4) - 5 = 6x + 3$." },
    { q: "4(x + 5) - 3(2x - 1) = 11", a: -2, b: 23, c: 0, d: 11, intro: "Jabarkan $4(x + 5) - 3(2x - 1) = -2x + 23$." },
    { q: "\\frac{2x - 1}{3} = \\frac{x + 4}{2}", a: 4, b: -2, c: 3, d: 12, intro: "Kalikan kedua ruas dengan 6 sehingga $4x - 2 = 3x + 12$." },
  ];

  const drafts: Draft[] = rows.map((r) => {
    const den = r.a - r.c;
    const num = r.d - r.b;
    if (!Number.isInteger(num / den)) throw new Error(`Persamaan linear tidak bulat: ${r.q}`);
    const x = num / den;
    const wrong = [
      String(-x),
      String(x + 1),
      String(x - 1),
      String(x + 2),
      String((r.d + r.b) / den),
    ];
    const intro = r.intro ? `${r.intro} ` : "";
    const exp =
      `${intro}Kumpulkan suku $x$ di ruas kiri dan konstanta di ruas kanan: ` +
      `$(${r.a} - ${par(r.c)})x = ${r.d} - ${par(r.b)}$, sehingga $${den}x = ${num}$. ` +
      `Bagi kedua ruas dengan ${den}, diperoleh $x = ${num}/${den} = ${x}$.`;
    return { q: `Tentukan nilai $x$ yang memenuhi persamaan $${r.q}$.`, correct: String(x), wrong, exp };
  });

  return topicSeeds(
    "soal-matematika-persamaan-linear",
    "persamaan-linear",
    "Persamaan linear satu variabel",
    ["aljabar", "persamaan", "satu-variabel"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 2. Pertidaksamaan linear satu variabel
// ---------------------------------------------------------------------------
function topikPertidaksamaanLinear(): ProblemSeed[] {
  type Op = "<" | "<=" | ">" | ">=";
  const sym: Record<Op, string> = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
  const flip: Record<Op, Op> = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };

  const rows: Array<{ lhs: string; rhs: string; a: number; b: number; c: number; d: number; op: Op; intro?: string }> = [
    { lhs: "2x + 5", rhs: "13", a: 2, b: 5, c: 0, d: 13, op: "<" },
    { lhs: "3x - 4", rhs: "11", a: 3, b: -4, c: 0, d: 11, op: ">=" },
    { lhs: "5x + 2", rhs: "3x + 14", a: 5, b: 2, c: 3, d: 14, op: "<=" },
    { lhs: "4x - 7", rhs: "x + 8", a: 4, b: -7, c: 1, d: 8, op: ">" },
    { lhs: "7 - 2x", rhs: "1", a: -2, b: 7, c: 0, d: 1, op: ">" },
    { lhs: "10 - 3x", rhs: "4", a: -3, b: 10, c: 0, d: 4, op: "<=" },
    { lhs: "3(x - 2)", rhs: "x + 8", a: 3, b: -6, c: 1, d: 8, op: "<", intro: "Jabarkan $3(x - 2) = 3x - 6$." },
    { lhs: "5(x + 1) - 2x", rhs: "2x + 9", a: 3, b: 5, c: 2, d: 9, op: ">=", intro: "Sederhanakan $5(x + 1) - 2x = 3x + 5$." },
    { lhs: "2(3x - 1)", rhs: "4x + 10", a: 6, b: -2, c: 4, d: 10, op: "<", intro: "Jabarkan $2(3x - 1) = 6x - 2$." },
    { lhs: "\\frac{x - 1}{2}", rhs: "\\frac{x + 3}{3}", a: 3, b: -3, c: 2, d: 6, op: "<=", intro: "Kalikan kedua ruas dengan 6: $3(x - 1) \\le 2(x + 3)$." },
  ];

  const drafts: Draft[] = rows.map((r) => {
    const den = r.a - r.c;
    const num = r.d - r.b;
    if (!Number.isInteger(num / den)) throw new Error(`Pertidaksamaan tidak bulat: ${r.lhs}`);
    const x = num / den;
    const op = den > 0 ? r.op : flip[r.op];
    const correct = `$x ${sym[op]} ${x}$`;
    const wrong = [
      `$x ${sym[flip[op]]} ${x}$`,
      `$x ${sym[op]} ${-x}$`,
      `$x ${sym[op]} ${x + 1}$`,
      `$x ${sym[flip[op]]} ${-x}$`,
      `$x ${sym[op]} ${x - 1}$`,
    ];
    const intro = r.intro ? `${r.intro} ` : "";
    const flipNote = den < 0
      ? `Karena koefisien $x$ bernilai ${den} (negatif), membagi kedua ruas dengan ${den} membalik tanda pertidaksamaan. `
      : `Bagi kedua ruas dengan ${den} (positif) tanpa membalik tanda. `;
    const exp =
      `${intro}Susun ulang agar semua suku $x$ berada di ruas kiri: ` +
      `$(${r.a} - ${par(r.c)})x ${sym[r.op]} ${r.d} - ${par(r.b)}$, yaitu $${den}x ${sym[r.op]} ${num}$. ` +
      `${flipNote}Dengan demikian, $x ${sym[op]} ${x}$.`;
    return { q: `Tentukan penyelesaian dari pertidaksamaan $${r.lhs} ${sym[r.op]} ${r.rhs}$.`, correct, wrong, exp };
  });

  return topicSeeds(
    "soal-matematika-pertidaksamaan-linear",
    "pertidaksamaan-linear",
    "Pertidaksamaan linear satu variabel",
    ["aljabar", "pertidaksamaan", "satu-variabel"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 3. Sistem persamaan linear dua variabel (SPLDV)
// ---------------------------------------------------------------------------
function topikSpldv(): ProblemSeed[] {
  type Ask = "x" | "y" | "sum" | "diff" | "2x+y" | "2x-y" | "3x+y";
  const rows: Array<{
    a1: number; b1: number; a2: number; b2: number; x: number; y: number; ask: Ask;
  }> = [
    { a1: 2, b1: 1, a2: 1, b2: -1, x: 4, y: 3, ask: "sum" },
    { a1: 3, b1: 2, a2: 1, b2: 1, x: 2, y: 5, ask: "y" },
    { a1: 1, b1: 2, a2: 3, b2: -1, x: 5, y: 2, ask: "sum" },
    { a1: 2, b1: 3, a2: 4, b2: -1, x: 3, y: 4, ask: "diff" },
    { a1: 5, b1: 2, a2: 3, b2: 4, x: 2, y: 3, ask: "sum" },
    { a1: 4, b1: -3, a2: 2, b2: 5, x: 3, y: -1, ask: "2x+y" },
    { a1: 3, b1: 5, a2: 2, b2: -3, x: 4, y: 2, ask: "diff" },
    { a1: 7, b1: 2, a2: 3, b2: -4, x: -1, y: 5, ask: "sum" },
    { a1: 6, b1: -5, a2: 4, b2: 3, x: 2, y: -3, ask: "2x-y" },
    { a1: 5, b1: 7, a2: 3, b2: -2, x: 4, y: -2, ask: "3x+y" },
  ];

  const askTex: Record<Ask, string> = {
    x: "$x$",
    y: "$y$",
    sum: "$x + y$",
    diff: "$x - y$",
    "2x+y": "$2x + y$",
    "2x-y": "$2x - y$",
    "3x+y": "$3x + y$",
  };
  const askValue = (kind: Ask, x: number, y: number): number => {
    switch (kind) {
      case "x": return x;
      case "y": return y;
      case "sum": return x + y;
      case "diff": return x - y;
      case "2x+y": return 2 * x + y;
      case "2x-y": return 2 * x - y;
      case "3x+y": return 3 * x + y;
    }
  };

  const drafts: Draft[] = rows.map((r) => {
    const det = r.a1 * r.b2 - r.a2 * r.b1;
    if (det === 0) throw new Error("SPLDV dengan determinan nol.");
    const c1 = r.a1 * r.x + r.b1 * r.y;
    const c2 = r.a2 * r.x + r.b2 * r.y;
    const eq1 = lin2(r.a1, r.b1, c1);
    const eq2 = lin2(r.a2, r.b2, c2);
    const value = askValue(r.ask, r.x, r.y);
    const wrong = [
      String(r.x), String(r.y), String(r.x + r.y), String(r.x - r.y),
      String(-value), String(value + 1), String(value - 1), String(-r.x),
    ];
    const yDen = r.b1 * r.a2 - r.b2 * r.a1;
    const yNum = c1 * r.a2 - c2 * r.a1;
    if (yDen === 0 || !Number.isInteger(yNum / yDen)) throw new Error("Eliminasi SPLDV tidak bulat.");
    const exp =
      `Eliminasi $x$ dengan mengalikan persamaan pertama dengan ${r.a2} dan persamaan kedua dengan ${r.a1}, lalu mengurangkan: ` +
      `$(${r.b1 * r.a2} - ${par(r.b2 * r.a1)})y = ${c1 * r.a2} - ${par(c2 * r.a1)}$, sehingga $${yDen}y = ${yNum}$ dan $y = ${r.y}$. ` +
      `Substitusi $y = ${r.y}$ ke $${eq1}$: $${r.a1}x + ${r.b1}(${r.y}) = ${c1}$, maka $${r.a1}x = ${c1 - r.b1 * r.y}$ dan $x = ${r.x}$. ` +
      `Jadi nilai ${askTex[r.ask]} adalah ${value}.`;
    return {
      q: `Diketahui sistem persamaan linear $${eq1}$ dan $${eq2}$. Tentukan nilai ${askTex[r.ask]}.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-spldv",
    "spldv",
    "Sistem persamaan linear dua variabel",
    ["aljabar", "spldv", "eliminasi"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 4. Persamaan kuadrat (menentukan akar-akar)
// ---------------------------------------------------------------------------
function topikPersamaanKuadrat(): ProblemSeed[] {
  type Frac = { n: number; d: number };
  const rows: Array<{ a: number; r1: Frac; r2: Frac }> = [
    { a: 1, r1: { n: 2, d: 1 }, r2: { n: 5, d: 1 } },
    { a: 1, r1: { n: 3, d: 1 }, r2: { n: 7, d: 1 } },
    { a: 1, r1: { n: -1, d: 1 }, r2: { n: 4, d: 1 } },
    { a: 2, r1: { n: 1, d: 1 }, r2: { n: 3, d: 1 } },
    { a: 1, r1: { n: -5, d: 1 }, r2: { n: -2, d: 1 } },
    { a: 2, r1: { n: -2, d: 1 }, r2: { n: 4, d: 1 } },
    { a: 3, r1: { n: 2, d: 1 }, r2: { n: -1, d: 1 } },
    { a: 2, r1: { n: 2, d: 1 }, r2: { n: 5, d: 1 } },
    { a: 1, r1: { n: 0, d: 1 }, r2: { n: -7, d: 1 } },
    { a: 6, r1: { n: -2, d: 3 }, r2: { n: 1, d: 2 } },
  ];

  const rootTex = (f: Frac) => rat(f.n, f.d);
  const setTex = (f1: Frac, f2: Frac) => {
    const v1 = f1.n / f1.d;
    const v2 = f2.n / f2.d;
    const [lo, hi] = v1 <= v2 ? [f1, f2] : [f2, f1];
    return `$\\{${rootTex(lo)}, ${rootTex(hi)}\\}$`;
  };
  const shift = (f: Frac, k: number): Frac => ({ n: f.n + k * f.d, d: f.d });
  const neg = (f: Frac): Frac => ({ n: -f.n, d: f.d });
  const add = (x: Frac, y: Frac): Frac => ({ n: x.n * y.d + y.n * x.d, d: x.d * y.d });
  const mul = (x: Frac, y: Frac): Frac => ({ n: x.n * y.n, d: x.d * y.d });
  const scale = (k: number, f: Frac): Frac => ({ n: k * f.n, d: f.d });

  const drafts: Draft[] = rows.map((r) => {
    const sum = add(r.r1, r.r2);
    const prod = mul(r.r1, r.r2);
    const bf = scale(-r.a, sum);
    const cf = scale(r.a, prod);
    const b = bf.n / bf.d;
    const c = cf.n / cf.d;
    if (!Number.isInteger(b) || !Number.isInteger(c)) throw new Error("Koefisien kuadrat tidak bulat.");
    const D = b * b - 4 * r.a * c;
    const sd = Math.sqrt(D);
    if (!Number.isInteger(sd)) throw new Error("Diskriminan bukan kuadrat sempurna.");
    const correct = setTex(r.r1, r.r2);
    const wrong = [
      setTex(neg(r.r1), neg(r.r2)),
      setTex(r.r1, neg(r.r2)),
      setTex(shift(r.r1, 1), shift(r.r2, 1)),
      setTex(shift(r.r1, -1), shift(r.r2, -1)),
      setTex(shift(r.r1, 2), shift(r.r2, 2)),
      setTex(neg(r.r1), r.r2),
    ];
    const exp =
      `Persamaan $${quad(r.a, b, c)}$ memiliki $a = ${r.a}$, $b = ${b}$, dan $c = ${c}$. ` +
      `Hitung diskriminan: $D = b^2 - 4ac = ${par(b)}^2 - 4(${r.a})(${par(c)}) = ${D}$. ` +
      `Akar-akarnya $x = \\frac{-b \\pm \\sqrt{D}}{2a} = \\frac{${-b} \\pm ${sd}}{${2 * r.a}}$, ` +
      `sehingga $x_1 = ${rootTex(r.r1)}$ dan $x_2 = ${rootTex(r.r2)}$. ` +
      `Himpunan penyelesaiannya adalah ${correct}.`;
    return {
      q: `Tentukan himpunan penyelesaian dari persamaan kuadrat $${quad(r.a, b, c)}$.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-persamaan-kuadrat",
    "persamaan-kuadrat",
    "Akar persamaan kuadrat",
    ["aljabar", "persamaan-kuadrat", "akar"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 5. Diskriminan persamaan kuadrat
// ---------------------------------------------------------------------------
function topikDiskriminan(): ProblemSeed[] {
  type Row =
    | { kind: "value"; a: number; b: number; c: number }
    | { kind: "nature"; a: number; b: number; c: number }
    | { kind: "findc"; a: number; b: number };
  const rows: Row[] = [
    { kind: "value", a: 1, b: -5, c: 6 },
    { kind: "value", a: 1, b: 4, c: 3 },
    { kind: "value", a: 2, b: 3, c: -2 },
    { kind: "value", a: 1, b: -6, c: 9 },
    { kind: "value", a: 2, b: -4, c: -1 },
    { kind: "value", a: 3, b: 5, c: -2 },
    { kind: "value", a: 2, b: -7, c: 3 },
    { kind: "nature", a: 1, b: -6, c: 9 },
    { kind: "nature", a: 2, b: 3, c: 5 },
    { kind: "findc", a: 1, b: 6 },
  ];
  const natureOptions = [
    "Dua akar real berbeda",
    "Dua akar real sama (kembar)",
    "Tidak memiliki akar real",
    "Dua akar imajiner murni",
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "findc") {
      const c = (r.b * r.b) / (4 * r.a);
      if (!Number.isInteger(c)) throw new Error("Nilai c bukan bilangan bulat.");
      const correct = String(c);
      const wrong = [String(r.b * r.b), String(2 * c), String(-c), String(c + 3)];
      const exp =
        `Syarat akar kembar adalah $D = 0$. Untuk $${quad(r.a, r.b, 0).replace(" + 0 = 0", " + c = 0")}$ ` +
        `diperoleh $b^2 - 4ac = 0$, yaitu $${r.b}^2 - 4(${r.a})c = 0$. ` +
        `Maka $${r.b * r.b} - ${4 * r.a}c = 0$ sehingga $c = \\frac{${r.b * r.b}}{${4 * r.a}} = ${c}$.`;
      return {
        q: `Diketahui persamaan kuadrat $${r.a === 1 ? "" : r.a}x^2 + ${r.b}x + c = 0$ memiliki akar kembar. Tentukan nilai $c$.`,
        correct,
        wrong,
        exp,
      };
    }

    const D = r.b * r.b - 4 * r.a * r.c;
    const eq = quad(r.a, r.b, r.c);
    if (r.kind === "nature") {
      const correct = D < 0 ? natureOptions[2] : D === 0 ? natureOptions[1] : natureOptions[0];
      const wrong = natureOptions.filter((o) => o !== correct);
      const exp =
        `Hitung diskriminan $D = b^2 - 4ac$ pada $${eq}$. ` +
        `Dengan $a = ${r.a}$, $b = ${r.b}$, dan $c = ${r.c}$, diperoleh ` +
        `$D = ${par(r.b)}^2 - 4(${r.a})(${par(r.c)}) = ${D}$. ` +
        (D < 0
          ? "Karena $D < 0$, persamaan tidak memiliki akar real."
          : D === 0
            ? "Karena $D = 0$, kedua akarnya real dan sama (akar kembar)."
            : "Karena $D > 0$, persamaan memiliki dua akar real yang berbeda.");
      return {
        q: `Tentukan jenis akar persamaan kuadrat $${eq}$ berdasarkan nilai diskriminannya.`,
        correct,
        wrong,
        exp,
      };
    }

    const correct = String(D);
    const wrong = [
      String(r.b * r.b + 4 * r.a * r.c),
      String(-D),
      String(r.b * r.b - 2 * r.a * r.c),
      String(2 * r.b * r.b - D),
      String(D + 2),
    ];
    const exp =
      `Untuk $${eq}$, diketahui $a = ${r.a}$, $b = ${r.b}$, dan $c = ${r.c}$. ` +
      `Diskriminan dihitung dengan $D = b^2 - 4ac$, sehingga ` +
      `$D = ${par(r.b)}^2 - 4(${r.a})(${par(r.c)}) = ${r.b * r.b} - ${par(4 * r.a * r.c)} = ${D}$.`;
    return { q: `Tentukan nilai diskriminan dari persamaan kuadrat $${eq}$.`, correct, wrong, exp };
  });

  return topicSeeds(
    "soal-matematika-diskriminan-kuadrat",
    "diskriminan-kuadrat",
    "Diskriminan persamaan kuadrat",
    ["aljabar", "persamaan-kuadrat", "diskriminan"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 6. Jumlah dan hasil kali akar (rumus Vieta)
// ---------------------------------------------------------------------------
function topikVieta(): ProblemSeed[] {
  type Kind = "sum" | "prod" | "sqsum" | "recip";
  const rows: Array<{ a: number; r1: number; r2: number; kind: Kind }> = [
    { a: 1, r1: 2, r2: 5, kind: "sum" },
    { a: 1, r1: 3, r2: -4, kind: "prod" },
    { a: 2, r1: -1, r2: 6, kind: "sum" },
    { a: 3, r1: 4, r2: -2, kind: "sum" },
    { a: 2, r1: 3, r2: -5, kind: "prod" },
    { a: 4, r1: -2, r2: 7, kind: "sum" },
    { a: 3, r1: 2, r2: 6, kind: "prod" },
    { a: 1, r1: -3, r2: 5, kind: "sqsum" },
    { a: 2, r1: 4, r2: -1, kind: "recip" },
    { a: 2, r1: 3, r2: -4, kind: "sqsum" },
  ];
  const askTex: Record<Kind, string> = {
    sum: "$x_1 + x_2$",
    prod: "$x_1 x_2$",
    sqsum: "$x_1^2 + x_2^2$",
    recip: "$\\frac{1}{x_1} + \\frac{1}{x_2}$",
  };

  const drafts: Draft[] = rows.map((r) => {
    const sum = r.r1 + r.r2;
    const prod = r.r1 * r.r2;
    const b = -r.a * sum;
    const c = r.a * prod;
    const eq = quad(r.a, b, c);
    let correct: string;
    let wrong: string[];
    let detail: string;
    if (r.kind === "sum") {
      correct = String(sum);
      wrong = [String(prod), String(-sum), String(sum + 1), String(r.r1 - r.r2), String(sum - 1)];
      detail = `Jadi $x_1 + x_2 = \\frac{-b}{a} = \\frac{${-b}}{${r.a}} = ${sum}$.`;
    } else if (r.kind === "prod") {
      correct = String(prod);
      wrong = [String(sum), String(-prod), String(prod + 1), String(r.r1 - r.r2), String(prod - 1)];
      detail = `Jadi $x_1 x_2 = \\frac{c}{a} = \\frac{${c}}{${r.a}} = ${prod}$.`;
    } else if (r.kind === "sqsum") {
      const value = sum * sum - 2 * prod;
      correct = String(value);
      wrong = [
        String(sum * sum),
        String(sum * sum + 2 * prod),
        String(prod),
        String((r.r1 - r.r2) * (r.r1 - r.r2)),
        String(sum + prod),
      ];
      detail =
        `Maka $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = ${par(sum)}^2 - 2(${par(prod)}) = ${value}$.`;
    } else {
      if (prod === 0) throw new Error("Hasil kali akar nol pada varian reciprokal.");
      correct = `$${rat(sum, prod)}$`;
      wrong = [
        `$${rat(-sum, prod)}$`,
        `$${rat(prod, sum)}$`,
        String(sum * prod),
        `$${rat(1, sum)}$`,
      ];
      detail =
        `Maka $\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1x_2} = \\frac{${sum}}{${par(prod)}} = ${rat(sum, prod)}$.`;
    }
    const exp =
      `Untuk persamaan $${eq}$, $a = ${r.a}$, $b = ${b}$, dan $c = ${c}$. ` +
      `Dengan rumus Vieta, $x_1 + x_2 = \\frac{-b}{a} = ${sum}$ dan $x_1x_2 = \\frac{c}{a} = ${prod}$. ` +
      detail;
    return {
      q: `Diketahui persamaan kuadrat $${eq}$ memiliki akar-akar $x_1$ dan $x_2$. Tentukan nilai ${askTex[r.kind]}.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-jumlah-hasil-kali-akar",
    "jumlah-hasil-kali-akar",
    "Jumlah dan hasil kali akar kuadrat",
    ["aljabar", "persamaan-kuadrat", "vieta"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 7. Eksponen
// ---------------------------------------------------------------------------
function topikEksponen(): ProblemSeed[] {
  type Row =
    | { kind: "muldiv"; base: number; a: number; b: number; c: number }
    | { kind: "powpow"; base: number; m: number; n: number; k: number }
    | { kind: "mul"; base: number; a: number; b: number }
    | { kind: "fracpow"; base: number; p: number; num: number; den: number }
    | { kind: "fracsum"; b1: number; n1: number; d1: number; b2: number; n2: number; d2: number }
    | { kind: "solve"; p: number; m1: number; c1: number; m2: number; c2: number; eq: string };
  const rows: Row[] = [
    { kind: "muldiv", base: 2, a: 5, b: 3, c: 6 },
    { kind: "powpow", base: 3, m: 2, n: 4, k: 5 },
    { kind: "mul", base: 5, a: 3, b: 2 },
    { kind: "fracpow", base: 16, p: 2, num: 3, den: 4 },
    { kind: "fracsum", b1: 27, n1: 2, d1: 3, b2: 8, n2: 1, d2: 3 },
    { kind: "solve", p: 2, m1: 1, c1: 3, m2: 0, c2: 5, eq: "2^{x+3} = 32" },
    { kind: "solve", p: 3, m1: 2, c1: -1, m2: 0, c2: 3, eq: "3^{2x-1} = 27" },
    { kind: "solve", p: 2, m1: 2, c1: 0, m2: 3, c2: -3, eq: "4^x = 8^{x-1}" },
    { kind: "solve", p: 2, m1: 3, c1: 0, m2: 2, c2: 4, eq: "8^x = 4^{x+2}" },
    { kind: "solve", p: 3, m1: 2, c1: -2, m2: 3, c2: -6, eq: "9^{x-1} = 27^{x-2}" },
  ];

  // Akar pangkat bulat dihitung dengan pembulatan lalu diverifikasi.
  const intRoot = (base: number, degree: number): number => {
    const rt = Math.round(Math.pow(base, 1 / degree));
    if (Math.pow(rt, degree) !== base) throw new Error(`Akar pangkat ${degree} dari ${base} tidak bulat.`);
    return rt;
  };

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "muldiv") {
      const e = r.a + r.b - r.c;
      const value = Math.pow(r.base, e);
      const wrong = [
        Math.pow(r.base, r.a + r.b),
        Math.pow(r.base, e + 1),
        Math.pow(r.base, e - 1),
        Math.pow(r.base, r.a * r.b - r.c),
      ].map(String);
      const exp =
        `Gunakan sifat $a^m \\cdot a^n = a^{m+n}$ dan $\\frac{a^m}{a^n} = a^{m-n}$. ` +
        `Maka $\\frac{${r.base}^${r.a} \\cdot ${r.base}^${r.b}}{${r.base}^${r.c}} = ${r.base}^{${r.a}+${r.b}-${r.c}} = ${r.base}^{${e}} = ${value}$.`;
      return { q: `Tentukan nilai dari $\\frac{${r.base}^${r.a} \\cdot ${r.base}^${r.b}}{${r.base}^${r.c}}$.`, correct: String(value), wrong, exp };
    }
    if (r.kind === "powpow") {
      const e = r.m * r.n - r.k;
      const value = Math.pow(r.base, e);
      const wrong = [
        Math.pow(r.base, r.m * r.n + r.k),
        Math.pow(r.base, r.m + r.n - r.k),
        Math.pow(r.base, r.m * r.n),
        Math.pow(r.base, e - 1),
      ].map(String);
      const exp =
        `Gunakan sifat $(a^m)^n = a^{mn}$ dan $\\frac{a^m}{a^n} = a^{m-n}$. ` +
        `Maka $\\frac{(${r.base}^${r.m})^${r.n}}{${r.base}^${r.k}} = \\frac{${r.base}^{${r.m * r.n}}}{${r.base}^${r.k}} = ${r.base}^{${e}} = ${value}$.`;
      return { q: `Tentukan nilai dari $\\frac{(${r.base}^${r.m})^${r.n}}{${r.base}^${r.k}}$.`, correct: String(value), wrong, exp };
    }
    if (r.kind === "mul") {
      const e = r.a + r.b;
      const value = Math.pow(r.base, e);
      const wrong = [
        Math.pow(r.base, r.a * r.b),
        Math.pow(r.base, e + 1),
        Math.pow(r.base, e - 1),
        Math.pow(r.base, r.a) + Math.pow(r.base, r.b),
      ].map(String);
      const exp =
        `Gunakan sifat $a^m \\cdot a^n = a^{m+n}$. ` +
        `Maka $${r.base}^${r.a} \\cdot ${r.base}^${r.b} = ${r.base}^{${r.a}+${r.b}} = ${r.base}^{${e}} = ${value}$.`;
      return { q: `Tentukan nilai dari $${r.base}^${r.a} \\cdot ${r.base}^${r.b}$.`, correct: String(value), wrong, exp };
    }
    if (r.kind === "fracpow") {
      if (intRoot(r.base, r.den) !== r.p) throw new Error("Bilangan pokok tidak sesuai pangkat.");
      const value = Math.pow(r.p, r.num);
      const wrong = [
        Math.round((r.base * r.num) / r.den),
        Math.pow(r.p, r.den),
        r.base / r.den,
        Math.pow(r.p, r.num + 1),
      ].map(String);
      const exp =
        `Tulis bilangan pokok sebagai pangkat: $${r.base} = ${r.p}^{${r.den}}$. ` +
        `Maka $${r.base}^{\\frac{${r.num}}{${r.den}}} = (${r.p}^{${r.den}})^{\\frac{${r.num}}{${r.den}}} = ${r.p}^{${r.num}} = ${value}$.`;
      return { q: `Tentukan nilai dari $${r.base}^{\\frac{${r.num}}{${r.den}}}$.`, correct: String(value), wrong, exp };
    }
    if (r.kind === "fracsum") {
      const v1 = Math.pow(intRoot(r.b1, r.d1), r.n1);
      const v2 = Math.pow(intRoot(r.b2, r.d2), r.n2);
      const value = v1 + v2;
      const wrong = [String(v1), String(v2), String(v1 + v2 + 2), String(v1 - v2), String(v1 * v2)];
      const exp =
        `Hitung tiap suku: $${r.b1}^{\\frac{${r.n1}}{${r.d1}}} = ${v1}$ dan $${r.b2}^{\\frac{${r.n2}}{${r.d2}}} = ${v2}$. ` +
        `Jadi hasilnya $${v1} + ${v2} = ${value}$.`;
      return {
        q: `Tentukan nilai dari $${r.b1}^{\\frac{${r.n1}}{${r.d1}}} + ${r.b2}^{\\frac{${r.n2}}{${r.d2}}}$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    const x = (r.c2 - r.c1) / (r.m1 - r.m2);
    if (!Number.isInteger(x)) throw new Error("Solusi eksponen tidak bulat.");
    const wrong = [String(x + 1), String(x - 1), String(-x), String(x + 2), String(2 * x)];
    const exp =
      `Ubah kedua ruas ke bilangan pokok yang sama, yaitu ${r.p}. ` +
      `Diperoleh $${r.p}^{${lin(r.m1, r.c1)}} = ${r.p}^{${lin(r.m2, r.c2)}}$, sehingga ${lin(r.m1, r.c1)} = ${lin(r.m2, r.c2)}. ` +
      `Menyelesaikan persamaan linear itu menghasilkan $x = ${x}$.`;
    return { q: `Tentukan nilai $x$ yang memenuhi $${r.eq}$.`, correct: String(x), wrong, exp };
  });

  return topicSeeds(
    "soal-matematika-eksponen",
    "eksponen",
    "Sifat dan persamaan eksponen",
    ["aljabar", "eksponen", "pangkat"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 8. Logaritma
// ---------------------------------------------------------------------------
function topikLogaritma(): ProblemSeed[] {
  type Row =
    | { kind: "eval"; base: number; arg: number }
    | { kind: "sum"; terms: Array<{ base: number; arg: number; sign: 1 | -1 }>; tex: string }
    | { kind: "shift"; base: number; k: number; m: number }
    | { kind: "linear"; base: number; a: number; c: number; m: number }
    | { kind: "product"; base: number; p: number; m: number };
  const rows: Row[] = [
    { kind: "eval", base: 2, arg: 8 },
    { kind: "eval", base: 3, arg: 81 },
    { kind: "eval", base: 5, arg: 125 },
    {
      kind: "sum",
      terms: [{ base: 2, arg: 4, sign: 1 }, { base: 2, arg: 8, sign: 1 }],
      tex: "\\log_2 4 + \\log_2 8",
    },
    {
      kind: "sum",
      terms: [{ base: 3, arg: 27, sign: 1 }, { base: 3, arg: 3, sign: -1 }],
      tex: "\\log_3 27 - \\log_3 3",
    },
    {
      kind: "sum",
      terms: [{ base: 2, arg: 32, sign: 1 }, { base: 3, arg: 9, sign: 1 }],
      tex: "\\log_2 32 + \\log_3 9",
    },
    {
      kind: "sum",
      terms: [{ base: 10, arg: 1000, sign: 1 }, { base: 10, arg: 100, sign: 1 }],
      tex: "\\log 1000 + \\log 100",
    },
    { kind: "shift", base: 2, k: 3, m: 4 },
    { kind: "linear", base: 3, a: 2, c: 1, m: 2 },
    { kind: "product", base: 2, p: 2, m: 5 },
  ];

  // Logaritma bulat dihitung dengan pembulatan lalu diverifikasi lewat pangkat.
  const intLog = (base: number, arg: number): number => {
    const value = Math.round(Math.log(arg) / Math.log(base));
    if (Math.abs(Math.pow(base, value) - arg) > 1e-6) throw new Error("Logaritma tidak bulat.");
    return value;
  };

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "eval") {
      const value = intLog(r.base, r.arg);
      const wrong = [String(value + 1), String(value - 1), String(-value), String(r.arg / r.base), String(value + 2)];
      const exp =
        `Gunakan definisi logaritma: $\\log_b a = c$ berarti $b^c = a$. ` +
        `Karena $${r.base}^{${value}} = ${r.arg}$, maka $\\log_${r.base} ${r.arg} = ${value}$.`;
      return { q: `Tentukan nilai dari $\\log_${r.base} ${r.arg}$.`, correct: String(value), wrong, exp };
    }
    if (r.kind === "sum") {
      const parts = r.terms.map((t) => intLog(t.base, t.arg));
      const value = r.terms.reduce((acc, t, i) => acc + t.sign * parts[i], 0);
      const wrong = [String(value + 1), String(value - 1), String(-value), String(value + 2), String(value * 2)];
      const detail = r.terms
        .map((t, i) => `$${t.base === 10 ? "\\log" : `\\log_${t.base}`} ${t.arg} = ${parts[i]}$`)
        .join(r.terms[0].sign > 0 ? " dan " : " serta ");
      const exp = `Hitung setiap suku dengan definisi logaritma: ${detail}. Jadi $${r.tex} = ${value}$.`;
      return { q: `Tentukan nilai dari $${r.tex}$.`, correct: String(value), wrong, exp };
    }
    if (r.kind === "shift") {
      const x = Math.pow(r.base, r.m) - r.k;
      const wrong = [String(x + 1), String(x - 1), String(Math.pow(r.base, r.m)), String(-x), String(x + 2)];
      const exp =
        `Ubah bentuk logaritma ke bentuk eksponen: $x + ${r.k} = ${r.base}^{${r.m}} = ${Math.pow(r.base, r.m)}$. ` +
        `Maka $x = ${Math.pow(r.base, r.m)} - ${r.k} = ${x}$.`;
      return {
        q: `Tentukan nilai $x$ yang memenuhi $\\log_${r.base}(x + ${r.k}) = ${r.m}$.`,
        correct: String(x),
        wrong,
        exp,
      };
    }
    if (r.kind === "linear") {
      const x = (Math.pow(r.base, r.m) + r.c) / r.a;
      if (!Number.isInteger(x)) throw new Error("Solusi logaritma linear tidak bulat.");
      const wrong = [String(x + 1), String(x - 1), String(Math.pow(r.base, r.m)), String(-x), String(x + 2)];
      const exp =
        `Ubah ke bentuk eksponen: $${r.a}x - ${r.c} = ${r.base}^{${r.m}} = ${Math.pow(r.base, r.m)}$. ` +
        `Maka $${r.a}x = ${Math.pow(r.base, r.m) + r.c}$ dan $x = ${x}$.`;
      return {
        q: `Tentukan nilai $x$ yang memenuhi $\\log_${r.base}(${r.a}x - ${r.c}) = ${r.m}$.`,
        correct: String(x),
        wrong,
        exp,
      };
    }
    const rhs = Math.pow(r.base, r.m);
    const x = Math.sqrt(rhs + r.p * r.p);
    if (!Number.isInteger(x)) throw new Error("Solusi logaritma produk tidak bulat.");
    const wrong = [String(x + 1), String(-x), String(rhs), String(x - 1), String(r.p * r.p)];
    const exp =
      `Gabungkan kedua logaritma: $\\log_${r.base}((x + ${r.p})(x - ${r.p})) = ${r.m}$. ` +
      `Bentuk eksponennya adalah $x^2 - ${r.p * r.p} = ${rhs}$, sehingga $x^2 = ${rhs + r.p * r.p}$. ` +
      `Karena $x > ${r.p}$, dipilih $x = ${x}$ (nilai negatif ditolak).`;
    return {
      q: `Tentukan nilai $x$ yang memenuhi $\\log_${r.base}(x + ${r.p}) + \\log_${r.base}(x - ${r.p}) = ${r.m}$.`,
      correct: String(x),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-logaritma",
    "logaritma",
    "Logaritma dan persamaan logaritma",
    ["aljabar", "logaritma", "eksponen"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 9. Barisan dan deret aritmetika
// ---------------------------------------------------------------------------
function topikBarisanAritmetika(): ProblemSeed[] {
  type Row =
    | { kind: "un"; a: number; b: number; n: number }
    | { kind: "diff"; p: number; up: number; q: number; uq: number }
    | { kind: "sum"; a: number; b: number; n: number }
    | { kind: "two"; p: number; up: number; q: number; uq: number; n: number }
    | { kind: "snformula"; ca: number; cb: number; n: number; tex: string };
  const rows: Row[] = [
    { kind: "un", a: 3, b: 4, n: 10 },
    { kind: "un", a: 10, b: -4, n: 8 },
    { kind: "un", a: 2, b: 7, n: 9 },
    { kind: "diff", p: 3, up: 11, q: 7, uq: 27 },
    { kind: "sum", a: 2, b: 3, n: 10 },
    { kind: "sum", a: 20, b: -2, n: 12 },
    { kind: "two", p: 3, up: 13, q: 7, uq: 29, n: 10 },
    { kind: "snformula", ca: 1, cb: 3, n: 5, tex: "S_n = n^2 + 3n" },
    { kind: "two", p: 3, up: 14, q: 5, uq: 46, n: 10 },
    { kind: "snformula", ca: 3, cb: -1, n: 7, tex: "S_n = 3n^2 - n" },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "un") {
      const value = r.a + (r.n - 1) * r.b;
      const wrong = [String(value + r.b), String(value - r.b), String(r.a + r.n * r.b), String(value + 2)];
      const exp =
        `Suku ke-$n$ barisan aritmetika adalah $U_n = a + (n-1)b$. ` +
        `Dengan $a = ${r.a}$, $b = ${r.b}$, dan $n = ${r.n}$, diperoleh ` +
        `$U_${r.n} = ${r.a} + (${r.n} - 1)(${r.b}) = ${r.a} + ${(r.n - 1) * r.b} = ${value}$.`;
      return {
        q: `Diketahui barisan aritmetika dengan suku pertama ${r.a} dan beda ${r.b}. Tentukan suku ke-${r.n}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "diff") {
      const b = (r.uq - r.up) / (r.q - r.p);
      if (!Number.isInteger(b)) throw new Error("Beda barisan tidak bulat.");
      const wrong = [String(b + 1), String(b - 1), String(-b), String(r.uq - r.up)];
      const exp =
        `Beda barisan aritmetika dapat dihitung dari dua suku: $b = \\frac{U_q - U_p}{q - p}$. ` +
        `Maka $b = \\frac{${r.uq} - ${r.up}}{${r.q} - ${r.p}} = \\frac{${r.uq - r.up}}{${r.q - r.p}} = ${b}$.`;
      return {
        q: `Pada barisan aritmetika, suku ke-${r.p} adalah ${r.up} dan suku ke-${r.q} adalah ${r.uq}. Tentukan beda barisan tersebut.`,
        correct: String(b),
        wrong,
        exp,
      };
    }
    if (r.kind === "sum") {
      const value = (r.n / 2) * (2 * r.a + (r.n - 1) * r.b);
      const wrong = [
        String(r.n * (2 * r.a + (r.n - 1) * r.b)),
        String(((r.n - 1) / 2) * (2 * r.a + (r.n - 2) * r.b)),
        String(value + 10),
        String(value - 10),
      ];
      const exp =
        `Jumlah $n$ suku pertama barisan aritmetika adalah $S_n = \\frac{n}{2}(2a + (n-1)b)$. ` +
        `Dengan $a = ${r.a}$, $b = ${r.b}$, dan $n = ${r.n}$, diperoleh ` +
        `$S_${r.n} = \\frac{${r.n}}{2}(2(${r.a}) + (${r.n} - 1)(${r.b})) = ${r.n / 2}(${2 * r.a + (r.n - 1) * r.b}) = ${value}$.`;
      return {
        q: `Tentukan jumlah ${r.n} suku pertama barisan aritmetika dengan suku pertama ${r.a} dan beda ${r.b}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "two") {
      const b = (r.uq - r.up) / (r.q - r.p);
      if (!Number.isInteger(b)) throw new Error("Beda barisan dua suku tidak bulat.");
      const a = r.up - (r.p - 1) * b;
      const value = a + (r.n - 1) * b;
      const wrong = [String(value + b), String(value - b), String(a + r.n * b), String(value + 2)];
      const exp =
        `Dari $U_${r.p} = ${r.up}$ dan $U_${r.q} = ${r.uq}$, beda barisan adalah ` +
        `$b = \\frac{${r.uq} - ${r.up}}{${r.q} - ${r.p}} = ${b}$. ` +
        `Suku pertama $a = U_${r.p} - (${r.p} - 1)b = ${r.up} - ${r.p - 1}(${b}) = ${a}$. ` +
        `Maka $U_${r.n} = ${a} + (${r.n} - 1)(${b}) = ${value}$.`;
      return {
        q: `Pada barisan aritmetika diketahui suku ke-${r.p} adalah ${r.up} dan suku ke-${r.q} adalah ${r.uq}. Tentukan suku ke-${r.n}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    const sn = r.ca * r.n * r.n + r.cb * r.n;
    const snPrev = r.ca * (r.n - 1) * (r.n - 1) + r.cb * (r.n - 1);
    const value = sn - snPrev;
    const wrong = [String(value + 1), String(value - 1), String(sn), String(value + 2)];
    const exp =
      `Suku ke-$n$ dapat diperoleh dari selisih jumlah: $U_n = S_n - S_{n-1}$. ` +
      `Dengan $${r.tex}$, diperoleh $S_${r.n} = ${sn}$ dan $S_${r.n - 1} = ${snPrev}$. ` +
      `Maka $U_${r.n} = ${sn} - ${snPrev} = ${value}$.`;
    return {
      q: `Diketahui jumlah $n$ suku pertama suatu barisan aritmetika adalah $${r.tex}$. Tentukan suku ke-${r.n}.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-barisan-aritmetika",
    "barisan-aritmetika",
    "Barisan dan deret aritmetika",
    ["barisan", "deret", "aritmetika"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 10. Barisan dan deret geometri
// ---------------------------------------------------------------------------
function topikBarisanGeometri(): ProblemSeed[] {
  type Row =
    | { kind: "un"; a: number; rn: number; rd: number; n: number }
    | { kind: "findr"; u2: number; u4: number }
    | { kind: "finda"; u3: number; u5: number }
    | { kind: "sum"; a: number; r: number; n: number }
    | { kind: "infinite"; a: number; rn: number; rd: number }
    | { kind: "findrInf"; a: number; s: number };
  const rows: Row[] = [
    { kind: "un", a: 2, rn: 3, rd: 1, n: 6 },
    { kind: "un", a: 64, rn: 1, rd: 2, n: 6 },
    { kind: "un", a: 48, rn: 1, rd: 2, n: 5 },
    { kind: "findr", u2: 6, u4: 54 },
    { kind: "finda", u3: 12, u5: 48 },
    { kind: "sum", a: 2, r: 3, n: 5 },
    { kind: "sum", a: 3, r: 2, n: 6 },
    { kind: "infinite", a: 18, rn: 1, rd: 3 },
    { kind: "infinite", a: 12, rn: 2, rd: 3 },
    { kind: "findrInf", a: 24, s: 36 },
  ];

  const ratioTex = (rn: number, rd: number) => (rd === 1 ? String(rn) : `\\frac{${rn}}{${rd}}`);
  const opt = (tex: string) => `$${tex}$`;
  const fracOpt = (n: number, d: number) => {
    const g = gcd(n, d);
    n /= g;
    d /= g;
    return d === 1 ? String(n) : `$${rat(n, d)}$`;
  };
  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "un") {
      const value = (r.a * Math.pow(r.rn, r.n - 1)) / Math.pow(r.rd, r.n - 1);
      if (!Number.isInteger(value)) throw new Error("Suku geometri tidak bulat.");
      const wrong = [
        fracOpt(r.a * Math.pow(r.rn, r.n), Math.pow(r.rd, r.n)),
        fracOpt(r.a * Math.pow(r.rn, r.n - 2), Math.pow(r.rd, r.n - 2)),
        String(value + 2),
        fracOpt(r.a * r.rn, r.rd),
      ];
      const exp =
        `Suku ke-$n$ barisan geometri adalah $U_n = a r^{n-1}$. ` +
        `Dengan $a = ${r.a}$, $r = ${ratioTex(r.rn, r.rd)}$, dan $n = ${r.n}$, diperoleh ` +
        `$U_${r.n} = ${r.a} \\cdot \\left(${ratioTex(r.rn, r.rd)}\\right)^{${r.n - 1}} = ${value}$.`;
      return {
        q: `Diketahui barisan geometri dengan suku pertama ${r.a} dan rasio $${ratioTex(r.rn, r.rd)}$. Tentukan suku ke-${r.n}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "findr") {
      const r2 = r.u4 / r.u2;
      const ratio = Math.sqrt(r2);
      if (!Number.isInteger(ratio)) throw new Error("Rasio geometri tidak bulat.");
      const wrong = [String(ratio + 1), String(ratio - 1), String(-ratio), String(r2)];
      const exp =
        `Bagi suku keempat dengan suku kedua: $\\frac{U_4}{U_2} = r^2$, sehingga $r^2 = \\frac{${r.u4}}{${r.u2}} = ${r2}$. ` +
        `Karena semua suku positif, $r = \\sqrt{${r2}} = ${ratio}$.`;
      return {
        q: `Suku kedua barisan geometri adalah ${r.u2} dan suku keempatnya ${r.u4}. Jika semua suku positif, tentukan rasio barisan tersebut.`,
        correct: String(ratio),
        wrong,
        exp,
      };
    }
    if (r.kind === "finda") {
      const r2 = r.u5 / r.u3;
      const ratio = Math.sqrt(r2);
      if (!Number.isInteger(ratio)) throw new Error("Rasio geometri tidak bulat.");
      const a = r.u3 / r2;
      const wrong = [String(a + 1), String(a - 1), String(a * ratio), String(r.u3 / ratio)];
      const exp =
        `Dari $\\frac{U_5}{U_3} = r^2$ diperoleh $r^2 = \\frac{${r.u5}}{${r.u3}} = ${r2}$, sehingga $r = ${ratio}$ (rasio positif). ` +
        `Karena $U_3 = a r^2 = ${r.u3}$, maka $a = \\frac{${r.u3}}{${r2}} = ${a}$.`;
      return {
        q: `Suku ketiga barisan geometri adalah ${r.u3} dan suku kelimanya ${r.u5}. Tentukan suku pertama barisan tersebut.`,
        correct: String(a),
        wrong,
        exp,
      };
    }
    if (r.kind === "sum") {
      const value = (r.a * (Math.pow(r.r, r.n) - 1)) / (r.r - 1);
      if (!Number.isInteger(value)) throw new Error("Jumlah geometri tidak bulat.");
      const wrong = [
        String(r.a * (Math.pow(r.r, r.n) - 1)),
        String((r.a * (Math.pow(r.r, r.n - 1) - 1)) / (r.r - 1)),
        String(value + r.a),
        String(value - r.a),
      ];
      const exp =
        `Jumlah $n$ suku pertama barisan geometri adalah $S_n = \\frac{a(r^n - 1)}{r - 1}$. ` +
        `Dengan $a = ${r.a}$, $r = ${r.r}$, dan $n = ${r.n}$, diperoleh ` +
        `$S_${r.n} = \\frac{${r.a}(${r.r}^{${r.n}} - 1)}{${r.r} - 1} = \\frac{${r.a}(${Math.pow(r.r, r.n)} - 1)}{${r.r - 1}} = ${value}$.`;
      return {
        q: `Tentukan jumlah ${r.n} suku pertama barisan geometri dengan suku pertama ${r.a} dan rasio ${r.r}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "infinite") {
      const value = (r.a * r.rd) / (r.rd - r.rn);
      if (!Number.isInteger(value)) throw new Error("Jumlah geometri tak hingga tidak bulat.");
      const correct = opt(String(value));
      const wrong = [
        opt(rat(r.a * r.rd, r.rd + r.rn)),
        opt(rat(r.a * (r.rd - r.rn), r.rd)),
        opt(rat(r.a * r.rd, r.rn - r.rd)),
        opt(String(value + 2)),
      ];
      const exp =
        `Rasio deret ini adalah $r = ${ratioTex(r.rn, r.rd)}$ dan $|r| < 1$, sehingga jumlah tak hingganya ` +
        `$S_\\infty = \\frac{a}{1-r} = \\frac{${r.a}}{1 - ${ratioTex(r.rn, r.rd)}} = ${value}$.`;
      return {
        q: `Tentukan jumlah tak hingga deret geometri dengan suku pertama ${r.a} dan rasio $${ratioTex(r.rn, r.rd)}$.`,
        correct,
        wrong,
        exp,
      };
    }
    // Diketahui S = s dan a, tentukan rasio r = (s - a)/s.
    const correct = `$${rat(r.s - r.a, r.s)}$`;
    const wrong = [
      `$${rat(r.a, r.s)}$`,
      `$${rat(r.s - r.a, r.a)}$`,
      `$${rat(r.s + r.a, r.s)}$`,
      `$${rat(r.s - r.a, r.s + r.a)}$`,
    ];
    const exp =
      `Gunakan rumus jumlah tak hingga $S_\\infty = \\frac{a}{1-r}$. ` +
      `Substitusi $S_\\infty = ${r.s}$ dan $a = ${r.a}$: $${r.s} = \\frac{${r.a}}{1-r}$, sehingga $1-r = \\frac{${r.a}}{${r.s}} = ${rat(r.a, r.s)}$. ` +
      `Maka $r = 1 - ${rat(r.a, r.s)} = ${rat(r.s - r.a, r.s)}$.`;
    return {
      q: `Jumlah tak hingga suatu deret geometri adalah ${r.s} dan suku pertamanya ${r.a}. Tentukan rasio deret tersebut.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-barisan-geometri",
    "barisan-geometri",
    "Barisan dan deret geometri",
    ["barisan", "deret", "geometri"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 11. Trigonometri dasar (sudut istimewa dan identitas)
// ---------------------------------------------------------------------------
function topikTrigonometriDasar(): ProblemSeed[] {
  const sinTable: Record<number, string> = {
    0: "0",
    30: "\\frac{1}{2}",
    45: "\\frac{\\sqrt{2}}{2}",
    60: "\\frac{\\sqrt{3}}{2}",
    90: "1",
    120: "\\frac{\\sqrt{3}}{2}",
    135: "\\frac{\\sqrt{2}}{2}",
    150: "\\frac{1}{2}",
    180: "0",
  };
  const cosTable: Record<number, string> = {
    0: "1",
    30: "\\frac{\\sqrt{3}}{2}",
    45: "\\frac{\\sqrt{2}}{2}",
    60: "\\frac{1}{2}",
    90: "0",
    120: "-\\frac{1}{2}",
    135: "-\\frac{\\sqrt{2}}{2}",
    150: "-\\frac{\\sqrt{3}}{2}",
    180: "-1",
  };
  const tanTable: Record<number, string> = {
    0: "0",
    30: "\\frac{\\sqrt{3}}{3}",
    45: "1",
    60: "\\sqrt{3}",
    120: "-\\sqrt{3}",
    135: "-1",
    150: "-\\frac{\\sqrt{3}}{3}",
    180: "0",
  };
  const opt = (tex: string) => `$${tex}$`;

  type Row =
    | { kind: "special"; fn: "sin" | "cos" | "tan"; deg: number }
    | { kind: "double"; deg: number }
    | { kind: "product"; deg: number }
    | { kind: "ratioSin"; opp: number; hyp: number }
    | { kind: "ratioCos"; adj: number; hyp: number };
  const rows: Row[] = [
    { kind: "special", fn: "sin", deg: 30 },
    { kind: "special", fn: "cos", deg: 45 },
    { kind: "special", fn: "tan", deg: 60 },
    { kind: "special", fn: "sin", deg: 150 },
    { kind: "special", fn: "cos", deg: 120 },
    { kind: "special", fn: "tan", deg: 135 },
    { kind: "double", deg: 30 },
    { kind: "product", deg: 45 },
    { kind: "ratioSin", opp: 3, hyp: 5 },
    { kind: "ratioCos", adj: 5, hyp: 13 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "special") {
      const table = r.fn === "sin" ? sinTable : r.fn === "cos" ? cosTable : tanTable;
      const value = table[r.deg];
      if (value === undefined) throw new Error(`Sudut ${r.deg} tidak ada di tabel.`);
      const correct = opt(value);
      let wrong: string[];
      if (r.fn === "sin" && r.deg === 30) wrong = [opt("\\frac{\\sqrt{3}}{2}"), opt("\\frac{\\sqrt{2}}{2}"), opt("1")];
      else if (r.fn === "cos" && r.deg === 45) wrong = [opt("\\frac{1}{2}"), opt("\\frac{\\sqrt{3}}{2}"), opt("1")];
      else if (r.fn === "tan" && r.deg === 60) wrong = [opt("\\frac{\\sqrt{3}}{3}"), opt("1"), opt("\\frac{1}{2}")];
      else if (r.fn === "sin" && r.deg === 150) wrong = [opt("\\frac{\\sqrt{3}}{2}"), opt("-\\frac{1}{2}"), opt("-\\frac{\\sqrt{3}}{2}")];
      else if (r.fn === "cos" && r.deg === 120) wrong = [opt("\\frac{1}{2}"), opt("-\\frac{\\sqrt{3}}{2}"), opt("\\frac{\\sqrt{3}}{2}")];
      else wrong = [opt("1"), opt("-\\sqrt{3}"), opt("-\\frac{\\sqrt{3}}{3}")];
      const exp =
        `Nilai fungsi trigonometri sudut istimewa dapat dibaca dari tabel. ` +
        `Sudut ${r.deg} derajat berada di kuadran ${Math.floor(r.deg / 90) + 1}. ` +
        `Dengan memperhatikan tanda fungsi pada kuadran tersebut, diperoleh $\\${r.fn} ${r.deg}^\\circ = ${value}$.`;
      return {
        q: `Tentukan nilai dari $\\${r.fn} ${r.deg}^\\circ$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "double") {
      const correct = opt(sinTable[2 * r.deg]);
      const wrong = [
        opt("\\frac{\\sqrt{3}}{4}"),
        opt(sinTable[r.deg]),
        opt(cosTable[r.deg]),
        opt("1"),
      ];
      const exp =
        `Gunakan identitas sudut rangkap $2\\sin\\alpha\\cos\\alpha = \\sin 2\\alpha$. ` +
        `Maka $2\\sin ${r.deg}^\\circ\\cos ${r.deg}^\\circ = \\sin ${2 * r.deg}^\\circ = ${sinTable[2 * r.deg]}$.`;
      return {
        q: `Tentukan nilai dari $2\\sin ${r.deg}^\\circ\\cos ${r.deg}^\\circ$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "product") {
      const correct = opt(rat(1, 2));
      const wrong = [opt("1"), opt("\\frac{\\sqrt{2}}{2}"), opt("\\frac{1}{4}")];
      const exp =
        `Gunakan nilai sudut istimewa: $\\sin 45^\\circ = \\frac{\\sqrt{2}}{2}$ dan $\\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$. ` +
        `Maka $\\sin 45^\\circ \\cos 45^\\circ = \\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{2}}{2} = \\frac{2}{4} = \\frac{1}{2}$.`;
      return {
        q: `Tentukan nilai dari $\\sin ${r.deg}^\\circ\\cos ${r.deg}^\\circ$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "ratioSin") {
      const adj = Math.sqrt(r.hyp * r.hyp - r.opp * r.opp);
      if (!Number.isInteger(adj)) throw new Error("Tripel Pythagoras tidak valid.");
      const correct = opt(rat(adj, r.hyp));
      const wrong = [opt(rat(r.opp, r.hyp)), opt(rat(r.hyp, adj)), opt(rat(r.hyp, r.opp))];
      const exp =
        `Karena $\\alpha$ lancip dan $\\sin\\alpha = \\frac{${r.opp}}{${r.hyp}}$, sisi di depan $\\alpha$ adalah ${r.opp} dan hipotenusanya ${r.hyp}. ` +
        `Sisi sampingnya $\\sqrt{${r.hyp}^2 - ${r.opp}^2} = ${adj}$. ` +
        `Maka $\\cos\\alpha = \\frac{${adj}}{${r.hyp}}$.`;
      return {
        q: `Diketahui $\\sin\\alpha = \\frac{${r.opp}}{${r.hyp}}$ dengan $\\alpha$ sudut lancip. Tentukan nilai $\\cos\\alpha$.`,
        correct,
        wrong,
        exp,
      };
    }
    const opp = Math.sqrt(r.hyp * r.hyp - r.adj * r.adj);
    if (!Number.isInteger(opp)) throw new Error("Tripel Pythagoras tidak valid.");
    const correct = opt(rat(opp, r.adj));
    const wrong = [opt(rat(r.adj, opp)), opt(rat(opp, r.hyp)), opt(rat(r.hyp, r.adj))];
    const exp =
      `Diketahui $\\cos\\beta = \\frac{${r.adj}}{${r.hyp}}$ dan $\\beta$ lancip, sehingga sisi samping ${r.adj} dan hipotenusa ${r.hyp}. ` +
      `Sisi depannya $\\sqrt{${r.hyp}^2 - ${r.adj}^2} = ${opp}$. ` +
      `Maka $\\tan\\beta = \\frac{\\text{de}}{\\text{sa}} = \\frac{${opp}}{${r.adj}}$.`;
    return {
      q: `Diketahui $\\cos\\beta = \\frac{${r.adj}}{${r.hyp}}$ dengan $\\beta$ sudut lancip. Tentukan nilai $\\tan\\beta$.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-trigonometri-dasar",
    "trigonometri-dasar",
    "Trigonometri sudut istimewa dan identitas",
    ["trigonometri", "sudut-istimewa", "identitas"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 12. Aturan sinus dan aturan kosinus
// ---------------------------------------------------------------------------
function topikAturanSinusKosinus(): ProblemSeed[] {
  const sinSq: Record<number, [number, number]> = {
    30: [1, 4], 45: [1, 2], 60: [3, 4], 90: [1, 1], 120: [3, 4], 135: [1, 2], 150: [1, 4],
  };
  const cosSq: Record<number, [number, number]> = {
    30: [3, 4], 45: [1, 2], 60: [1, 4], 90: [0, 1], 120: [1, 4], 135: [1, 2], 150: [3, 4],
  };
  const cosFrac: Record<number, [number, number]> = {
    60: [1, 2], 120: [-1, 2],
  };
  const opt = (tex: string) => `$${tex}$`;
  const degTex = (deg: number) => `$${deg}^\\circ$`;

  type Row =
    | { kind: "sinus"; knownLabel: string; targetLabel: string; known: number; knownAngle: number; targetAngle: number }
    | { kind: "cosine"; b: number; c: number; A: number }
    | { kind: "angle"; a: number; b: number; c: number; deg: number };
  const rows: Row[] = [
    { kind: "sinus", knownLabel: "a", targetLabel: "b", known: 10, knownAngle: 30, targetAngle: 45 },
    { kind: "sinus", knownLabel: "b", targetLabel: "c", known: 6, knownAngle: 60, targetAngle: 45 },
    { kind: "cosine", b: 3, c: 5, A: 120 },
    { kind: "cosine", b: 7, c: 8, A: 60 },
    { kind: "angle", a: 5, b: 8, c: 7, deg: 60 },
    { kind: "cosine", b: 4, c: 6, A: 60 },
    { kind: "sinus", knownLabel: "a", targetLabel: "b", known: 7, knownAngle: 30, targetAngle: 90 },
    { kind: "angle", a: 7, b: 8, c: 13, deg: 120 },
    { kind: "sinus", knownLabel: "a", targetLabel: "b", known: 12, knownAngle: 60, targetAngle: 45 },
    { kind: "cosine", b: 8, c: 7, A: 120 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "sinus") {
      const [nK, dK] = sinSq[r.knownAngle];
      const [nT, dT] = sinSq[r.targetAngle];
      if (!nK || !nT) throw new Error("Sudut sinus nol tidak didukung.");
      const target2Num = r.known * r.known * nT * dK;
      const target2Den = dT * nK;
      const correct = opt(sqrtRat(target2Num, target2Den));
      const inverted = opt(sqrtRat(r.known * r.known * nK * dT, dK * nT));
      const cosCandidates: string[] = [];
      const [cnK, cdK] = cosSq[r.knownAngle];
      const [cnT, cdT] = cosSq[r.targetAngle];
      if (cnK !== 0 && cnT !== 0) {
        cosCandidates.push(opt(sqrtRat(r.known * r.known * cnT * cdK, cdT * cnK)));
      }
      const wrong = [
        inverted,
        ...cosCandidates,
        String(r.known),
        opt(sqrtRat(4 * target2Num, target2Den)),
      ];
      const exp =
        `Gunakan aturan sinus: $\\frac{${r.targetLabel}}{\\sin ${r.targetAngle}^\\circ} = \\frac{${r.knownLabel}}{\\sin ${r.knownAngle}^\\circ}$. ` +
        `Maka $${r.targetLabel} = ${r.known} \\cdot \\frac{\\sin ${r.targetAngle}^\\circ}{\\sin ${r.knownAngle}^\\circ} = ${correct.replace(/\$/g, "")}$.`;
      return {
        q: `Pada segitiga $ABC$, panjang sisi $${r.knownLabel} = ${r.known}$ dan $\\angle ${r.knownLabel.toUpperCase()} = ${r.knownAngle}^\\circ$. Jika $\\angle ${r.targetLabel.toUpperCase()} = ${r.targetAngle}^\\circ$, tentukan panjang sisi $${r.targetLabel}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "cosine") {
      const [cn, cd] = cosFrac[r.A];
      if (cn === undefined) throw new Error("Sudut kosinus tidak didukung.");
      const a2 = r.b * r.b + r.c * r.c - (2 * r.b * r.c * cn) / cd;
      if (!Number.isInteger(a2) || a2 < 0) throw new Error("Sisi kosinus tidak valid.");
      const correct = opt(sqrtStr(a2));
      const plus2 = r.b * r.b + r.c * r.c + (2 * r.b * r.c * cn) / cd;
      const noCos2 = r.b * r.b + r.c * r.c;
      const wrong = [
        opt(sqrtStr(plus2)),
        opt(sqrtStr(noCos2)),
        opt(sqrtStr(4 * a2)),
        String(r.b + r.c),
      ];
      const exp =
        `Gunakan aturan kosinus: $a^2 = b^2 + c^2 - 2bc\\cos A$. ` +
        `Dengan $b = ${r.b}$, $c = ${r.c}$, dan $\\cos ${r.A}^\\circ = ${rat(cn, cd)}$, diperoleh ` +
        `$a^2 = ${r.b * r.b} + ${r.c * r.c} - 2(${r.b})(${r.c})\\left(${rat(cn, cd)}\\right) = ${a2}$, sehingga $a = ${sqrtStr(a2)}$.`;
      return {
        q: `Pada segitiga $ABC$, panjang sisi $b = ${r.b}$, $c = ${r.c}$, dan besar $\\angle A = ${r.A}^\\circ$. Tentukan panjang sisi $a$.`,
        correct,
        wrong,
        exp,
      };
    }
    const cosNum = r.a * r.a + r.b * r.b - r.c * r.c;
    const cosDen = 2 * r.a * r.b;
    const cosVal = cosNum / cosDen;
    const expected = Math.cos((r.deg * Math.PI) / 180);
    if (Math.abs(cosVal - expected) > 1e-9) throw new Error("Sudut tidak cocok dengan aturan kosinus.");
    const correct = degTex(r.deg);
    const wrong = [30, 45, 60, 90, 120, 135, 150].filter((d) => d !== r.deg).map(degTex);
    const exp =
      `Gunakan aturan kosinus untuk sudut $C$: $\\cos C = \\frac{a^2 + b^2 - c^2}{2ab}$. ` +
      `Maka $\\cos C = \\frac{${r.a * r.a} + ${r.b * r.b} - ${r.c * r.c}}{2(${r.a})(${r.b})} = ${rat(cosNum, cosDen)}$. ` +
      `Sudut lancip/tumpul yang sesuai adalah $C = ${r.deg}^\\circ$.`;
    return {
      q: `Pada segitiga $ABC$ dengan $a = ${r.a}$, $b = ${r.b}$, dan $c = ${r.c}$, tentukan besar sudut $C$ yang berhadapan dengan sisi $c$.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-aturan-sinus-kosinus",
    "aturan-sinus-kosinus",
    "Aturan sinus dan aturan kosinus",
    ["trigonometri", "segitiga", "aturan-sinus", "aturan-kosinus"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 13. Luas segitiga dengan trigonometri
// ---------------------------------------------------------------------------
function topikLuasSegitiga(): ProblemSeed[] {
  const sinSq: Record<number, [number, number]> = {
    30: [1, 4], 45: [1, 2], 60: [3, 4], 120: [3, 4], 135: [1, 2], 150: [1, 4],
  };
  const cosSq: Record<number, [number, number]> = {
    30: [3, 4], 45: [1, 2], 60: [1, 4], 120: [1, 4], 135: [1, 2], 150: [3, 4],
  };
  const opt = (tex: string) => `$${tex}$`;
  type Row =
    | { kind: "area"; a: number; b: number; deg: number }
    | { kind: "right"; p: number; q: number }
    | { kind: "findSin"; L: number; a: number; b: number }
    | { kind: "findAngle"; a: number; b: number; deg: number };
  const rows: Row[] = [
    { kind: "area", a: 8, b: 10, deg: 30 },
    { kind: "area", a: 10, b: 12, deg: 150 },
    { kind: "right", p: 9, q: 12 },
    { kind: "area", a: 6, b: 8, deg: 60 },
    { kind: "area", a: 5, b: 8, deg: 45 },
    { kind: "area", a: 9, b: 8, deg: 120 },
    { kind: "findSin", L: 12, a: 8, b: 6 },
    { kind: "area", a: 6, b: 10, deg: 135 },
    { kind: "area", a: 10, b: 14, deg: 120 },
    { kind: "findAngle", a: 8, b: 10, deg: 60 },
  ];

  const areaTex = (a: number, b: number, deg: number) => {
    const [sn, sd] = sinSq[deg];
    if (sn === undefined) throw new Error("Sudut luas tidak didukung.");
    return opt(sqrtRat(a * a * b * b * sn, 4 * sd));
  };

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "right") {
      const value = (r.p * r.q) / 2;
      const wrong = [String(r.p * r.q), String(r.p + r.q), String(Math.sqrt(r.p * r.p + r.q * r.q)), String(value / 2)];
      const exp =
        `Luas segitiga siku-siku adalah $\\frac{1}{2} \\times \\text{alas} \\times \\text{tinggi}$. ` +
        `Dengan alas ${r.p} dan tinggi ${r.q}, diperoleh $L = \\frac{1}{2}(${r.p})(${r.q}) = ${value}$.`;
      return {
        q: `Sebuah segitiga siku-siku memiliki panjang sisi tegak ${r.p} satuan dan ${r.q} satuan. Tentukan luas segitiga tersebut.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "findSin") {
      const sinC = (2 * r.L) / (r.a * r.b);
      const correct = opt(rat(2 * r.L, r.a * r.b));
      const wrong = [opt(rat(1, 3)), opt(rat(3, 4)), opt(rat(1, 4)), opt("1")];
      const exp =
        `Gunakan rumus luas $L = \\frac{1}{2}ab\\sin C$. Substitusi $L = ${r.L}$, $a = ${r.a}$, dan $b = ${r.b}$: ` +
        `$${r.L} = \\frac{1}{2}(${r.a})(${r.b})\\sin C = ${(r.a * r.b) / 2}\\sin C$. ` +
        `Maka $\\sin C = \\frac{${r.L}}{${(r.a * r.b) / 2}} = ${rat(2 * r.L, r.a * r.b)}$ (nilai ${sinC} bila ditulis desimal).`;
      return {
        q: `Diketahui luas segitiga $ABC$ adalah ${r.L} satuan luas, dengan $a = ${r.a}$ dan $b = ${r.b}$. Tentukan nilai $\\sin C$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "findAngle") {
      const Ltex = areaTex(r.a, r.b, r.deg);
      const [sn, sd] = sinSq[r.deg];
      const sinC = sqrtRat(sn, sd);
      const correct = `$${r.deg}^\\circ$`;
      const wrong = [30, 45, 90, 120].filter((d) => d !== r.deg).map((d) => `$${d}^\\circ$`);
      const exp =
        `Dari $L = \\frac{1}{2}ab\\sin C$ diperoleh $\\sin C = \\frac{2L}{ab}$. ` +
        `Dengan $L = ${Ltex.replace(/\$/g, "")}$, $a = ${r.a}$, dan $b = ${r.b}$, didapat ` +
        `$\\sin C = \\frac{${sinC}}{1}$ atau lebih tepatnya $\\sin C = \\frac{\\sqrt{${sn * sd}}}{${sd}}$ dengan nilai $\\frac{\\sqrt{3}}{2}$. ` +
        `Sudut lancip yang memenuhi adalah $C = ${r.deg}^\\circ$.`;
      return {
        q: `Diketahui luas segitiga $ABC$ adalah ${Ltex} satuan luas, dengan $a = ${r.a}$ dan $b = ${r.b}$. Jika sudut $C$ lancip, tentukan besar sudut $C$.`,
        correct,
        wrong,
        exp,
      };
    }
    const [sn, sd] = sinSq[r.deg];
    const [cn, cd] = cosSq[r.deg];
    const correct = areaTex(r.a, r.b, r.deg);
    const wrong = [
      opt(sqrtRat(r.a * r.a * r.b * r.b * sn, sd)),
      opt(sqrtRat(r.a * r.a * r.b * r.b * cn, 4 * cd)),
      opt(sqrtRat(r.a * r.a * r.b * r.b * sn, 2 * sd)),
      String(r.a + r.b),
      String(r.a * r.b),
    ];
    const exp =
      `Gunakan rumus luas segitiga $L = \\frac{1}{2}ab\\sin C$. ` +
      `Dengan $a = ${r.a}$, $b = ${r.b}$, dan $\\sin ${r.deg}^\\circ = ${sqrtRat(sn, sd)}$, diperoleh ` +
      `$L = \\frac{1}{2}(${r.a})(${r.b})\\left(${sqrtRat(sn, sd)}\\right) = ${correct.replace(/\$/g, "")}$.`;
    return {
      q: `Tentukan luas segitiga yang memiliki panjang sisi $a = ${r.a}$, $b = ${r.b}$, dan sudut apit $C = ${r.deg}^\\circ$.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-luas-segitiga-trigonometri",
    "luas-segitiga-trigonometri",
    "Luas segitiga dengan trigonometri",
    ["trigonometri", "luas-segitiga", "geometri"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 14. Vektor
// ---------------------------------------------------------------------------
function topikVektor(): ProblemSeed[] {
  const vec = (x: number, y: number) => `(${x}, ${y})`;
  const vecOpt = (x: number, y: number) => `$${vec(x, y)}$`;
  const opt = (tex: string) => `$${tex}$`;
  type Row =
    | { kind: "length"; ax: number; ay: number }
    | { kind: "dot"; ax: number; ay: number; bx: number; by: number }
    | { kind: "sum"; ax: number; ay: number; bx: number; by: number }
    | { kind: "mid"; ax: number; ay: number; bx: number; by: number }
    | { kind: "proj"; ax: number; ay: number; bx: number; by: number; which: "aOnB" | "bOnA" }
    | { kind: "angle"; ax: number; ay: number; bx: number; by: number }
    | { kind: "lincomb"; ax: number; ay: number; bx: number; by: number; k: number; l: number }
    | { kind: "sumlen"; ax: number; ay: number; bx: number; by: number }
    | { kind: "perp"; ay: number; bx: number; by: number };
  const rows: Row[] = [
    { kind: "length", ax: 3, ay: 4 },
    { kind: "dot", ax: 2, ay: -3, bx: 5, by: 1 },
    { kind: "sum", ax: 2, ay: 3, bx: 4, by: -1 },
    { kind: "mid", ax: 1, ay: 2, bx: 7, by: 10 },
    { kind: "proj", ax: 6, ay: 8, bx: 3, by: 4, which: "aOnB" },
    { kind: "proj", ax: 3, ay: 4, bx: 6, by: -8, which: "bOnA" },
    { kind: "angle", ax: 1, ay: 0, bx: 1, by: 1 },
    { kind: "lincomb", ax: 4, ay: -2, bx: 1, by: 3, k: 2, l: -1 },
    { kind: "sumlen", ax: 2, ay: 5, bx: -3, by: 1 },
    { kind: "perp", ay: 6, bx: 3, by: -2 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "length") {
      const value = Math.sqrt(r.ax * r.ax + r.ay * r.ay);
      const correct = opt(sqrtStr(r.ax * r.ax + r.ay * r.ay));
      const wrong = [
        String(r.ax + r.ay),
        String(Math.abs(r.ax - r.ay)),
        String(r.ax * r.ax + r.ay * r.ay),
        opt(sqrtStr(r.ax * r.ax + r.ay * r.ay + 2)),
      ];
      const exp =
        `Panjang vektor $\\vec{a} = (x, y)$ adalah $|\\vec{a}| = \\sqrt{x^2 + y^2}$. ` +
        `Maka $|\\vec{a}| = \\sqrt{${r.ax}^2 + ${par(r.ay)}^2} = \\sqrt{${r.ax * r.ax} + ${r.ay * r.ay}} = ${sqrtStr(r.ax * r.ax + r.ay * r.ay)}$.`;
      return {
        q: `Diketahui vektor $\\vec{a} = ${vec(r.ax, r.ay)}$. Tentukan panjang vektor $\\vec{a}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "dot") {
      const value = r.ax * r.bx + r.ay * r.by;
      const wrong = [
        String(r.ax * r.bx - r.ay * r.by),
        String(r.ax * r.by + r.ay * r.bx),
        String(r.ax * r.ay + r.bx * r.by),
        String(-value),
      ];
      const exp =
        `Hasil kali titik dua vektor adalah $\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y$. ` +
        `Maka $\\vec{a} \\cdot \\vec{b} = (${r.ax})(${r.bx}) + (${par(r.ay)})(${r.by}) = ${r.ax * r.bx} + ${par(r.ay * r.by)} = ${value}$.`;
      return {
        q: `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan hasil $\\vec{a} \\cdot \\vec{b}$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "sum") {
      const correct = vecOpt(r.ax + r.bx, r.ay + r.by);
      const wrong = [
        vecOpt(r.ax + r.bx, r.ay - r.by),
        vecOpt(r.ax - r.bx, r.ay + r.by),
        vecOpt(r.ax * r.bx, r.ay * r.by),
      ];
      const exp =
        `Penjumlahan vektor dilakukan per komponen: $\\vec{a} + \\vec{b} = (a_x + b_x, a_y + b_y)$. ` +
        `Maka $\\vec{a} + \\vec{b} = (${r.ax} + ${r.bx}, ${par(r.ay)} + ${par(r.by)}) = ${vec(r.ax + r.bx, r.ay + r.by)}$.`;
      return {
        q: `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan vektor $\\vec{a} + \\vec{b}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "mid") {
      const mx = (r.ax + r.bx) / 2;
      const my = (r.ay + r.by) / 2;
      if (!Number.isInteger(mx) || !Number.isInteger(my)) throw new Error("Titik tengah tidak bulat.");
      const correct = vecOpt(mx, my);
      const wrong = [
        vecOpt(r.ax + r.bx, r.ay + r.by),
        vecOpt((r.bx - r.ax) / 2, (r.by - r.ay) / 2),
        vecOpt(r.ax, r.by),
      ];
      const exp =
        `Titik tengah ruas garis $AB$ adalah $\\left(\\frac{x_A + x_B}{2}, \\frac{y_A + y_B}{2}\\right)$. ` +
        `Maka titik tengahnya $\\left(\\frac{${r.ax} + ${r.bx}}{2}, \\frac{${r.ay} + ${r.by}}{2}\\right) = ${vec(mx, my)}$.`;
      return {
        q: `Diketahui titik $A(${r.ax}, ${r.ay})$ dan $B(${r.bx}, ${r.by})$. Tentukan koordinat titik tengah ruas garis $AB$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "proj") {
      const dot = r.ax * r.bx + r.ay * r.by;
      const lenA = Math.sqrt(r.ax * r.ax + r.ay * r.ay);
      const lenB = Math.sqrt(r.bx * r.bx + r.by * r.by);
      if (!Number.isInteger(lenA) || !Number.isInteger(lenB)) throw new Error("Panjang vektor proyeksi tidak bulat.");
      const onB = r.which === "aOnB";
      const den = onB ? lenB : lenA;
      const other = onB ? lenA : lenB;
      const correct = opt(rat(dot, den));
      const wrong = [
        opt(rat(dot, other)),
        String(dot),
        String(den),
        opt(rat(-dot, den)),
      ];
      const exp =
        `Proyeksi skalar $\\vec{a}$ pada $\\vec{b}$ adalah $\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{b}|}$. ` +
        `Di sini $\\vec{a} \\cdot \\vec{b} = ${dot}$, $|\\vec{a}| = ${lenA}$, dan $|\\vec{b}| = ${lenB}$. ` +
        (onB
          ? `Maka proyeksi skalar $\\vec{a}$ pada $\\vec{b}$ adalah $\\frac{${dot}}{${lenB}} = ${rat(dot, lenB)}$.`
          : `Karena yang diminta proyeksi $\\vec{b}$ pada $\\vec{a}$, gunakan $\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}|} = \\frac{${dot}}{${lenA}} = ${rat(dot, lenA)}$.`);
      return {
        q: onB
          ? `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan proyeksi skalar $\\vec{a}$ pada $\\vec{b}$.`
          : `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan proyeksi skalar $\\vec{b}$ pada $\\vec{a}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "angle") {
      const dot = r.ax * r.bx + r.ay * r.by;
      const lenA = Math.sqrt(r.ax * r.ax + r.ay * r.ay);
      const lenB = Math.sqrt(r.bx * r.bx + r.by * r.by);
      const cosVal = dot / (lenA * lenB);
      const deg = Math.round((Math.acos(cosVal) * 180) / Math.PI);
      const correct = `$${deg}^\\circ$`;
      const wrong = [30, 45, 60, 90].filter((d) => d !== deg).map((d) => `$${d}^\\circ$`);
      const exp =
        `Gunakan $\\cos\\theta = \\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}$. ` +
        `Diperoleh $\\vec{a} \\cdot \\vec{b} = ${dot}$, $|\\vec{a}| = ${lenA}$, dan $|\\vec{b}| = ${lenB}$, sehingga ` +
        `$\\cos\\theta = \\frac{${dot}}{${lenA}\\sqrt{${r.bx * r.bx + r.by * r.by}}}$. Nilai ini sama dengan $\\cos ${deg}^\\circ$, jadi sudutnya $${deg}^\\circ$.`;
      return {
        q: `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan besar sudut antara kedua vektor tersebut.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "lincomb") {
      const cx = r.k * r.ax + r.l * r.bx;
      const cy = r.k * r.ay + r.l * r.by;
      const correct = vecOpt(cx, cy);
      const wrong = [
        vecOpt(r.k * r.ax + r.l * r.bx, r.k * r.ay - r.l * r.by),
        vecOpt(r.l * r.ax + r.k * r.bx, r.l * r.ay + r.k * r.by),
        vecOpt(r.k * r.ax - r.l * r.bx, r.k * r.ay + r.l * r.by),
      ];
      const exp =
        `Kalikan setiap vektor dengan skalar lalu jumlahkan per komponen. ` +
        `$2\\vec{a} - \\vec{b} = (2 \\cdot ${r.ax} - ${r.bx}, 2 \\cdot ${par(r.ay)} - ${par(r.by)}) = ${vec(cx, cy)}$.`;
      return {
        q: `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan vektor $2\\vec{a} - \\vec{b}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "sumlen") {
      const sx = r.ax + r.bx;
      const sy = r.ay + r.by;
      const correct = opt(sqrtStr(sx * sx + sy * sy));
      const wrong = [
        opt(sqrtStr(r.ax * r.ax + r.ay * r.ay + r.bx * r.bx + r.by * r.by)),
        String(Math.abs(sx) + Math.abs(sy)),
        opt(sqrtStr((r.ax - r.bx) * (r.ax - r.bx) + (r.ay - r.by) * (r.ay - r.by))),
        String(sx * sx + sy * sy),
      ];
      const exp =
        `Hitung resultan terlebih dahulu: $\\vec{a} + \\vec{b} = (${r.ax} + ${par(r.bx)}, ${r.ay} + ${par(r.by)}) = ${vec(sx, sy)}$. ` +
        `Panjangnya $\\sqrt{${sx}^2 + ${par(sy)}^2} = \\sqrt{${sx * sx + sy * sy}} = ${sqrtStr(sx * sx + sy * sy)}$.`;
      return {
        q: `Diketahui $\\vec{a} = ${vec(r.ax, r.ay)}$ dan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan panjang vektor $\\vec{a} + \\vec{b}$.`,
        correct,
        wrong,
        exp,
      };
    }
    const x = (-r.ay * r.by) / r.bx;
    if (!Number.isInteger(x)) throw new Error("Nilai x tegak lurus tidak bulat.");
    const wrong = [String(-x), String(r.ay), String(x + 2), String(x + 5)];
    const exp =
      `Dua vektor tegak lurus jika hasil kali titiknya nol: $\\vec{a} \\cdot \\vec{b} = 0$. ` +
      `Maka $(x)(${r.bx}) + (${r.ay})(${par(r.by)}) = 0$, yaitu $${r.bx}x ${r.ay * r.by < 0 ? "+" : "-"} ${Math.abs(r.ay * r.by)} = 0$. ` +
      `Dengan demikian $${r.bx}x = ${-r.ay * r.by}$ dan $x = ${x}$.`;
    return {
      q: `Vektor $\\vec{a} = (x, ${r.ay})$ tegak lurus dengan $\\vec{b} = ${vec(r.bx, r.by)}$. Tentukan nilai $x$.`,
      correct: String(x),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-vektor",
    "vektor",
    "Vektor: resultan, titik tengah, dan proyeksi",
    ["vektor", "dot-product", "geometri-analitik"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 15. Limit fungsi
// ---------------------------------------------------------------------------
function topikLimit(): ProblemSeed[] {
  const opt = (tex: string) => `$${tex}$`;
  const polyTex = (coeffs: number[]) => {
    const parts: string[] = [];
    const push = (coef: number, body: string) => {
      if (coef === 0) return;
      const mag = Math.abs(coef) === 1 && body !== "" ? body : `${Math.abs(coef)}${body}`;
      if (parts.length === 0) parts.push(coef > 0 ? mag : `-${mag}`);
      else parts.push(`${coef > 0 ? "+" : "-"} ${mag}`);
    };
    push(coeffs[0] ?? 0, "");
    push(coeffs[1] ?? 0, "x");
    push(coeffs[2] ?? 0, "x^2");
    return parts.length ? parts.join(" ") : "0";
  };
  const xMinus = (r: number) => (r === 0 ? "x" : r > 0 ? `x - ${r}` : `x + ${-r}`);
  type Row =
    | { kind: "poly"; coeffs: number[]; x: number }
    | { kind: "factor"; a: number; b: number; c: number; r: number }
    | { kind: "ratio"; numOther: number; denOther: number; r: number }
    | { kind: "conj"; a: number; r: number; b: number }
    | { kind: "inf"; p: number; q: number };
  const rows: Row[] = [
    { kind: "poly", coeffs: [1, 3], x: 2 },
    { kind: "poly", coeffs: [1, -4, 1], x: 3 },
    { kind: "factor", a: 1, b: 0, c: -4, r: 2 },
    { kind: "factor", a: 1, b: 0, c: -9, r: 3 },
    { kind: "factor", a: 1, b: 0, c: -16, r: 4 },
    { kind: "factor", a: 2, b: -3, c: -2, r: 2 },
    { kind: "ratio", numOther: 2, denOther: -2, r: 3 },
    { kind: "conj", a: 4, r: 0, b: 2 },
    { kind: "conj", a: 7, r: 2, b: 3 },
    { kind: "inf", p: 6, q: 3 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "poly") {
      const value = r.coeffs.reduce((acc, coef, i) => acc + coef * Math.pow(r.x, i), 0);
      const wrong = [String(value + 1), String(value - 1), String(-value), String(value + 2)];
      const exp =
        `Untuk limit fungsi polinomial, substitusikan nilai $x$ langsung ke fungsi. ` +
        `Maka $\\lim_{x \\to ${r.x}} (${polyTex(r.coeffs)}) = ${polyTex(r.coeffs).replace(/x/g, `(${r.x})`)} = ${value}$.`;
      return {
        q: `Tentukan nilai $\\lim_{x \\to ${r.x}} (${polyTex(r.coeffs)})$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "factor") {
      const value = 2 * r.a * r.r + r.b;
      const quotient = lin(r.a, r.b + r.a * r.r);
      const num = quad(r.a, r.b, r.c).replace(" = 0", "");
      const wrong = [String(value + 1), String(value - 1), String(-value), String(2 * value)];
      const exp =
        `Substitusi langsung menghasilkan bentuk $\\frac{0}{0}$, sehingga perlu difaktorkan. ` +
        `Pembilang $${num}$ dapat ditulis sebagai $(x - ${r.r})(${quotient})$. ` +
        `Setelah faktor $(x - ${r.r})$ dicoret, limitnya menjadi $\\lim_{x \\to ${r.r}} (${quotient}) = ${value}$.`;
      return {
        q: `Tentukan nilai $\\lim_{x \\to ${r.r}} \\frac{${num}}{${xMinus(r.r)}}$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "ratio") {
      const num = (r.r - r.numOther) / (r.r - r.denOther);
      if (!Number.isInteger(num) && !Number.isFinite(num)) throw new Error("Limit rasio tidak valid.");
      const correct = opt(rat(r.r - r.numOther, r.r - r.denOther));
      const wrong = [
        opt(rat(r.r - r.denOther, r.r - r.numOther)),
        opt(rat(-(r.r - r.numOther), r.r - r.denOther)),
        opt(rat(r.r - r.numOther + 1, r.r - r.denOther)),
        "0",
      ];
      const numTex = quad(1, -(r.numOther + r.r), r.numOther * r.r).replace(" = 0", "");
      const denTex = quad(1, -(r.denOther + r.r), r.denOther * r.r).replace(" = 0", "");
      const exp =
        `Faktorkan pembilang dan penyebut. Pembilang $${numTex} = (${lin(1, -r.numOther)})(${xMinus(r.r)})$, ` +
        `sedangkan penyebut $${denTex} = (${lin(1, -r.denOther)})(${xMinus(r.r)})$. ` +
        `Faktor $(${xMinus(r.r)})$ dicoret, lalu substitusi $x = ${r.r}$: ` +
        `$\\frac{${r.r} - ${par(r.numOther)}}{${r.r} - ${par(r.denOther)}} = ${rat(r.r - r.numOther, r.r - r.denOther)}$.`;
      return {
        q: `Tentukan nilai $\\lim_{x \\to ${r.r}} \\frac{${numTex}}{${denTex}}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "conj") {
      const value = 1 / (2 * r.b);
      if (!Number.isFinite(value)) throw new Error("Limit konjugat tidak valid.");
      const correct = opt(rat(1, 2 * r.b));
      const wrong = [opt(rat(1, r.b)), opt(rat(-1, 2 * r.b)), opt(rat(2, r.b)), opt(String(r.b))];
      const exp =
        `Kalikan pembilang dan penyebut dengan sekawan $\\sqrt{x + ${r.a}} + ${r.b}$. ` +
        `Pembilang menjadi $(x + ${r.a}) - ${r.b * r.b} = ${xMinus(r.r)}$. ` +
        `Setelah $(${xMinus(r.r)})$ dicoret, limitnya $\\lim_{x \\to ${r.r}} \\frac{1}{\\sqrt{x + ${r.a}} + ${r.b}} = \\frac{1}{${r.b} + ${r.b}} = ${rat(1, 2 * r.b)}$.`;
      return {
        q: `Tentukan nilai $\\lim_{x \\to ${r.r}} \\frac{\\sqrt{x + ${r.a}} - ${r.b}}{${xMinus(r.r)}}$.`,
        correct,
        wrong,
        exp,
      };
    }
    const value = r.p / r.q;
    const correct = opt(rat(r.p, r.q));
    const wrong = [String(value + 1), String(-value), String(r.p * r.q), String(r.p + r.q)];
    const exp =
      `Untuk limit di tak hingga pada fungsi rasional, bandingkan pangkat tertinggi pembilang dan penyebut. ` +
      `Keduanya berpangkat dua, sehingga limitnya adalah rasio koefisien $x^2$: $\\frac{${r.p}}{${r.q}} = ${rat(r.p, r.q)}$.`;
    return {
      q: `Tentukan nilai $\\lim_{x \\to \\infty} \\frac{${polyTex([1, -2, r.p])}}{${polyTex([-4, 1, r.q])}}$.`,
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-limit-fungsi",
    "limit-fungsi",
    "Limit fungsi aljabar",
    ["limit", "kalkulus", "aljabar"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 16. Turunan fungsi aljabar
// ---------------------------------------------------------------------------
function topikTurunan(): ProblemSeed[] {
  const opt = (tex: string) => `$${tex}$`;
  const polyDesc = (coeffs: number[]) => {
    const parts: string[] = [];
    for (let i = coeffs.length - 1; i >= 0; i--) {
      const coef = coeffs[i];
      if (!coef) continue;
      const body = i === 0 ? "" : i === 1 ? "x" : `x^${i}`;
      const mag = Math.abs(coef) === 1 && i > 0 ? body : `${Math.abs(coef)}${body}`;
      if (parts.length === 0) parts.push(coef > 0 ? mag : `-${mag}`);
      else parts.push(`${coef > 0 ? "+" : "-"} ${mag}`);
    }
    return parts.length ? parts.join(" ") : "0";
  };
  const derivCoeffs = (coeffs: number[]) => coeffs.map((c, i) => (i === 0 ? 0 : c * i)).slice(1);
  const evalPoly = (coeffs: number[], x: number) => coeffs.reduce((acc, c, i) => acc + c * Math.pow(x, i), 0);

  type Row =
    | { kind: "polyval"; coeffs: number[]; x: number; display: string; ask: "value" | "gradient" }
    | { kind: "extreme"; coeffs: number[]; type: "max" | "min" };
  const rows: Row[] = [
    { kind: "polyval", coeffs: [7, -4, 3], x: 2, display: "3x^2 - 4x + 7", ask: "value" },
    { kind: "polyval", coeffs: [0, 2, 0, 5], x: 1, display: "5x^3 + 2x", ask: "value" },
    { kind: "polyval", coeffs: [0, 0, -3, 0, 1], x: -1, display: "x^4 - 3x^2", ask: "value" },
    { kind: "polyval", coeffs: [-3, -5, 2], x: 2, display: "(2x + 1)(x - 3)", ask: "value" },
    { kind: "polyval", coeffs: [-2, 3, -2, 3], x: 1, display: "(x^2 + 1)(3x - 2)", ask: "value" },
    { kind: "polyval", coeffs: [0, 4, -3, 1], x: 2, display: "x^3 - 3x^2 + 4x", ask: "gradient" },
    { kind: "polyval", coeffs: [1, -4, 0, 1], x: -1, display: "x^3 - 4x + 1", ask: "gradient" },
    { kind: "extreme", coeffs: [1, 9, -6, 1], type: "max" },
    { kind: "extreme", coeffs: [4, -3, 0, 1], type: "max" },
    { kind: "extreme", coeffs: [5, -12, 0, 1], type: "min" },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "polyval") {
      const dc = derivCoeffs(r.coeffs);
      const value = dc.reduce((acc, c, i) => acc + c * Math.pow(r.x, i), 0);
      const wrong = [String(value + 1), String(value - 1), String(-value), String(value + 2)];
      const exp =
        `Turunkan setiap suku dengan aturan pangkat: jika $f(x) = ax^n$, maka $f'(x) = nax^{n-1}$. ` +
        `Dari $f(x) = ${r.display}$ diperoleh $f'(x) = ${polyDesc(dc)}$. ` +
        `Substitusi $x = ${r.x}$: $f'(${r.x}) = ${value}$.`;
      const q = r.ask === "gradient"
        ? `Tentukan gradien garis singgung kurva $y = ${r.display}$ di titik dengan $x = ${r.x}$.`
        : `Diketahui $f(x) = ${r.display}$. Tentukan nilai $f'(${r.x})$.`;
      return { q, correct: String(value), wrong, exp };
    }
    const a3 = 3 * r.coeffs[3];
    const b2 = 2 * r.coeffs[2];
    const c1 = r.coeffs[1];
    const disc = b2 * b2 - 4 * a3 * c1;
    const sd = Math.sqrt(disc);
    if (!Number.isInteger(sd)) throw new Error("Akar turunan bukan bilangan bulat.");
    const roots = [(-b2 + sd) / (2 * a3), (-b2 - sd) / (2 * a3)].filter((v, i, arr) => arr.indexOf(v) === i);
    const second = (x: number) => 6 * r.coeffs[3] * x + 2 * r.coeffs[2];
    const chosen = roots.find((x) => (r.type === "max" ? second(x) < 0 : second(x) > 0));
    if (chosen === undefined) throw new Error("Titik ekstrem tidak ditemukan.");
    const value = evalPoly(r.coeffs, chosen);
    const other = roots.find((x) => x !== chosen);
    const otherValue = other === undefined ? value + 2 : evalPoly(r.coeffs, other);
    const wrong = [String(otherValue), String(value + 1), String(value - 1), String(-value)];
    const exp =
      `Turunan pertama $f(x) = ${polyDesc(r.coeffs)}$ adalah $f'(x) = ${polyDesc(derivCoeffs(r.coeffs))}$. ` +
      `Titik stasioner diperoleh dari $f'(x) = 0$, yaitu $x = ${roots.join("$ atau $x = ")}$. ` +
      `Turunan kedua $f''(x) = ${polyDesc(derivCoeffs(derivCoeffs(r.coeffs)))}$ bernilai ${second(chosen)} di $x = ${chosen}$, ` +
      `sehingga titik itu merupakan titik ${r.type === "max" ? "maksimum" : "minimum"} lokal. ` +
      `Nilai fungsinya $f(${chosen}) = ${value}$.`;
    return {
      q: `Tentukan nilai ${r.type === "max" ? "maksimum" : "minimum"} lokal dari fungsi $f(x) = ${polyDesc(r.coeffs)}$.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-turunan-aljabar",
    "turunan-aljabar",
    "Turunan fungsi aljabar",
    ["turunan", "kalkulus", "gradien"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 17. Integral tentu dan luas daerah
// ---------------------------------------------------------------------------
function topikIntegral(): ProblemSeed[] {
  const opt = (tex: string) => `$${tex}$`;
  interface Q { n: number; d: number }
  const q = (n: number, d: number): Q => {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  };
  const qadd = (x: Q, y: Q) => q(x.n * y.d + y.n * x.d, x.d * y.d);
  const qsub = (x: Q, y: Q) => q(x.n * y.d - y.n * x.d, x.d * y.d);
  const qmul = (x: Q, y: Q) => q(x.n * y.n, x.d * y.d);
  const polyDesc = (coeffs: number[]) => {
    const parts: string[] = [];
    for (let i = coeffs.length - 1; i >= 0; i--) {
      const coef = coeffs[i];
      if (!coef) continue;
      const body = i === 0 ? "" : i === 1 ? "x" : `x^${i}`;
      const mag = Math.abs(coef) === 1 && i > 0 ? body : `${Math.abs(coef)}${body}`;
      if (parts.length === 0) parts.push(coef > 0 ? mag : `-${mag}`);
      else parts.push(`${coef > 0 ? "+" : "-"} ${mag}`);
    }
    return parts.length ? parts.join(" ") : "0";
  };
  const antiTex = (coeffs: number[]) => {
    const parts: string[] = [];
    for (let i = coeffs.length - 1; i >= 0; i--) {
      const coef = coeffs[i];
      if (!coef) continue;
      const den = i + 1;
      const body = i === 0 ? "x" : i === 1 ? "x^2" : `x^${i + 1}`;
      const c = rat(coef, den);
      const mag = c === "1" ? body : c === "-1" ? `-${body}` : `${c}${body}`;
      if (parts.length === 0) parts.push(mag);
      else {
        const positive = coef > 0;
        parts.push(`${positive ? "+" : "-"} ${positive ? mag : mag.replace(/^-/, "")}`);
      }
    }
    return parts.length ? parts.join(" ") : "0";
  };
  const antiValue = (coeffs: number[], x: number): Q => {
    let total: Q = { n: 0, d: 1 };
    for (let i = 0; i < coeffs.length; i++) {
      const term = qmul(q(coeffs[i], i + 1), q(Math.pow(x, i + 1), 1));
      total = qadd(total, term);
    }
    return total;
  };
  const integralValue = (coeffs: number[], a: number, b: number): Q => qsub(antiValue(coeffs, b), antiValue(coeffs, a));

  type Row =
    | { kind: "integral"; coeffs: number[]; a: number; b: number }
    | { kind: "area"; coeffs: number[]; a: number; b: number; tex: string };
  const rows: Row[] = [
    { kind: "integral", coeffs: [0, 0, 3], a: 0, b: 2 },
    { kind: "integral", coeffs: [1, 2], a: 1, b: 2 },
    { kind: "integral", coeffs: [0, 2, 3], a: 0, b: 1 },
    { kind: "integral", coeffs: [0, -2, 6], a: 1, b: 2 },
    { kind: "integral", coeffs: [0, 2, 1], a: 0, b: 2 },
    {
      kind: "area",
      coeffs: [0, 0, 1],
      a: 0,
      b: 2,
      tex: "Tentukan luas daerah yang dibatasi kurva $y = x^2$, sumbu $x$, garis $x = 0$, dan garis $x = 2$.",
    },
    { kind: "integral", coeffs: [1, 0, 1], a: -1, b: 1 },
    {
      kind: "area",
      coeffs: [4, 0, -1],
      a: 0,
      b: 2,
      tex: "Tentukan luas daerah yang dibatasi kurva $y = 4 - x^2$, sumbu $x$, garis $x = 0$, dan garis $x = 2$.",
    },
    {
      kind: "area",
      coeffs: [0, 1, -1],
      a: 0,
      b: 1,
      tex: "Tentukan luas daerah yang dibatasi kurva $y = x$ dan $y = x^2$ pada interval $0 \\le x \\le 1$.",
    },
    {
      kind: "area",
      coeffs: [-3, 4, -1],
      a: 1,
      b: 3,
      tex: "Tentukan luas daerah yang dibatasi kurva $y = x^2 - 4x + 3$ dan sumbu $x$.",
    },
  ];

  const drafts: Draft[] = rows.map((r) => {
    const value = integralValue(r.coeffs, r.a, r.b);
    const correct = opt(rat(value.n, value.d));
    const upper = antiValue(r.coeffs, r.b);
    const wrong = [
      opt(rat(upper.n, upper.d)),
      opt(rat(-value.n, value.d)),
      opt(rat(value.n + 1, value.d)),
      opt(rat(value.n - 1, value.d)),
    ];
    const exp =
      `Integral tentu dihitung dengan $\\int_a^b f(x)\\,dx = [F(x)]_a^b = F(b) - F(a)$, ` +
      `dengan $F$ antiturunan dari $f$. Antiturunan integran di sini adalah $${antiTex(r.coeffs)}$. ` +
      `Maka hasilnya $F(${r.b}) - F(${r.a}) = ${rat(upper.n, upper.d)} - ${rat(antiValue(r.coeffs, r.a).n, antiValue(r.coeffs, r.a).d)} = ${rat(value.n, value.d)}$.`;
    const q = r.kind === "integral"
      ? `Tentukan nilai $\\int_{${r.a}}^{${r.b}} (${polyDesc(r.coeffs)}) \\, dx$.`
      : r.tex;
    return { q, correct, wrong, exp };
  });

  return topicSeeds(
    "soal-matematika-integral-tentu",
    "integral-tentu",
    "Integral tentu dan luas daerah",
    ["integral", "kalkulus", "luas-daerah"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 18. Matriks: determinan dan invers
// ---------------------------------------------------------------------------
function topikMatriks(): ProblemSeed[] {
  const opt = (tex: string) => `$${tex}$`;
  const mat = (a: number, b: number, c: number, d: number) =>
    `\\begin{pmatrix}${a} & ${b}\\\\ ${c} & ${d}\\end{pmatrix}`;
  const matOpt = (a: number, b: number, c: number, d: number) => opt(mat(a, b, c, d));

  type Row =
    | { kind: "det"; a: number; b: number; c: number; d: number }
    | { kind: "inverse"; a: number; b: number; c: number; d: number }
    | { kind: "subtract"; a: number; b: number; c: number; d: number; e: number; f: number; g: number; h: number }
    | { kind: "findx"; a: number; b: number; c: number; d: number; det: number }
    | { kind: "detScale"; a: number; b: number; c: number; d: number; k: number }
    | { kind: "detProduct"; a: number; b: number; c: number; d: number; e: number; f: number; g: number; h: number };
  const rows: Row[] = [
    { kind: "det", a: 3, b: 2, c: 1, d: 4 },
    { kind: "det", a: 5, b: -2, c: 3, d: 4 },
    { kind: "det", a: -2, b: 3, c: 4, d: -5 },
    { kind: "inverse", a: 2, b: 1, c: 5, d: 3 },
    { kind: "inverse", a: 3, b: 1, c: 2, d: 1 },
    { kind: "inverse", a: 4, b: 3, c: 3, d: 2 },
    { kind: "subtract", a: 2, b: -1, c: 3, d: 4, e: 1, f: 2, g: 0, h: 3 },
    { kind: "findx", a: 1, b: 2, c: 3, d: 4, det: 2 },
    { kind: "detScale", a: 1, b: 2, c: 3, d: 4, k: 2 },
    { kind: "detProduct", a: 3, b: 1, c: 4, d: 2, e: 1, f: 2, g: 3, h: 4 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "det") {
      const det = r.a * r.d - r.b * r.c;
      const wrong = [String(r.a * r.d + r.b * r.c), String(-det), String(r.a + r.b + r.c + r.d), String(det + 2)];
      const exp =
        `Determinan matriks $2 \\times 2$ adalah $\\det A = ad - bc$. ` +
        `Maka $\\det A = (${r.a})(${r.d}) - (${r.b})(${r.c}) = ${r.a * r.d} - ${par(r.b * r.c)} = ${det}$.`;
      return {
        q: `Tentukan determinan matriks $A = ${mat(r.a, r.b, r.c, r.d)}$.`,
        correct: String(det),
        wrong,
        exp,
      };
    }
    if (r.kind === "inverse") {
      const det = r.a * r.d - r.b * r.c;
      if (det === 0) throw new Error("Matriks singular.");
      const ia = r.d / det;
      const ib = -r.b / det;
      const ic = -r.c / det;
      const id = r.a / det;
      if (![ia, ib, ic, id].every(Number.isInteger)) throw new Error("Invers tidak bulat.");
      const correct = matOpt(ia, ib, ic, id);
      const wrong = [
        matOpt(r.d, r.b, r.c, r.a),
        matOpt(ia, -ib, -ic, id),
        matOpt(r.a, r.c, r.b, r.d),
        matOpt(-ia, -ib, -ic, -id),
      ];
      const exp =
        `Untuk $A = \\begin{pmatrix}a & b\\\\ c & d\\end{pmatrix}$ dengan $\\det A = ad - bc \\ne 0$, ` +
        `inversnya $A^{-1} = \\frac{1}{\\det A}\\begin{pmatrix}d & -b\\\\ -c & a\\end{pmatrix}$. ` +
        `Di sini $\\det A = (${r.a})(${r.d}) - (${r.b})(${r.c}) = ${det}$, sehingga ` +
        `$A^{-1} = \\frac{1}{${det}}${mat(r.d, -r.b, -r.c, r.a)} = ${mat(ia, ib, ic, id)}$.`;
      return {
        q: `Tentukan invers dari matriks $A = ${mat(r.a, r.b, r.c, r.d)}$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "subtract") {
      const correct = matOpt(r.a - r.e, r.b - r.f, r.c - r.g, r.d - r.h);
      const wrong = [
        matOpt(r.a + r.e, r.b + r.f, r.c + r.g, r.d + r.h),
        matOpt(r.e - r.a, r.f - r.b, r.g - r.c, r.h - r.d),
        matOpt(r.a * r.e, r.b * r.f, r.c * r.g, r.d * r.h),
      ];
      const exp =
        `Pengurangan matriks dilakukan per elemen yang seletak: $(A - B)_{ij} = a_{ij} - b_{ij}$. ` +
        `Maka $A - B = ${mat(r.a - r.e, r.b - r.f, r.c - r.g, r.d - r.h)}$.`;
      return {
        q: `Diketahui $A = ${mat(r.a, r.b, r.c, r.d)}$ dan $B = ${mat(r.e, r.f, r.g, r.h)}$. Tentukan matriks $A - B$.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "findx") {
      const x = (r.det + r.b * r.c) / r.a;
      if (!Number.isInteger(x)) throw new Error("Nilai x matriks tidak bulat.");
      const wrong = [String(-x), String(x + 2), String(x + 6), String(r.det)];
      const exp =
        `Determinan matriks itu adalah $x \\cdot ${r.d} - ${r.b} \\cdot ${r.c} = ${r.d}x - ${r.b * r.c}$. ` +
        `Diketahui determinannya ${r.det}, sehingga $${r.d}x - ${r.b * r.c} = ${r.det}$. ` +
        `Maka $${r.d}x = ${r.det + r.b * r.c}$ dan $x = ${x}$.`;
      return {
        q: `Diketahui matriks $A = \\begin{pmatrix}x & ${r.b}\\\\ ${r.c} & ${r.d}\\end{pmatrix}$ memiliki determinan ${r.det}. Tentukan nilai $x$.`,
        correct: String(x),
        wrong,
        exp,
      };
    }
    if (r.kind === "detScale") {
      const det = r.a * r.d - r.b * r.c;
      const value = r.k * r.k * det;
      const wrong = [String(r.k * det), String(det), String(-value), String(value * 2)];
      const exp =
        `Untuk matriks $2 \\times 2$, berlaku $\\det(kA) = k^2 \\det A$. ` +
        `Determinan $A$ adalah $(${r.a})(${r.d}) - (${r.b})(${r.c}) = ${det}$. ` +
        `Maka $\\det(${r.k}A) = ${r.k}^2 \\cdot ${det} = ${value}$.`;
      return {
        q: `Diketahui $A = ${mat(r.a, r.b, r.c, r.d)}$. Tentukan nilai $\\det(${r.k}A)$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    const detA = r.a * r.d - r.b * r.c;
    const detB = r.e * r.h - r.f * r.g;
    const value = detA * detB;
    const detSum = (r.a + r.e) * (r.d + r.h) - (r.b + r.f) * (r.c + r.g);
    const wrong = [String(detA + detB), String(detA - detB), String(detSum), String(-value)];
    const exp =
      `Gunakan sifat determinan $\\det(AB) = \\det A \\cdot \\det B$. ` +
      `$\\det A = (${r.a})(${r.d}) - (${r.b})(${r.c}) = ${detA}$ dan ` +
      `$\\det B = (${r.e})(${r.h}) - (${r.f})(${r.g}) = ${detB}$. ` +
      `Maka $\\det(AB) = ${detA} \\cdot ${detB} = ${value}$.`;
    return {
      q: `Diketahui $A = ${mat(r.a, r.b, r.c, r.d)}$ dan $B = ${mat(r.e, r.f, r.g, r.h)}$. Tentukan nilai $\\det(AB)$.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-matriks",
    "matriks",
    "Determinan dan invers matriks 2x2",
    ["matriks", "determinan", "invers"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 19. Statistika
// ---------------------------------------------------------------------------
function topikStatistika(): ProblemSeed[] {
  type Row =
    | { kind: "mean"; data: number[] }
    | { kind: "mode"; data: number[] }
    | { kind: "median"; data: number[] }
    | { kind: "meanRemoval"; n: number; mean: number; removed: number }
    | { kind: "meanDeviation"; data: number[] }
    | { kind: "stdDev"; data: number[] }
    | { kind: "quartile"; data: number[] }
    | { kind: "combinedMean"; n1: number; m1: number; n2: number; m2: number };
  const rows: Row[] = [
    { kind: "mean", data: [6, 7, 8, 9, 10] },
    { kind: "mean", data: [4, 6, 7, 8, 10] },
    { kind: "mode", data: [3, 5, 5, 6, 7, 8, 8, 8, 9] },
    { kind: "median", data: [4, 7, 5, 9, 6] },
    { kind: "meanRemoval", n: 6, mean: 7, removed: 12 },
    { kind: "median", data: [9, 4, 13, 6, 3, 10, 7, 11] },
    { kind: "meanDeviation", data: [4, 6, 8, 10] },
    { kind: "stdDev", data: [2, 4, 4, 4, 5, 5, 7, 9] },
    { kind: "quartile", data: [3, 5, 6, 8, 9, 10, 12] },
    { kind: "combinedMean", n1: 20, m1: 70, n2: 5, m2: 80 },
  ];
  const list = (data: number[]) => data.join(", ");

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "mean") {
      const value = r.data.reduce((a, b) => a + b, 0) / r.data.length;
      const wrong = [String(value + 1), String(value - 1), String(value + 2), String(value - 2)];
      const exp =
        `Rata-rata adalah jumlah seluruh data dibagi banyaknya data. ` +
        `Jumlah data $= ${r.data.reduce((a, b) => a + b, 0)}$ dan banyak data $= ${r.data.length}$, ` +
        `sehingga rata-ratanya $\\frac{${r.data.reduce((a, b) => a + b, 0)}}{${r.data.length}} = ${value}$.`;
      return {
        q: `Tentukan rata-rata dari data ${list(r.data)}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "mode") {
      const counts = new Map<number, number>();
      for (const v of r.data) counts.set(v, (counts.get(v) ?? 0) + 1);
      let value = r.data[0];
      let best = 0;
      for (const [v, c] of counts) if (c > best) { best = c; value = v; }
      const wrong = [...counts.keys()].filter((v) => v !== value).map(String).slice(0, 4);
      const exp =
        `Modus adalah nilai yang paling sering muncul. Hitung frekuensi setiap nilai: ` +
        [...counts.entries()].map(([v, c]) => `${v} muncul ${c} kali`).join(", ") + `. ` +
        `Nilai ${value} memiliki frekuensi tertinggi, yaitu ${best}, sehingga modusnya ${value}.`;
      return {
        q: `Tentukan modus dari data ${list(r.data)}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "median") {
      const sorted = [...r.data].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      const value = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      const wrong = [String(value + 1), String(value - 1), String(value + 2), String(sorted[0])];
      const exp =
        `Urutkan data terlebih dahulu: ${sorted.join(", ")}. ` +
        `Karena banyak data ${sorted.length === 1 ? "ganjil" : "genap"}, median diambil dari ` +
        (sorted.length % 2 === 1
          ? `nilai tengah, yaitu ${value}.`
          : `rata-rata dua nilai tengah, yaitu $\\frac{${sorted[mid - 1]} + ${sorted[mid]}}{2} = ${value}$.`);
      return {
        q: `Tentukan median dari data ${list(r.data)}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "meanRemoval") {
      const total = r.n * r.mean;
      const value = (total - r.removed) / (r.n - 1);
      const wrong = [String(value + 0.5), String(value - 0.5), String(r.mean), String(value + 1)];
      const exp =
        `Jumlah seluruh data mula-mula adalah $${r.n} \\times ${r.mean} = ${total}$. ` +
        `Setelah data ${r.removed} dihapus, jumlahnya menjadi ${total} - ${r.removed} = ${total - r.removed} ` +
        `dengan banyak data ${r.n - 1}. Rata-rata barunya $\\frac{${total - r.removed}}{${r.n - 1}} = ${value}$.`;
      return {
        q: `Rata-rata ${r.n} data adalah ${r.mean}. Jika salah satu data bernilai ${r.removed} dihapus, tentukan rata-rata data yang tersisa.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "meanDeviation") {
      const mean = r.data.reduce((a, b) => a + b, 0) / r.data.length;
      const totalDev = r.data.reduce((acc, v) => acc + Math.abs(v - mean), 0);
      const value = totalDev / r.data.length;
      const wrong = [String(value + 0.5), String(value - 0.5), String(totalDev), String(value + 1)];
      const exp =
        `Rata-rata data adalah ${mean}. Simpangan setiap data terhadap rata-rata: ` +
        r.data.map((v) => `${v} memiliki simpangan ${Math.abs(v - mean)}`).join(", ") + `. ` +
        `Simpangan rata-rata $= \\frac{${totalDev}}{${r.data.length}} = ${value}$.`;
      return {
        q: `Tentukan simpangan rata-rata dari data ${list(r.data)}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "stdDev") {
      const mean = r.data.reduce((a, b) => a + b, 0) / r.data.length;
      const variance = r.data.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / r.data.length;
      const value = Math.sqrt(variance);
      const wrong = [String(variance), String(value + 1), String(value - 1), String(value + 2)];
      const exp =
        `Rata-rata data adalah ${mean}. Jumlah kuadrat simpangan adalah ` +
        `${r.data.reduce((acc, v) => acc + (v - mean) * (v - mean), 0)}, sehingga variansnya ` +
        `$\\frac{${r.data.reduce((acc, v) => acc + (v - mean) * (v - mean), 0)}}{${r.data.length}} = ${variance}$. ` +
        `Simpangan baku $= \\sqrt{${variance}} = ${value}$.`;
      return {
        q: `Tentukan simpangan baku dari data ${list(r.data)}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "quartile") {
      const sorted = [...r.data].sort((a, b) => a - b);
      const lower = sorted.slice(0, Math.floor(sorted.length / 2));
      const value = lower[Math.floor(lower.length / 2)];
      const wrong = [String(sorted[sorted.length - 1]), String(value + 1), String(value - 1), String(sorted[Math.floor(sorted.length / 2)])];
      const exp =
        `Data terurut: ${sorted.join(", ")}. Karena banyak data ${sorted.length} (ganjil), kuartil bawah diambil dari median ` +
        `bagian bawah data, yaitu ${lower.join(", ")}. Median bagian itu adalah ${value}.`;
      return {
        q: `Tentukan kuartil bawah (Q1) dari data ${list(r.data)}.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    const total = r.n1 * r.m1 + r.n2 * r.m2;
    const n = r.n1 + r.n2;
    const value = total / n;
    const wrong = [String((r.m1 + r.m2) / 2), String(value + 1), String(value - 1), String(r.m1)];
    const exp =
      `Jumlah nilai kelompok pertama $= ${r.n1} \\times ${r.m1} = ${r.n1 * r.m1}$ dan kelompok kedua ` +
      `$= ${r.n2} \\times ${r.m2} = ${r.n2 * r.m2}$. Total nilai $= ${total}$ dengan ${n} siswa, ` +
      `sehingga rata-ratanya $\\frac{${total}}{${n}} = ${value}$.`;
    return {
      q: `Rata-rata nilai ${r.n1} siswa adalah ${r.m1}. Jika ${r.n2} siswa baru dengan rata-rata ${r.m2} bergabung, tentukan rata-rata nilai seluruh siswa.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-statistika",
    "statistika",
    "Statistika: ukuran pemusatan dan penyebaran",
    ["statistika", "rata-rata", "median", "modus"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 20. Peluang
// ---------------------------------------------------------------------------
function topikPeluang(): ProblemSeed[] {
  const opt = (tex: string) => `$${tex}$`;
  type Row =
    | { kind: "diceGt"; threshold: number }
    | { kind: "coin" }
    | { kind: "cardAce" }
    | { kind: "twoCoins" }
    | { kind: "balls"; red: number; blue: number; white: number }
    | { kind: "twoDiceSum"; sum: number }
    | { kind: "diceFactor"; n: number }
    | { kind: "threeCoins" }
    | { kind: "cardRedOrAce" };
  const rows: Row[] = [
    { kind: "diceGt", threshold: 4 },
    { kind: "coin" },
    { kind: "cardAce" },
    { kind: "twoCoins" },
    { kind: "balls", red: 4, blue: 6, white: 5 },
    { kind: "twoDiceSum", sum: 7 },
    { kind: "diceFactor", n: 6 },
    { kind: "twoDiceSum", sum: 9 },
    { kind: "threeCoins" },
    { kind: "cardRedOrAce" },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "diceGt") {
      let count = 0;
      for (let i = 1; i <= 6; i++) if (i > r.threshold) count++;
      const correct = opt(rat(count, 6));
      const wrong = [opt(rat(1, 2)), opt(rat(1, 6)), opt(rat(2, 3)), opt(rat(count + 1, 6))];
      const exp =
        `Mata dadu yang lebih dari ${r.threshold} adalah ${[...Array(6)].map((_, i) => i + 1).filter((i) => i > r.threshold).join(", ")}. ` +
        `Ada ${count} hasil dari 6 kemungkinan, sehingga peluangnya $\\frac{${count}}{6} = ${rat(count, 6)}$.`;
      return {
        q: `Sebuah dadu dilempar satu kali. Tentukan peluang muncul mata dadu lebih dari ${r.threshold}.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "coin") {
      const correct = opt(rat(1, 2));
      const wrong = [opt(rat(1, 4)), opt(rat(1, 3)), "1"];
      const exp =
        `Sebuah koin memiliki dua sisi, yaitu angka dan gambar, yang keduanya sama mungkin. ` +
        `Peluang muncul gambar adalah $\\frac{1}{2}$.`;
      return {
        q: "Sebuah koin dilempar satu kali. Tentukan peluang muncul sisi gambar.",
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "cardAce") {
      const correct = opt(rat(4, 52));
      const wrong = [opt(rat(1, 52)), opt(rat(4, 13)), opt(rat(1, 4))];
      const exp =
        `Satu set kartu remi berisi 52 kartu dan terdapat 4 kartu As. ` +
        `Maka peluang terambil kartu As adalah $\\frac{4}{52} = ${rat(4, 52)}$.`;
      return {
        q: "Dari satu set kartu remi yang berisi 52 kartu, diambil satu kartu secara acak. Tentukan peluang terambil kartu As.",
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "twoCoins") {
      const correct = opt(rat(3, 4));
      const wrong = [opt(rat(1, 4)), opt(rat(1, 2)), opt(rat(2, 3))];
      const exp =
        `Ruang sampel dua koin adalah $\\{AA, AG, GA, GG\\}$ dengan 4 hasil sama mungkin. ` +
        `Kejadian muncul paling sedikit satu angka adalah $\\{AA, AG, GA\\}$, sebanyak 3 hasil. ` +
        `Peluangnya $\\frac{3}{4}$.`;
      return {
        q: "Dua koin dilempar bersama-sama. Tentukan peluang muncul paling sedikit satu sisi angka.",
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "balls") {
      const total = r.red + r.blue + r.white;
      const correct = opt(rat(r.blue, total));
      const wrong = [opt(rat(r.red, total)), opt(rat(r.white, total)), opt(rat(r.blue, r.blue + r.red))];
      const exp =
        `Jumlah bola seluruhnya $= ${r.red} + ${r.blue} + ${r.white} = ${total}$. ` +
        `Bola biru ada ${r.blue}, sehingga peluang terambil bola biru adalah $\\frac{${r.blue}}{${total}} = ${rat(r.blue, total)}$.`;
      return {
        q: `Sebuah kantong berisi ${r.red} bola merah, ${r.blue} bola biru, dan ${r.white} bola putih. Satu bola diambil secara acak. Tentukan peluang terambil bola biru.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "twoDiceSum") {
      let count = 0;
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === r.sum) count++;
      const correct = opt(rat(count, 36));
      const wrong = [opt(rat(1, 6)), opt(rat(5, 36)), opt(rat(1, 12)), opt(rat(count + 1, 36))];
      const exp =
        `Dua dadu memiliki $6 \\times 6 = 36$ hasil sama mungkin. ` +
        `Pasangan mata dadu yang berjumlah ${r.sum} ada ${count} pasangan. ` +
        `Maka peluangnya $\\frac{${count}}{36} = ${rat(count, 36)}$.`;
      return {
        q: `Dua dadu dilempar bersama-sama. Tentukan peluang muncul jumlah mata dadu ${r.sum}.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "diceFactor") {
      let count = 0;
      for (let i = 1; i <= 6; i++) if (r.n % i === 0) count++;
      const correct = opt(rat(count, 6));
      const wrong = [opt(rat(1, 3)), opt(rat(1, 2)), opt(rat(5, 6))];
      const exp =
        `Faktor dari ${r.n} yang mungkin muncul pada dadu adalah ${[...Array(6)].map((_, i) => i + 1).filter((i) => r.n % i === 0).join(", ")}. ` +
        `Ada ${count} hasil dari 6 kemungkinan, sehingga peluangnya $\\frac{${count}}{6} = ${rat(count, 6)}$.`;
      return {
        q: `Sebuah dadu dilempar satu kali. Tentukan peluang muncul mata dadu yang merupakan faktor dari ${r.n}.`,
        correct,
        wrong,
        exp,
      };
    }
    if (r.kind === "threeCoins") {
      const correct = opt(rat(3, 8));
      const wrong = [opt(rat(1, 8)), opt(rat(1, 2)), opt(rat(3, 4))];
      const exp =
        `Tiga koin memiliki $2^3 = 8$ hasil sama mungkin. Kejadian tepat dua gambar terdiri atas 3 hasil, ` +
        `yaitu GGA, GAG, dan AGG. Maka peluangnya $\\frac{3}{8}$.`;
      return {
        q: "Tiga koin dilempar bersama-sama. Tentukan peluang muncul tepat dua sisi gambar.",
        correct,
        wrong,
        exp,
      };
    }
    const correct = opt(rat(28, 52));
    const wrong = [opt(rat(1, 2)), opt(rat(4, 13)), opt(rat(6, 13))];
    const exp =
      `Kartu merah ada 26 dan kartu As ada 4, tetapi 2 kartu As berwarna merah sudah termasuk di dalamnya. ` +
      `Banyak kartu merah atau As $= 26 + 4 - 2 = 28$. ` +
      `Maka peluangnya $\\frac{28}{52} = ${rat(28, 52)}$.`;
    return {
      q: "Dari satu set kartu remi berisi 52 kartu, diambil satu kartu secara acak. Tentukan peluang terambil kartu merah atau kartu As.",
      correct,
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-peluang",
    "peluang",
    "Peluang kejadian sederhana",
    ["peluang", "statistika", "kejadian"],
    POLA_B,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 21. Teorema Pythagoras
// ---------------------------------------------------------------------------
function topikPythagoras(): ProblemSeed[] {
  const opt = (tex: string) => `$${tex}$`;
  type Row =
    | { kind: "hyp"; a: number; b: number }
    | { kind: "leg"; hyp: number; a: number }
    | { kind: "ladder"; hyp: number; dist: number }
    | { kind: "rect"; p: number; q: number }
    | { kind: "distance"; x1: number; y1: number; x2: number; y2: number };
  const rows: Row[] = [
    { kind: "hyp", a: 6, b: 8 },
    { kind: "hyp", a: 9, b: 12 },
    { kind: "leg", hyp: 13, a: 5 },
    { kind: "leg", hyp: 17, a: 8 },
    { kind: "hyp", a: 7, b: 24 },
    { kind: "hyp", a: 10, b: 24 },
    { kind: "ladder", hyp: 13, dist: 5 },
    { kind: "rect", p: 20, q: 21 },
    { kind: "leg", hyp: 41, a: 9 },
    { kind: "distance", x1: 1, y1: 2, x2: 9, y2: 17 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "hyp") {
      const value = Math.sqrt(r.a * r.a + r.b * r.b);
      if (!Number.isInteger(value)) throw new Error("Hipotenusa tidak bulat.");
      const wrong = [String(r.a + r.b), String(Math.abs(r.a - r.b)), String(r.a * r.b), String(value + 1)];
      const exp =
        `Gunakan teorema Pythagoras $c^2 = a^2 + b^2$. ` +
        `Maka $c = \\sqrt{${r.a}^2 + ${r.b}^2} = \\sqrt{${r.a * r.a} + ${r.b * r.b}} = \\sqrt{${r.a * r.a + r.b * r.b}} = ${value}$.`;
      return {
        q: `Sebuah segitiga siku-siku memiliki panjang kedua sisi tegak ${r.a} cm dan ${r.b} cm. Tentukan panjang hipotenusanya.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "leg") {
      const value = Math.sqrt(r.hyp * r.hyp - r.a * r.a);
      if (!Number.isInteger(value)) throw new Error("Sisi tegak tidak bulat.");
      const wrong = [String(r.hyp - r.a), String(r.hyp + r.a), String(Math.sqrt(r.hyp * r.hyp + r.a * r.a)), String(value + 2)];
      const exp =
        `Gunakan teorema Pythagoras: $c^2 = a^2 + b^2$ dengan $c$ hipotenusa. ` +
        `Maka $b = \\sqrt{${r.hyp}^2 - ${r.a}^2} = \\sqrt{${r.hyp * r.hyp} - ${r.a * r.a}} = \\sqrt{${r.hyp * r.hyp - r.a * r.a}} = ${value}$.`;
      return {
        q: `Panjang hipotenusa sebuah segitiga siku-siku adalah ${r.hyp} cm dan salah satu sisi tegaknya ${r.a} cm. Tentukan panjang sisi tegak lainnya.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "ladder") {
      const value = Math.sqrt(r.hyp * r.hyp - r.dist * r.dist);
      if (!Number.isInteger(value)) throw new Error("Tinggi tangga tidak bulat.");
      const wrong = [String(r.hyp - r.dist), String(r.hyp + r.dist), String(r.dist), String(value + 1)];
      const exp =
        `Tangga, dinding, dan tanah membentuk segitiga siku-siku dengan tangga sebagai hipotenusa. ` +
        `Maka tinggi $= \\sqrt{${r.hyp}^2 - ${r.dist}^2} = \\sqrt{${r.hyp * r.hyp} - ${r.dist * r.dist}} = ${value}$ meter.`;
      return {
        q: `Sebuah tangga yang panjangnya ${r.hyp} m disandarkan pada dinding. Jika jarak kaki tangga ke dinding ${r.dist} m, tentukan tinggi ujung tangga dari tanah.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "rect") {
      const value = Math.sqrt(r.p * r.p + r.q * r.q);
      if (!Number.isInteger(value)) throw new Error("Diagonal tidak bulat.");
      const wrong = [String(r.p + r.q), String(r.p * r.q), String(value + 1), String(value - 1)];
      const exp =
        `Diagonal persegi panjang membentuk segitiga siku-siku dengan panjang dan lebarnya. ` +
        `Maka diagonal $= \\sqrt{${r.p}^2 + ${r.q}^2} = \\sqrt{${r.p * r.p} + ${r.q * r.q}} = ${value}$ cm.`;
      return {
        q: `Tentukan panjang diagonal persegi panjang yang berukuran ${r.p} cm $\\times$ ${r.q} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    const dx = r.x2 - r.x1;
    const dy = r.y2 - r.y1;
    const value = Math.sqrt(dx * dx + dy * dy);
    if (!Number.isInteger(value)) throw new Error("Jarak titik tidak bulat.");
    const wrong = [String(Math.abs(dx) + Math.abs(dy)), String(Math.abs(dx * dy)), String(value + 1), String(value - 1)];
    const exp =
      `Jarak dua titik dihitung dengan $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. ` +
      `Maka $d = \\sqrt{(${r.x2} - ${r.x1})^2 + (${r.y2} - ${r.y1})^2} = \\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${dx * dx + dy * dy}} = ${value}$.`;
    return {
      q: `Tentukan jarak antara titik $A(${r.x1}, ${r.y1})$ dan $B(${r.x2}, ${r.y2})$.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-geometri-pythagoras",
    "geometri-pythagoras",
    "Teorema Pythagoras",
    ["geometri", "pythagoras", "segitiga"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// 22. Geometri: luas dan volume
// ---------------------------------------------------------------------------
function topikGeometriLuasVolume(): ProblemSeed[] {
  type Row =
    | { kind: "triangle"; base: number; height: number }
    | { kind: "circle"; r: number }
    | { kind: "cubeVol"; s: number }
    | { kind: "trapezoid"; a: number; b: number; t: number }
    | { kind: "blockVol"; p: number; l: number; t: number }
    | { kind: "cubeSurface"; s: number }
    | { kind: "cylinder"; r: number; t: number }
    | { kind: "pyramid"; s: number; t: number }
    | { kind: "cone"; r: number; t: number }
    | { kind: "sector"; r: number; angle: number };
  const rows: Row[] = [
    { kind: "triangle", base: 12, height: 8 },
    { kind: "circle", r: 7 },
    { kind: "cubeVol", s: 6 },
    { kind: "trapezoid", a: 8, b: 14, t: 6 },
    { kind: "blockVol", p: 8, l: 5, t: 4 },
    { kind: "cubeSurface", s: 9 },
    { kind: "cylinder", r: 7, t: 10 },
    { kind: "pyramid", s: 10, t: 12 },
    { kind: "cone", r: 7, t: 6 },
    { kind: "sector", r: 21, angle: 60 },
  ];

  const drafts: Draft[] = rows.map((r) => {
    if (r.kind === "triangle") {
      const value = (r.base * r.height) / 2;
      const wrong = [String(r.base * r.height), String(r.base + r.height), String(value / 2), String(value + 2)];
      const exp =
        `Luas segitiga adalah $\\frac{1}{2} \\times \\text{alas} \\times \\text{tinggi}$. ` +
        `Maka $L = \\frac{1}{2} \\times ${r.base} \\times ${r.height} = ${value}$.`;
      return {
        q: `Tentukan luas segitiga dengan alas ${r.base} cm dan tinggi ${r.height} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "circle") {
      const value = (22 * r.r * r.r) / 7;
      if (!Number.isInteger(value)) throw new Error("Luas lingkaran tidak bulat.");
      const wrong = [String((44 * r.r) / 7), String((44 * r.r * r.r) / 7), String(r.r * r.r), String(value + 14)];
      const exp =
        `Luas lingkaran adalah $L = \\pi r^2$. Dengan $\\pi = \\frac{22}{7}$ dan $r = ${r.r}$, ` +
        `diperoleh $L = \\frac{22}{7} \\times ${r.r}^2 = ${value}$.`;
      return {
        q: `Tentukan luas lingkaran berjari-jari ${r.r} cm dengan $\\pi = \\frac{22}{7}$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "cubeVol") {
      const value = r.s * r.s * r.s;
      const wrong = [String(6 * r.s * r.s), String(r.s * r.s), String(value + 6), String(value - 6)];
      const exp =
        `Volume kubus adalah $V = s^3$. Dengan $s = ${r.s}$, diperoleh $V = ${r.s}^3 = ${value}$ cm$^3$.`;
      return {
        q: `Tentukan volume kubus dengan panjang rusuk ${r.s} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "trapezoid") {
      const value = ((r.a + r.b) * r.t) / 2;
      const wrong = [String((r.a + r.b) * r.t), String(r.a * r.b * r.t), String(value + 6), String(value - 6)];
      const exp =
        `Luas trapesium adalah $\\frac{1}{2}(a + b)t$. ` +
        `Maka $L = \\frac{1}{2}(${r.a} + ${r.b})(${r.t}) = ${value}$.`;
      return {
        q: `Tentukan luas trapesium dengan sisi sejajar ${r.a} cm dan ${r.b} cm serta tinggi ${r.t} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "blockVol") {
      const value = r.p * r.l * r.t;
      const wrong = [String(2 * (r.p * r.l + r.p * r.t + r.l * r.t)), String(r.p + r.l + r.t), String(value + 8), String(value - 8)];
      const exp =
        `Volume balok adalah $V = p \\times l \\times t$. ` +
        `Maka $V = ${r.p} \\times ${r.l} \\times ${r.t} = ${value}$ cm$^3$.`;
      return {
        q: `Tentukan volume balok berukuran panjang ${r.p} cm, lebar ${r.l} cm, dan tinggi ${r.t} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "cubeSurface") {
      const value = 6 * r.s * r.s;
      const wrong = [String(r.s * r.s), String(4 * r.s * r.s), String(r.s * r.s * r.s), String(value + 9)];
      const exp =
        `Luas permukaan kubus adalah $6s^2$. Dengan $s = ${r.s}$, ` +
        `diperoleh $L = 6 \\times ${r.s}^2 = ${value}$ cm$^2$.`;
      return {
        q: `Tentukan luas permukaan kubus dengan panjang rusuk ${r.s} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "cylinder") {
      const value = (22 * r.r * r.r * r.t) / 7;
      if (!Number.isInteger(value)) throw new Error("Volume tabung tidak bulat.");
      const wrong = [String((22 * r.r * r.r) / 7), String((44 * r.r * r.t) / 7), String(value + 70), String(value - 70)];
      const exp =
        `Volume tabung adalah $V = \\pi r^2 t$. Dengan $\\pi = \\frac{22}{7}$, $r = ${r.r}$, dan $t = ${r.t}$, ` +
        `diperoleh $V = \\frac{22}{7} \\times ${r.r}^2 \\times ${r.t} = ${value}$ cm$^3$.`;
      return {
        q: `Tentukan volume tabung berjari-jari ${r.r} cm dan tinggi ${r.t} cm dengan $\\pi = \\frac{22}{7}$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "pyramid") {
      const value = (r.s * r.s * r.t) / 3;
      const wrong = [String(r.s * r.s * r.t), String((r.s * r.s * r.t) / 2), String(value + 20), String(value - 20)];
      const exp =
        `Volume limas adalah $V = \\frac{1}{3} \\times \\text{luas alas} \\times \\text{tinggi}$. ` +
        `Alasnya persegi dengan luas ${r.s * r.s} cm$^2$, sehingga $V = \\frac{1}{3} \\times ${r.s * r.s} \\times ${r.t} = ${value}$ cm$^3$.`;
      return {
        q: `Tentukan volume limas dengan alas persegi bersisi ${r.s} cm dan tinggi ${r.t} cm.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    if (r.kind === "cone") {
      const value = (22 * r.r * r.r * r.t) / (3 * 7);
      if (!Number.isInteger(value)) throw new Error("Volume kerucut tidak bulat.");
      const wrong = [String((22 * r.r * r.r * r.t) / 7), String((22 * r.r * r.t) / (3 * 7)), String(value + 22), String(value - 22)];
      const exp =
        `Volume kerucut adalah $V = \\frac{1}{3}\\pi r^2 t$. Dengan $\\pi = \\frac{22}{7}$, $r = ${r.r}$, dan $t = ${r.t}$, ` +
        `diperoleh $V = \\frac{1}{3} \\times \\frac{22}{7} \\times ${r.r}^2 \\times ${r.t} = ${value}$ cm$^3$.`;
      return {
        q: `Tentukan volume kerucut berjari-jari ${r.r} cm dan tinggi ${r.t} cm dengan $\\pi = \\frac{22}{7}$.`,
        correct: String(value),
        wrong,
        exp,
      };
    }
    const value = (r.angle * 22 * r.r * r.r) / (360 * 7);
    if (!Number.isInteger(value)) throw new Error("Luas juring tidak bulat.");
    const wrong = [String((r.angle * 22 * r.r * r.r) / (180 * 7)), String((22 * r.r * r.r) / 7), String(value + 21), String(value - 21)];
    const exp =
      `Luas juring adalah $\\frac{\\alpha}{360^\\circ} \\times \\pi r^2$. ` +
      `Maka $L = \\frac{${r.angle}}{360} \\times \\frac{22}{7} \\times ${r.r}^2 = ${value}$ cm$^2$.`;
    return {
      q: `Tentukan luas juring lingkaran berjari-jari ${r.r} cm dengan sudut pusat ${r.angle} derajat dan $\\pi = \\frac{22}{7}$.`,
      correct: String(value),
      wrong,
      exp,
    };
  });

  return topicSeeds(
    "soal-matematika-geometri-luas-volume",
    "geometri-luas-volume",
    "Luas dan volume bangun geometri",
    ["geometri", "luas", "volume"],
    POLA_A,
    drafts,
  );
}

// ---------------------------------------------------------------------------
// Ekspor generator
// ---------------------------------------------------------------------------
export function generate(): ProblemSeed[] {
  const all = [
    topikPersamaanLinear(),
    topikPertidaksamaanLinear(),
    topikSpldv(),
    topikPersamaanKuadrat(),
    topikDiskriminan(),
    topikVieta(),
    topikEksponen(),
    topikLogaritma(),
    topikBarisanAritmetika(),
    topikBarisanGeometri(),
    topikTrigonometriDasar(),
    topikAturanSinusKosinus(),
    topikLuasSegitiga(),
    topikVektor(),
    topikLimit(),
    topikTurunan(),
    topikIntegral(),
    topikMatriks(),
    topikStatistika(),
    topikPeluang(),
    topikPythagoras(),
    topikGeometriLuasVolume(),
  ].flat();
  if (all.length !== 220) throw new Error(`Total soal harus 220, ditemukan ${all.length}.`);
  return all;
}
