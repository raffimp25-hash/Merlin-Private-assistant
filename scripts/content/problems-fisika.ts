/**
 * Bank soal Fisika — 22 topik × 10 varian parameter.
 * Semua jawaban dihitung dari parameter (deterministik), bukan hard-coded.
 */
import {
  buildProblem,
  fmt,
  fmtInt,
  randInt,
  rngFor,
  type ProblemSeed,
} from "./problem-kit";

type Draft = {
  difficulty: "mudah" | "sedang" | "sulit";
  tags: string[];
  question: string;
  correct: string;
  distractors: string[];
  explanation: string;
};

type Template = (r: () => number, i: number) => Draft;

const VARIANTS = 10;

const TITLES: Record<string, string> = {
  "besaran-satuan": "Besaran, satuan, dan konversi",
  "kinematika-glb": "Kinematika gerak lurus beraturan",
  "kinematika-glbb": "Kinematika gerak lurus berubah beraturan",
  "gerak-parabola": "Gerak parabola",
  "hukum-newton": "Hukum Newton pada bidang datar",
  "gaya-gesek": "Gaya gesek",
  "bidang-miring": "Bidang miring",
  "katrol": "Sistem katrol",
  "usaha-energi": "Usaha dan energi",
  "daya-efisiensi": "Daya dan efisiensi",
  "momentum-impuls": "Momentum dan impuls",
  tumbukan: "Tumbukan",
  "rotasi-torsi": "Rotasi dan kesetimbangan torsi",
  "fluida-statis": "Fluida statis",
  "fluida-dinamis": "Fluida dinamis",
  kalor: "Kalor dan perubahan suhu",
  "gas-ideal": "Gas ideal",
  "getaran-harmonik": "Getaran harmonik",
  "gelombang-bunyi": "Gelombang dan bunyi",
  "listrik-statis": "Listrik statis",
  "rangkaian-dc": "Rangkaian arus searah",
  "magnet-induksi": "Magnet dan induksi elektromagnetik",
  optik: "Optik geometris",
  "fisika-modern": "Fisika modern dasar",
};

export function generate(): ProblemSeed[] {
  const out: ProblemSeed[] = [];
  for (const [topic, make] of Object.entries(TEMPLATES)) {
    const prefix = `soal-fisika-${topic}`;
    for (let i = 1; i <= VARIANTS; i++) {
      const draft = make(rngFor(`${prefix}-${i}`), i);
      out.push(
        buildProblem({
          prefix,
          index: i,
          category: "fisika",
          topic,
          titleTopic: TITLES[topic] ?? topic,
          ...draft,
        }),
      );
    }
  }
  return out;
}

const G = 10;

/** Banyak pilihan konteks agar tiap varian punya kalimat berbeda. */
function ctx(list: readonly string[], i: number): string {
  return list[(i - 1) % list.length];
}

function half(x: number): number {
  return x / 2;
}

/** Deret pengecoh berjarak dekat dengan jawaban, dimulai dari `value`. */
function near(value: number, i: number, step: number, digits = 2): string[] {
  const sign = i % 2 === 0 ? 1 : -1;
  return [value + sign * step, value - sign * step, value + sign * step * 2].map((n) => fmt(n, digits));
}

const TEMPLATES: Record<string, Template> = {
  "besaran-satuan": (r, i) => {
    const kendaraan = ctx(
      ["bus", "kereta", "sepeda motor", "truk", "mobil", "kapal cepat", "pesawat kecil", "kendaraan patroli", "kereta listrik", "mobil balap"],
      i,
    );
    if (i <= 4) {
      // km/jam -> m/s
      const k = randInt(r, 2, 9);
      const v = 18 * k;
      const u = v / 3.6;
      return {
        difficulty: "mudah",
        tags: ["konversi-satuan", "kelajuan", "besaran-turunan"],
        question: `Sebuah ${kendaraan} melaju dengan kelajuan $${v}\\,\\text{km/jam}$. Kelajuan tersebut setara dengan ...`,
        correct: `$${fmt(u)}\\,\\text{m/s}$`,
        distractors: [`$${fmt(v * 3.6)}\\,\\text{m/s}$`, `$${fmt(v / 36)}\\,\\text{m/s}$`, `$${fmt(v * 0.36)}\,\\text{m/s}$`],
        explanation: `Gunakan faktor konversi $1\\,\\text{km/jam} = \\frac{1000\\,\\text{m}}{3600\\,\\text{s}} = \\frac{1}{3{,}6}\\,\\text{m/s}$. Maka $${v}\\,\\text{km/jam} = \\frac{${v}}{3{,}6} = ${fmt(u)}\\,\\text{m/s}$. Membagi dengan 36 atau mengalikan dengan 3,6 adalah kekeliruan yang sering terjadi.`,
      };
    }
    if (i === 5) {
      const panjang = randInt(r, 15, 480);
      return {
        difficulty: "mudah",
        tags: ["konversi-satuan", "panjang", "satuan-si"],
        question: `Panjang sebuah papan ukur tercatat $${panjang}\\,\\text{cm}$. Dalam satuan SI, panjang papan tersebut adalah ...`,
        correct: `$${fmt(panjang / 100)}\\,\\text{m}$`,
        distractors: [`$${fmt(panjang / 10)}\\,\\text{m}$`, `$${fmt(panjang * 10)}\\,\\text{m}$`, `$${fmt(panjang / 10000, 4)}\\,\\text{m}$`],
        explanation: `Satuan SI untuk panjang adalah meter, dan $1\\,\\text{m} = 100\\,\\text{cm}$. Jadi $${panjang}\\,\\text{cm} = \\frac{${panjang}}{100} = ${fmt(panjang / 100)}\\,\\text{m}$. Membagi 10 berarti mengubah ke dm, bukan m.`,
      };
    }
    if (i === 6) {
      const rhoG = randInt(r, 2, 9);
      const vol = randInt(r, 2, 12) * 10;
      const massa = rhoG * vol;
      return {
        difficulty: "mudah",
        tags: ["massa-jenis", "konversi-satuan", "besaran-turunan"],
        question: `Sebuah logam bermassa $${massa}\\,\\text{g}$ memiliki volume $${vol}\\,\\text{cm}^3$. Massa jenis logam tersebut dalam satuan SI adalah ...`,
        correct: `$${fmtInt(rhoG * 1000)}\\,\\text{kg/m}^3$`,
        distractors: [`$${fmtInt(rhoG)}\\,\\text{kg/m}^3$`, `$${fmtInt(rhoG * 100)}\\,\\text{kg/m}^3$`, `$${fmtInt(rhoG * 10000)}\\,\\text{kg/m}^3$`],
        explanation: `Massa jenis $\\rho = \\frac{m}{V} = \\frac{${massa}\\,\\text{g}}{${vol}\\,\\text{cm}^3} = ${rhoG}\\,\\text{g/cm}^3$. Karena $1\\,\\text{g/cm}^3 = 1000\\,\\text{kg/m}^3$, maka $\\rho = ${rhoG} \\times 1000 = ${fmtInt(rhoG * 1000)}\\,\\text{kg/m}^3$.`,
      };
    }
    if (i === 7) {
      const a = randInt(r, 2, 9);
      const b = randInt(r, 1, 9);
      const k = randInt(r, 3, 6);
      const dec = `0,${"0".repeat(k - 1)}${a}${b}`;
      return {
        difficulty: "sedang",
        tags: ["notasi-ilmiah", "angka-penting", "besaran"],
        question: `Tebal sebuah pelat terukur $${dec}\\,\\text{m}$. Penulisan bilangan tersebut dalam notasi ilmiah yang benar adalah ...`,
        correct: `$${a}{,}${b} \\times 10^{-${k}}\\,\\text{m}$`,
        distractors: [
          `$${a}{,}${b} \\times 10^{-${k - 1}}\\,\\text{m}$`,
          `$${a}${b} \\times 10^{-${k}}\\,\\text{m}$`,
          `$${a}{,}${b} \\times 10^{${k}}\\,\\text{m}$`,
        ],
        explanation: `Notasi ilmiah menuliskan bilangan sebagai $a \\times 10^{n}$ dengan $1 \\le a < 10$. Bilangan $${dec}$ memiliki $${k}$ angka nol di belakang koma sebelum angka pertama, sehingga $${dec} = ${a}{,}${b} \\times 10^{-${k}}$. Pangkat negatif menandakan bilangan yang lebih kecil dari satu.`,
      };
    }
    if (i === 8) {
      const tabel: [string, number][] = [
        ["0,00250", 3],
        ["1,204", 4],
        ["4500", 2],
        ["0,030", 2],
        ["12,30", 4],
        ["0,07080", 4],
        ["2,500", 4],
        ["0,0012", 2],
        ["305,0", 4],
        ["6,02", 3],
      ];
      const data = tabel[(i - 8) % 2];
      return {
        difficulty: "sedang",
        tags: ["angka-penting", "pengukuran", "ketelitian"],
        question: `Hasil pengukuran sebuah besaran dituliskan sebagai $${data[0]}\\,\\text{m}$. Banyaknya angka penting pada hasil pengukuran tersebut adalah ...`,
        correct: `${data[1]} angka penting`,
        distractors: [`${data[1] + 1} angka penting`, `${data[1] - 1} angka penting`, `${data[1] + 2} angka penting`],
        explanation: `Angka penting mencakup semua angka pasti ditambah satu angka taksiran. Pada $${data[0]}$, angka nol di depan koma bukan angka penting, sedangkan angka nol di belakang angka bukan nol termasuk angka penting. Dengan demikian terdapat ${data[1]} angka penting.`,
      };
    }
    if (i === 9) {
      const liter = randInt(r, 2, 25) * 10;
      return {
        difficulty: "sedang",
        tags: ["konversi-satuan", "volume", "satuan-si"],
        question: `Sebuah wadah menampung $${liter}\\,\\text{liter}$ air. Volume air tersebut dalam satuan SI adalah ...`,
        correct: `$${fmt(liter / 1000, 3)}\\,\\text{m}^3$`,
        distractors: [`$${fmt(liter / 100, 3)}\\,\\text{m}^3$`, `$${fmt(liter / 10, 3)}\\,\\text{m}^3$`, `$${fmt(liter * 1000)}\\,\\text{m}^3$`],
        explanation: `Satuan SI volume adalah meter kubik, dan $1\\,\\text{liter} = 1\\,\\text{dm}^3 = 10^{-3}\\,\\text{m}^3$. Maka $${liter}\\,\\text{liter} = ${liter} \\times 10^{-3} = ${fmt(liter / 1000, 3)}\\,\\text{m}^3$.`,
      };
    }
    if (i === 10) {
      const suhu = randInt(r, -20, 120) || 4;
      return {
        difficulty: "sulit",
        tags: ["suhu", "konversi-satuan", "satuan-si"],
        question: `Suhu udara di sebuah ruang pendingin tercatat $${suhu}\\,^{\\circ}\\text{C}$. Suhu tersebut dalam satuan kelvin adalah ...`,
        correct: `$${suhu + 273}\\,\\text{K}$`,
        distractors: [`$${suhu + 271}\\,\\text{K}$`, `$${suhu + 275}\\,\\text{K}$`, `$${273 - suhu}\\,\\text{K}$`],
        explanation: `Hubungan skala Celsius dan kelvin adalah $T_{\\text{K}} = T_{\\text{C}} + 273$. Dengan $T_{\\text{C}} = ${suhu}$, diperoleh $T_{\\text{K}} = ${suhu} + 273 = ${suhu + 273}\\,\\text{K}$. Menambahkan 271 atau mengurangi dari 273 mengabaikan definisi titik nol mutlak.`,
      };
    }
    // i === 4 jatuh ke konversi kelajuan alternatif bila diperlukan
    const k = randInt(r, 3, 12);
    const v = 18 * k;
    return {
      difficulty: "mudah",
      tags: ["konversi-satuan", "kelajuan"],
      question: `Kelajuan sebuah ${kendaraan} adalah $${v}\\,\\text{km/jam}$. Jika dinyatakan dalam m/s, nilainya adalah ...`,
      correct: `$${fmt(v / 3.6)}\\,\\text{m/s}$`,
      distractors: [`$${fmt(v * 3.6)}\\,\\text{m/s}$`, `$${fmt(v / 3.6 / 2)}\\,\\text{m/s}$`, `$${fmt(v / 3.6 + 10)}\\,\\text{m/s}$`],
      explanation: `Bagi nilai km/jam dengan 3,6: $${v} : 3{,}6 = ${fmt(v / 3.6)}\\,\\text{m/s}$.`,
    };
  },
  "kinematika-glb": (r, i) => {
    const benda = ctx(["bus kota", "kereta barang", "mobil dinas", "sepeda motor", "truk ringan", "kapal feri", "kereta penumpang", "mobil patroli", "kendaraan logistik", "kereta cepat"], i);
    if (i === 1) {
      const v = randInt(r, 4, 25);
      const t = randInt(r, 3, 12);
      const s = v * t;
      return {
        difficulty: "mudah",
        tags: ["glb", "jarak", "kelajuan"],
        question: `Sebuah ${benda} bergerak lurus dengan kelajuan tetap $${v}\\,\\text{m/s}$ selama $${t}\\,\\text{s}$. Jarak yang ditempuh kendaraan tersebut adalah ...`,
        correct: `$${s}\\,\\text{m}$`,
        distractors: [`$${s * 2}\\,\\text{m}$`, `$${v + t}\\,\\text{m}$`, `$${fmt(half(s))}\\,\\text{m}$`],
        explanation: `Pada gerak lurus beraturan, $s = v \\cdot t$. Substitusi $v = ${v}\\,\\text{m/s}$ dan $t = ${t}\\,\\text{s}$ menghasilkan $s = ${v} \\times ${t} = ${s}\\,\\text{m}$.`,
      };
    }
    if (i === 2) {
      const v = randInt(r, 4, 20);
      const t = randInt(r, 2, 10);
      const s = v * t;
      return {
        difficulty: "mudah",
        tags: ["glb", "kelajuan", "jarak"],
        question: `Sebuah ${benda} menempuh jarak $${s}\\,\\text{m}$ dalam waktu $${t}\\,\\text{s}$ dengan kelajuan tetap. Kelajuan kendaraan tersebut adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: near(v, i, 2).map((n) => `$${n}\\,\\text{m/s}$`),
        explanation: `Kelajuan adalah jarak dibagi waktu: $v = \\frac{s}{t} = \\frac{${s}}{${t}} = ${v}\\,\\text{m/s}$.`,
      };
    }
    if (i === 3) {
      const vA = randInt(r, 4, 15);
      let vB = randInt(r, 4, 15);
      if (vB === vA) vB = vA + 2;
      const t = randInt(r, 2, 8);
      const d = (vA + vB) * t;
      return {
        difficulty: "mudah",
        tags: ["glb", "gerak-relatif", "waktu-temu"],
        question: `Dua ${benda} bergerak saling mendekat dari dua tempat yang berjarak $${d}\\,\\text{m}$. Kelajuan keduanya masing-masing $${vA}\\,\\text{m/s}$ dan $${vB}\\,\\text{m/s}$. Keduanya bertemu setelah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: near(t, i, 1).map((n) => `$${n}\\,\\text{s}$`),
        explanation: `Karena bergerak saling mendekat, kelajuan relatifnya adalah $v_A + v_B = ${vA} + ${vB} = ${vA + vB}\\,\\text{m/s}$. Waktu bertemu $t = \\frac{d}{v_A+v_B} = \\frac{${d}}{${vA + vB}} = ${t}\\,\\text{s}$.`,
      };
    }
    if (i === 4) {
      const vA = randInt(r, 12, 25);
      const vB = randInt(r, 4, 9);
      const t = randInt(r, 2, 8);
      const d = (vA - vB) * t;
      return {
        difficulty: "mudah",
        tags: ["glb", "gerak-relatif", "kejar"],
        question: `Sebuah ${benda} bergerak dengan kelajuan $${vA}\\,\\text{m/s}$ mengejar kendaraan lain yang berada $${d}\\,\\text{m}$ di depannya dan bergerak searah dengan kelajuan $${vB}\\,\\text{m/s}$. Waktu yang diperlukan untuk menyusul adalah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: near(t, i, 1).map((n) => `$${n}\\,\\text{s}$`),
        explanation: `Selisih kelajuan $v_A - v_B = ${vA} - ${vB} = ${vA - vB}\\,\\text{m/s}$ adalah kelajuan relatif untuk menutup jarak. Maka $t = \\frac{d}{v_A-v_B} = \\frac{${d}}{${vA - vB}} = ${t}\\,\\text{s}$.`,
      };
    }
    if (i === 5) {
      const v = 18 * randInt(r, 2, 6);
      const u = v / 3.6;
      const t = randInt(r, 4, 20);
      const s = u * t;
      return {
        difficulty: "sedang",
        tags: ["glb", "konversi-satuan", "jarak"],
        question: `Sebuah ${benda} bergerak dengan kelajuan $${v}\\,\\text{km/jam}$ selama $${t}\\,\\text{s}$. Jarak yang ditempuh adalah ...`,
        correct: `$${fmt(s)}\\,\\text{m}$`,
        distractors: [`$${fmt(v * t)}\\,\\text{m}$`, `$${fmt(half(s))}\\,\\text{m}$`, `$${fmt(s * 2)}\\,\\text{m}$`],
        explanation: `Ubah kelajuan lebih dahulu: $${v}\\,\\text{km/jam} = \\frac{${v}}{3{,}6} = ${fmt(u)}\\,\\text{m/s}$. Kemudian $s = v \\cdot t = ${fmt(u)} \\times ${t} = ${fmt(s)}\\,\\text{m}$. Mengalikan langsung km/jam dengan sekon menghasilkan satuan yang tidak konsisten.`,
      };
    }
    if (i === 6) {
      const t = randInt(r, 1, 4);
      const d = 170 * t;
      return {
        difficulty: "sedang",
        tags: ["bunyi", "glb", "jarak"],
        question: `Bunyi guntur terdengar $${t}\\,\\text{s}$ setelah kilat terlihat. Jika kelajuan bunyi di udara $340\\,\\text{m/s}$, jarak sumber guntur dari pengamat adalah ...`,
        correct: `$${fmtInt(d)}\\,\\text{m}$`,
        distractors: [`$${fmtInt(340 * t)}\\,\\text{m}$`, `$${fmtInt(85 * t)}\\,\\text{m}$`, `$${fmtInt(680 * t)}\\,\\text{m}$`],
        explanation: `Bunyi merambat sekali dari sumber guntur ke pengamat, sehingga $d = v \\cdot t = 340 \\times ${t} = ${fmtInt(d)}\\,\\text{m}$. Faktor 2 hanya dipakai jika bunyi dipantulkan, misalnya pada gaung.`,
      };
    }
    if (i === 7) {
      const L = 10 * randInt(r, 4, 12);
      const B = 10 * randInt(r, 8, 24);
      const v = 10;
      const t = (L + B) / v;
      return {
        difficulty: "sedang",
        tags: ["glb", "jarak", "waktu"],
        question: `Sebuah kereta dengan panjang $${L}\\,\\text{m}$ melintasi jembatan sepanjang $${B}\\,\\text{m}$ dengan kelajuan tetap $${v}\\,\\text{m/s}$. Waktu sejak lokomotif masuk jembatan sampai gerbong terakhir keluar jembatan adalah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: [`$${fmt(B / v)}\\,\\text{s}$`, `$${fmt(L / v)}\\,\\text{s}$`, `$${fmt((L + B) / (2 * v))}\\,\\text{s}$`],
        explanation: `Seluruh kereta harus melewati jembatan, sehingga jarak total $= L + B = ${L} + ${B} = ${L + B}\\,\\text{m}$. Maka $t = \\frac{L+B}{v} = \\frac{${L + B}}{${v}} = ${t}\\,\\text{s}$.`,
      };
    }
    if (i === 8) {
      const v1 = randInt(r, 10, 20);
      const v2 = randInt(r, 20, 40);
      const t = randInt(r, 2, 5);
      const d = (v1 + v2) * t;
      return {
        difficulty: "sedang",
        tags: ["glb", "gerak-relatif", "kelajuan"],
        question: `Dua ${benda} berangkat bersamaan dari dua kota yang berjarak $${d}\\,\\text{km}$ dan bergerak saling mendekat. Jika keduanya bertemu setelah $${t}\\,\\text{jam}$ dan kelajuan pertama $${v1}\\,\\text{km/jam}$, kelajuan kedua adalah ...`,
        correct: `$${v2}\\,\\text{km/jam}$`,
        distractors: near(v2, i, 4).map((n) => `$${n}\\,\\text{km/jam}$`),
        explanation: `Jumlah kelajuan $v_1 + v_2 = \\frac{d}{t} = \\frac{${d}}{${t}} = ${d / t}\\,\\text{km/jam}$. Maka $v_2 = ${d / t} - ${v1} = ${v2}\\,\\text{km/jam}$.`,
      };
    }
    if (i === 9) {
      const diff = 5;
      const k = randInt(r, 1, 4);
      const vA = randInt(r, 5, 10);
      const t0 = diff * k;
      const t = vA * k;
      return {
        difficulty: "sulit",
        tags: ["glb", "kejar", "gerak-relatif"],
        question: `Sebuah ${benda} bergerak dengan kelajuan $${vA}\\,\\text{m/s}$ dan melewati sebuah titik. Setelah $${t0}\\,\\text{s}$, kendaraan kedua berangkat dari titik yang sama dengan kelajuan $${vA + diff}\\,\\text{m/s}$. Kendaraan kedua menyusul kendaraan pertama setelah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: near(t, i, 2).map((n) => `$${n}\\,\\text{s}$`),
        explanation: `Saat kendaraan kedua berangkat, kendaraan pertama sudah berada $d = ${vA} \\times ${t0} = ${vA * t0}\\,\\text{m}$ di depan. Selisih kelajuan $${diff}\\,\\text{m/s}$, sehingga $t = \\frac{${vA * t0}}{${diff}} = ${t}\\,\\text{s}$. Waktu tempuh kendaraan pertama sejak awal adalah $${t0} + ${t} = ${t0 + t}\\,\\text{s}$.`,
      };
    }
    const pasangan = [
      [20, 30],
      [30, 60],
      [40, 60],
      [10, 30],
      [60, 120],
      [20, 60],
      [40, 120],
      [50, 100],
      [30, 40],
      [60, 80],
    ][(i - 10) % 10];
    const [v1, v2] = pasangan;
    const avg = (2 * v1 * v2) / (v1 + v2);
    return {
      difficulty: "sulit",
      tags: ["glb", "kelajuan-rata-rata", "perjalanan"],
      question: `Sebuah ${benda} menempuh perjalanan pergi-pulang pada lintasan yang sama. Saat pergi kelajuannya $${v1}\\,\\text{km/jam}$ dan saat pulang $${v2}\\,\\text{km/jam}$. Kelajuan rata-rata untuk seluruh perjalanan adalah ...`,
      correct: `$${fmt(avg)}\\,\\text{km/jam}$`,
      distractors: [`$${fmt((v1 + v2) / 2)}\\,\\text{km/jam}$`, `$${v1}\\,\\text{km/jam}$`, `$${v2}\\,\\text{km/jam}$`],
      explanation: `Untuk jarak pergi dan pulang yang sama, kelajuan rata-rata adalah rata-rata harmonik: $\\bar{v} = \\frac{2v_1v_2}{v_1+v_2} = \\frac{2 \\times ${v1} \\times ${v2}}{${v1}+${v2}} = ${fmt(avg)}\\,\\text{km/jam}$. Rata-rata aritmetika $${fmt((v1 + v2) / 2)}$ terlalu besar karena waktu di lintasan lambat lebih lama.`,
    };
  },

  "kinematika-glbb": (r, i) => {
    const benda = ctx(["mobil", "kereta", "sepeda motor", "truk", "bus", "kendaraan uji", "pesawat di landasan", "kereta listrik", "mobil listrik", "kendaraan penjelajah"], i);
    if (i === 1) {
      const v0 = randInt(r, 2, 20);
      const a = randInt(r, 1, 6);
      const t = randInt(r, 2, 10);
      const v = v0 + a * t;
      return {
        difficulty: "mudah",
        tags: ["glbb", "percepatan", "kecepatan"],
        question: `Sebuah ${benda} bergerak dengan kecepatan awal $${v0}\\,\\text{m/s}$ dan percepatan tetap $${a}\\,\\text{m/s}^2$. Setelah $${t}\\,\\text{s}$, kecepatan kendaraan tersebut adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${v0 + a}\\,\\text{m/s}$`, `$${v0 * t + a}\\,\\text{m/s}$`, `$${a * t}\\,\\text{m/s}$`],
        explanation: `Gunakan $v = v_0 + at$. Substitusi menghasilkan $v = ${v0} + ${a} \\times ${t} = ${v0} + ${a * t} = ${v}\\,\\text{m/s}$.`,
      };
    }
    if (i === 2) {
      const v0 = randInt(r, 2, 12);
      const a = randInt(r, 1, 4);
      const t = randInt(r, 2, 8);
      const s = v0 * t + (a * t * t) / 2;
      return {
        difficulty: "mudah",
        tags: ["glbb", "jarak", "percepatan"],
        question: `Sebuah ${benda} memiliki kecepatan awal $${v0}\\,\\text{m/s}$ dan mengalami percepatan tetap $${a}\\,\\text{m/s}^2$ selama $${t}\\,\\text{s}$. Jarak yang ditempuh adalah ...`,
        correct: `$${fmt(s)}\\,\\text{m}$`,
        distractors: [`$${fmt(v0 * t)}\\text{ m}$`, `$${fmt(v0 * t + a * t * t)}\\text{ m}$`, `$${fmt(half(a * t * t))}\\text{ m}$`],
        explanation: `Jarak pada GLBB: $s = v_0t + \\frac{1}{2}at^2 = ${v0}(${t}) + \\frac{1}{2}(${a})(${t})^2 = ${v0 * t} + ${fmt(half(a * t * t))} = ${fmt(s)}\\,\\text{m}$. Suku $\\frac{1}{2}at^2$ tidak boleh dihilangkan.`,
      };
    }
    if (i === 3) {
      const a = randInt(r, 2, 8);
      const t = randInt(r, 3, 10);
      const s = half(a * t * t);
      return {
        difficulty: "mudah",
        tags: ["glbb", "gerak-dari-diam", "jarak"],
        question: `Sebuah ${benda} bergerak dari keadaan diam dengan percepatan tetap $${a}\\,\\text{m/s}^2$. Jarak yang ditempuh setelah $${t}\\,\\text{s}$ adalah ...`,
        correct: `$${fmt(s)}\\,\\text{m}$`,
        distractors: [`$${fmt(a * t * t)}\\text{ m}$`, `$${fmt(a * t)}\\text{ m}$`, `$${fmt(half(a * t))}\\text{ m}$`],
        explanation: `Karena $v_0 = 0$, berlaku $s = \\frac{1}{2}at^2 = \\frac{1}{2}(${a})(${t})^2 = ${fmt(s)}\\,\\text{m}$.`,
      };
    }
    if (i === 4) {
      const v0 = randInt(r, 2, 10);
      const a = randInt(r, 1, 4);
      const t = randInt(r, 2, 8);
      const v = v0 + a * t;
      const s = v0 * t + half(a * t * t);
      return {
        difficulty: "sedang",
        tags: ["glbb", "percepatan", "kinematika"],
        question: `Kecepatan sebuah ${benda} bertambah dari $${v0}\\,\\text{m/s}$ menjadi $${v}\\,\\text{m/s}$ setelah menempuh jarak $${fmt(s)}\\,\\text{m}$. Percepatan kendaraan tersebut adalah ...`,
        correct: `$${a}\\,\\text{m/s}^2$`,
        distractors: near(a, i, 1).map((n) => `$${n}\\,\\text{m/s}^2$`),
        explanation: `Gunakan hubungan tanpa waktu: $v^2 = v_0^2 + 2as$, sehingga $a = \\frac{v^2 - v_0^2}{2s} = \\frac{${v}^2 - ${v0}^2}{2(${fmt(s)})} = ${a}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 5) {
      const a = randInt(r, 2, 5);
      const k = randInt(r, 2, 4);
      const v0 = 2 * a * k;
      const s = 2 * a * k * k;
      return {
        difficulty: "sedang",
        tags: ["glbb", "pengereman", "jarak-tempuh"],
        question: `Sebuah ${benda} melaju $${v0}\\,\\text{m/s}$ lalu direm dengan perlambatan tetap $${a}\\,\\text{m/s}^2$ hingga berhenti. Jarak yang ditempuh selama pengereman adalah ...`,
        correct: `$${s}\\,\\text{m}$`,
        distractors: [`$${fmt(half(s))}\\text{ m}$`, `$${fmt(s * 2)}\\text{ m}$`, `$${fmt(v0 * a)}\\text{ m}$`],
        explanation: `Saat berhenti $v = 0$, sehingga $0 = v_0^2 - 2as$ dan $s = \\frac{v_0^2}{2a} = \\frac{${v0}^2}{2(${a})} = ${s}\\,\\text{m}$. Faktor 2 pada penyebut sering terlewat.`,
      };
    }
    if (i === 6) {
      const v0 = randInt(r, 15, 30);
      const a = randInt(r, 1, 4);
      const t = randInt(r, 2, 4);
      const v = v0 - a * t;
      return {
        difficulty: "sedang",
        tags: ["glbb", "perlambatan", "kecepatan"],
        question: `Sebuah ${benda} bergerak dengan kecepatan $${v0}\\,\\text{m/s}$ kemudian mengalami perlambatan tetap $${a}\\,\\text{m/s}^2$ selama $${t}\\,\\text{s}$. Kecepatan akhirnya adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${v0 + a * t}\\,\\text{m/s}$`, `$${v0 - a}\\,\\text{m/s}$`, `$${a * t}\\,\\text{m/s}$`],
        explanation: `Perlambatan berarti percepatan bernilai negatif: $v = v_0 - at = ${v0} - ${a}(${t}) = ${v}\\,\\text{m/s}$. Menambahkan $at$ justru menggambarkan percepatan, bukan perlambatan.`,
      };
    }
    if (i === 7) {
      const t = randInt(r, 2, 5);
      const h = half(G * t * t);
      return {
        difficulty: "sedang",
        tags: ["jatuh-bebas", "glbb", "ketinggian"],
        question: `Sebuah benda dijatuhkan tanpa kecepatan awal dari ketinggian tertentu dan menyentuh tanah setelah $${t}\\,\\text{s}$. Jika $g = 10\\,\\text{m/s}^2$ dan hambatan udara diabaikan, ketinggian awal benda adalah ...`,
        correct: `$${h}\\,\\text{m}$`,
        distractors: [`$${fmt(G * t)}\\text{ m}$`, `$${fmt(G * t * t)}\\text{ m}$`, `$${fmt(half(G * t))}\\text{ m}$`],
        explanation: `Jatuh bebas adalah GLBB dengan $v_0 = 0$ dan $a = g$: $h = \\frac{1}{2}gt^2 = \\frac{1}{2}(10)(${t})^2 = ${h}\\,\\text{m}$.`,
      };
    }
    if (i === 8) {
      const t = randInt(r, 2, 6);
      const h = half(G * t * t);
      const v = G * t;
      return {
        difficulty: "sedang",
        tags: ["jatuh-bebas", "kecepatan", "glbb"],
        question: `Sebuah benda jatuh bebas dari ketinggian $${h}\\,\\text{m}$. Jika $g = 10\\,\\text{m/s}^2$, kecepatan benda tepat sebelum menyentuh tanah adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(Math.sqrt(G * h))}\\text{ m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`],
        explanation: `Dari $v^2 = 2gh$ diperoleh $v = \\sqrt{2 \\times 10 \\times ${h}} = ${v}\\,\\text{m/s}$, sama dengan $v = gt = 10 \\times ${t}$.`,
      };
    }
    if (i === 9) {
      const k = randInt(r, 2, 4);
      const v0 = 10 * k;
      const hmax = 5 * k * k;
      return {
        difficulty: "sulit",
        tags: ["gerak-vertikal", "ketinggian-maksimum", "glbb"],
        question: `Sebuah bola dilempar vertikal ke atas dengan kecepatan awal $${v0}\\,\\text{m/s}$. Jika $g = 10\\,\\text{m/s}^2$, ketinggian maksimum yang dicapai bola adalah ...`,
        correct: `$${hmax}\\,\\text{m}$`,
        distractors: [`$${hmax * 2}\\,\\text{m}$`, `$${fmt(hmax / 2)}\\text{ m}$`, `$${fmt(v0 * v0 / G)}\\text{ m}$`],
        explanation: `Di titik tertinggi $v = 0$, sehingga $0 = v_0^2 - 2gh$ dan $h = \\frac{v_0^2}{2g} = \\frac{${v0}^2}{20} = ${hmax}\\,\\text{m}$.`,
      };
    }
    const v0 = randInt(r, 2, 10);
    const a = randInt(r, 1, 4);
    const v = v0 + 2 * a;
    const s = 2 * (v0 + a);
    return {
      difficulty: "sulit",
      tags: ["glbb", "kecepatan-akhir", "kinematika"],
      question: `Sebuah ${benda} bergerak dengan kecepatan awal $${v0}\\,\\text{m/s}$ dan percepatan tetap $${a}\\,\\text{m/s}^2$ sepanjang lintasan $${s}\\,\\text{m}$. Kecepatan akhir benda tersebut adalah ...`,
      correct: `$${v}\\,\\text{m/s}$`,
      distractors: [`$${v0 + a * s}\\,\\text{m/s}$`, `$${fmt(Math.sqrt(v0 * v0 + a * s))}\\text{ m/s}$`, `$${v0 + a}\\,\\text{m/s}$`],
      explanation: `Gunakan $v^2 = v_0^2 + 2as$: $v^2 = ${v0}^2 + 2(${a})(${s}) = ${v0 * v0 + 2 * a * s}$, sehingga $v = ${v}\\,\\text{m/s}$.`,
    };
  },
  "gerak-parabola": (r, i) => {
    const bola = ctx(["bola", "batu", "peluru", "bola kasti", "bola golf", "anak panah", "bola voli", "bola tenis", "proyektil", "bola basket"], i);
    if (i === 1) {
      const k = randInt(r, 2, 8);
      const v0 = 10 * k;
      const R = 10 * k * k;
      return {
        difficulty: "mudah",
        tags: ["gerak-parabola", "jarak-horizontal", "sudut-elevasi"],
        question: `Sebuah ${bola} dilempar dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $45^{\\circ}$. Jika $g = 10\\,\\text{m/s}^2$, jarak horizontal maksimum yang dicapai adalah ...`,
        correct: `$${R}\\,\\text{m}$`,
        distractors: [`$${R * 2}\\,\\text{m}$`, `$${fmt(half(R))}\\text{ m}$`, `$${fmt(R / 4)}\\text{ m}$`],
        explanation: `Jarak terjauh pada bidang datar: $R = \\frac{v_0^2 \\sin 2\\theta}{g}$. Untuk $\\theta = 45^{\\circ}$, $\\sin 90^{\\circ} = 1$, sehingga $R = \\frac{${v0}^2}{10} = ${R}\\,\\text{m}$.`,
      };
    }
    if (i === 2) {
      const k = randInt(r, 2, 6);
      const v0 = 20 * k;
      const H = 5 * k * k;
      return {
        difficulty: "mudah",
        tags: ["gerak-parabola", "tinggi-maksimum", "sudut-elevasi"],
        question: `Sebuah ${bola} dilempar dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $30^{\\circ}$. Jika $g = 10\\,\\text{m/s}^2$, tinggi maksimum yang dicapai adalah ...`,
        correct: `$${H}\\,\\text{m}$`,
        distractors: [`$${H * 2}\\,\\text{m}$`, `$${fmt(H / 2)}\\text{ m}$`, `$${fmt(H * 4)}\\text{ m}$`],
        explanation: `Komponen vertikal $v_{0y} = v_0 \\sin 30^{\\circ} = ${v0}(0{,}5) = ${fmt(v0 * 0.5)}\\,\\text{m/s}$. Tinggi maksimum $H = \\frac{v_{0y}^2}{2g} = \\frac{${fmt(v0 * 0.5)}^2}{20} = ${H}\\,\\text{m}$.`,
      };
    }
    if (i === 3) {
      const k = randInt(r, 2, 6);
      const v0 = 20 * k;
      const t = 2 * k;
      return {
        difficulty: "mudah",
        tags: ["gerak-parabola", "waktu-terbang", "sudut-elevasi"],
        question: `Sebuah ${bola} ditendang dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $30^{\\circ}$ dari tanah datar. Jika $g = 10\\,\\text{m/s}^2$, lama bola berada di udara adalah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: [`$${k}\\,\\text{s}$`, `$${t * 2}\\,\\text{s}$`, `$${fmt(t / 2)}\\text{ s}$`],
        explanation: `Waktu terbang $t = \\frac{2v_0\\sin\\theta}{g} = \\frac{2(${v0})(0{,}5)}{10} = ${t}\\,\\text{s}$. Faktor 2 muncul karena bola naik lalu turun kembali ke ketinggian yang sama.`,
      };
    }
    if (i === 4) {
      const t = randInt(r, 2, 5);
      const h = 5 * t * t;
      return {
        difficulty: "mudah",
        tags: ["gerak-parabola", "jatuh-bebas", "waktu"],
        question: `Sebuah ${bola} dilempar horizontal dari atas meja setinggi $${h}\\,\\text{m}$. Jika $g = 10\\,\\text{m/s}^2$, waktu yang diperlukan bola sampai ke lantai adalah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: [`$${t * 2}\\,\\text{s}$`, `$${fmt(t / 2)}\\text{ s}$`, `$${h}\\,\\text{s}$`],
        explanation: `Gerak vertikal tidak dipengaruhi kecepatan horizontal. Dari $h = \\frac{1}{2}gt^2$ diperoleh $t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{${2 * h}}{10}} = ${t}\\,\\text{s}$.`,
      };
    }
    if (i === 5) {
      const k = randInt(r, 2, 8);
      const v0 = 10 * k;
      const vx = 8 * k;
      return {
        difficulty: "sedang",
        tags: ["gerak-parabola", "komponen-kecepatan", "trigonometri"],
        question: `Sebuah ${bola} dilempar dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$). Komponen kecepatan awal pada arah horizontal adalah ...`,
        correct: `$${vx}\\,\\text{m/s}$`,
        distractors: [`$${6 * k}\\,\\text{m/s}$`, `$${v0}\\,\\text{m/s}$`, `$${fmt(half(vx))}\\text{ m/s}$`],
        explanation: `$v_{0x} = v_0 \\cos\\theta = ${v0}(0{,}8) = ${vx}\\,\\text{m/s}$. Nilai $${6 * k}\\,\\text{m/s}$ adalah komponen vertikal $v_0\\sin 37^{\\circ}$.`,
      };
    }
    if (i === 6) {
      const k = randInt(r, 2, 6);
      const v0 = 25 * k;
      const t = 2 * k;
      return {
        difficulty: "sedang",
        tags: ["gerak-parabola", "titik-tertinggi", "waktu"],
        question: `Sebuah ${bola} dilempar dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $53^{\\circ}$ ($\\sin 53^{\\circ} = 0{,}8$). Waktu untuk mencapai titik tertinggi adalah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: [`$${t * 2}\\,\\text{s}$`, `$${k}\\,\\text{s}$`, `$${fmt(t * 1.5)}\\text{ s}$`],
        explanation: `Di titik tertinggi $v_y = 0$, sehingga $t = \\frac{v_0\\sin\\theta}{g} = \\frac{${v0}(0{,}8)}{10} = ${t}\\,\\text{s}$. Ini separuh dari waktu terbang total.`,
      };
    }
    if (i === 7) {
      const k = randInt(r, 2, 7);
      const R = 10 * k * k;
      const v0 = 10 * k;
      return {
        difficulty: "sedang",
        tags: ["gerak-parabola", "kecepatan-awal", "jarak-terjauh"],
        question: `Sebuah ${bola} harus mencapai sasaran pada jarak horizontal $${R}\\,\\text{m}$ dengan sudut elevasi $45^{\\circ}$. Jika $g = 10\\,\\text{m/s}^2$, kecepatan awal yang diperlukan adalah ...`,
        correct: `$${v0}\\,\\text{m/s}$`,
        distractors: [`$${fmt(v0 * 2)}\\text{ m/s}$`, `$${fmt(half(v0))}\\text{ m/s}$`, `$${fmt(Math.sqrt(R * 2 * G))}\\text{ m/s}$`],
        explanation: `Untuk $\\theta = 45^{\\circ}$ berlaku $R = \\frac{v_0^2}{g}$, sehingga $v_0 = \\sqrt{gR} = \\sqrt{10 \\times ${R}} = ${v0}\\,\\text{m/s}$.`,
      };
    }
    if (i === 8) {
      const t = randInt(r, 2, 4);
      const h = 5 * t * t;
      const v0 = randInt(r, 5, 20);
      const x = v0 * t;
      return {
        difficulty: "sedang",
        tags: ["gerak-parabola", "jarak-horizontal", "lemparan-horizontal"],
        question: `Sebuah ${bola} dilempar horizontal dengan kecepatan $${v0}\\,\\text{m/s}$ dari ketinggian $${h}\\,\\text{m}$. Jika $g = 10\\,\\text{m/s}^2$, jarak horizontal tempat bola mendarat adalah ...`,
        correct: `$${x}\\,\\text{m}$`,
        distractors: [`$${v0 * h}\\,\\text{m}$`, `$${fmt(half(x))}\\text{ m}$`, `$${fmt(x * 2)}\\text{ m}$`],
        explanation: `Waktu jatuh $t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{${2 * h}}{10}} = ${t}\\,\\text{s}$. Jarak horizontal $x = v_0t = ${v0} \\times ${t} = ${x}\\,\\text{m}$.`,
      };
    }
    if (i === 9) {
      const k = randInt(r, 2, 8);
      const v0 = 10 * k;
      const v = 8 * k;
      return {
        difficulty: "sulit",
        tags: ["gerak-parabola", "titik-tertinggi", "kecepatan"],
        question: `Sebuah ${bola} dilempar dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $37^{\\circ}$ ($\\cos 37^{\\circ} = 0{,}8$). Besar kecepatan bola tepat di titik tertinggi lintasannya adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$0\\,\\text{m/s}$`, `$${6 * k}\\,\\text{m/s}$`, `$${v0}\\,\\text{m/s}$`],
        explanation: `Di titik tertinggi komponen vertikal kecepatan nol, tetapi komponen horizontal tetap: $v = v_0\\cos\\theta = ${v0}(0{,}8) = ${v}\\,\\text{m/s}$.`,
      };
    }
    const k = randInt(r, 2, 5);
    const v0 = 25 * k;
    const R = 60 * k * k;
    return {
      difficulty: "sulit",
      tags: ["gerak-parabola", "jarak-terjauh", "sudut-elevasi"],
      question: `Sebuah ${bola} ditembakkan dengan kecepatan awal $${v0}\\,\\text{m/s}$ pada sudut elevasi $53^{\\circ}$ ($\\sin 53^{\\circ} = 0{,}8$, $\\cos 53^{\\circ} = 0{,}6$). Jika $g = 10\\,\\text{m/s}^2$, jarak horizontal yang ditempuh bola saat kembali ke ketinggian semula adalah ...`,
      correct: `$${R}\\,\\text{m}$`,
      distractors: [`$${fmt(half(R))}\\text{ m}$`, `$${R * 2}\\,\\text{m}$`, `$${fmt(R * 0.6)}\\text{ m}$`],
      explanation: `$R = \\frac{v_0^2 \\sin 2\\theta}{g}$ dengan $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta = 2(0{,}8)(0{,}6) = 0{,}96$. Maka $R = \\frac{${v0}^2 (0{,}96)}{10} = ${R}\\,\\text{m}$.`,
    };
  },

  "hukum-newton": (r, i) => {
    const benda = ctx(["balok", "peti", "kereta dorong", "lemari", "kotak", "drum", "papan", "mesin", "gerobak", "kontainer"], i);
    if (i === 1) {
      const m = randInt(r, 2, 10);
      const a = randInt(r, 2, 8);
      const F = m * a;
      return {
        difficulty: "mudah",
        tags: ["hukum-newton", "gaya", "percepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ didorong pada lantai licin sehingga bergerak dengan percepatan $${a}\\,\\text{m/s}^2$. Gaya yang bekerja pada benda tersebut adalah ...`,
        correct: `$${F}\\,\\text{N}$`,
        distractors: [`$${m + a}\\,\\text{N}$`, `$${fmt(half(F))}\\text{ N}$`, `$${fmt(m / a)}\\text{ N}$`],
        explanation: `Menurut hukum II Newton, $F = ma = ${m} \\times ${a} = ${F}\\,\\text{N}$. Massa dan percepatan tidak dijumlahkan karena satuannya berbeda.`,
      };
    }
    if (i === 2) {
      const m = randInt(r, 2, 20);
      const w = m * G;
      return {
        difficulty: "mudah",
        tags: ["hukum-newton", "berat", "gravitasi"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ berada di permukaan bumi. Jika $g = 10\\,\\text{m/s}^2$, berat benda tersebut adalah ...`,
        correct: `$${w}\\,\\text{N}$`,
        distractors: [`$${m}\\,\\text{N}$`, `$${w * 2}\\,\\text{N}$`, `$${fmt(m / G)}\\text{ N}$`],
        explanation: `Berat adalah gaya gravitasi, $w = mg = ${m} \\times 10 = ${w}\\,\\text{N}$. Massa tetap $${m}\\,\\text{kg}$, sedangkan berat bergantung pada percepatan gravitasi.`,
      };
    }
    if (i === 3) {
      const m = randInt(r, 2, 8);
      const F1 = randInt(r, 20, 60);
      const F2 = randInt(r, 5, 15);
      const a = (F1 - F2) / m;
      return {
        difficulty: "mudah",
        tags: ["hukum-newton", "resultan-gaya", "percepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ ditarik ke kanan dengan gaya $${F1}\\,\\text{N}$ dan ditahan gaya gesek $${F2}\\,\\text{N}$ yang arahnya ke kiri. Percepatan benda adalah ...`,
        correct: `$${fmt(a)}\\,\\text{m/s}^2$`,
        distractors: [`$${fmt((F1 + F2) / m)}\\text{ m/s}^2$`, `$${fmt(F1 / m)}\\text{ m/s}^2$`, `$${fmt((F1 - F2) * m)}\\text{ m/s}^2$`],
        explanation: `Resultan gaya $\\Sigma F = ${F1} - ${F2} = ${F1 - F2}\\,\\text{N}$ (ke kanan). Maka $a = \\frac{\\Sigma F}{m} = \\frac{${F1 - F2}}{${m}} = ${fmt(a)}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 40, 80);
      const a = randInt(r, 1, 4);
      const N = m * (G + a);
      return {
        difficulty: "mudah",
        tags: ["hukum-newton", "gaya-normal", "lift"],
        question: `Seseorang bermassa $${m}\\,\\text{kg}$ berdiri di dalam lift yang bergerak ke atas dengan percepatan $${a}\\,\\text{m/s}^2$. Jika $g = 10\\,\\text{m/s}^2$, gaya normal lantai lift pada orang tersebut adalah ...`,
        correct: `$${N}\\,\\text{N}$`,
        distractors: [`$${m * G}\\,\\text{N}$`, `$${m * (G - a)}\\,\\text{N}$`, `$${m * a}\\,\\text{N}$`],
        explanation: `Pada lift yang dipercepat ke atas berlaku $N - mg = ma$, sehingga $N = m(g+a) = ${m}(10 + ${a}) = ${N}\\,\\text{N}$. Gaya normal lebih besar dari berat karena lift mempercepat orang ke atas.`,
      };
    }
    if (i === 5) {
      const m = randInt(r, 30, 70);
      const a = randInt(r, 1, 3);
      const N = m * (G - a);
      return {
        difficulty: "sedang",
        tags: ["hukum-newton", "gaya-normal", "lift"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ berada di lantai lift yang bergerak ke bawah dengan percepatan $${a}\\,\\text{m/s}^2$. Jika $g = 10\\,\\text{m/s}^2$, gaya normal pada benda adalah ...`,
        correct: `$${N}\\,\\text{N}$`,
        distractors: [`$${m * (G + a)}\\,\\text{N}$`, `$${m * G}\\,\\text{N}$`, `$${m * a}\\,\\text{N}$`],
        explanation: `Untuk lift yang dipercepat ke bawah, $mg - N = ma$ sehingga $N = m(g-a) = ${m}(10 - ${a}) = ${N}\\,\\text{N}$. Gaya normal lebih kecil dari berat benda.`,
      };
    }
    if (i === 6) {
      const m = randInt(r, 2, 12);
      const F = randInt(r, 20, 120);
      const a = F / m;
      return {
        difficulty: "sedang",
        tags: ["hukum-newton", "gaya", "percepatan"],
        question: `Gaya sebesar $${F}\\,\\text{N}$ bekerja pada ${benda} bermassa $${m}\\,\\text{kg}$ di lantai tanpa gesekan. Percepatan yang timbul adalah ...`,
        correct: `$${fmt(a)}\\,\\text{m/s}^2$`,
        distractors: [`$${fmt(F * m)}\\text{ m/s}^2$`, `$${fmt(F / (2 * m))}\\text{ m/s}^2$`, `$${fmt(F + m)}\\text{ m/s}^2$`],
        explanation: `Dari $F = ma$ diperoleh $a = \\frac{F}{m} = \\frac{${F}}{${m}} = ${fmt(a)}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 7) {
      const F1 = randInt(r, 3, 8) * 10;
      const F2 = randInt(r, 3, 8) * 10;
      const F = Math.sqrt(F1 * F1 + F2 * F2);
      return {
        difficulty: "sedang",
        tags: ["hukum-newton", "resultan-gaya", "vektor"],
        question: `Dua gaya saling tegak lurus masing-masing $${F1}\\,\\text{N}$ dan $${F2}\\,\\text{N}$ bekerja pada sebuah ${benda}. Besar resultan kedua gaya tersebut adalah ...`,
        correct: `$${fmt(F)}\\text{ N}$`,
        distractors: [`$${F1 + F2}\\,\\text{N}$`, `$${Math.abs(F1 - F2)}\\,\\text{N}$`, `$${fmt(F / 2)}\\text{ N}$`],
        explanation: `Karena saling tegak lurus, resultan dihitung dengan Pythagoras: $F = \\sqrt{F_1^2 + F_2^2} = \\sqrt{${F1 * F1} + ${F2 * F2}} = ${fmt(F)}\\,\\text{N}$. Penjumlahan langsung hanya berlaku bila gayanya segaris.`,
      };
    }
    if (i === 8) {
      const m = randInt(r, 2, 10);
      const F = m * randInt(r, 2, 6);
      const t = randInt(r, 2, 6);
      const v = (F / m) * t;
      return {
        difficulty: "sedang",
        tags: ["hukum-newton", "impuls-gaya", "kecepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ mula-mula diam, lalu dikenai gaya tetap $${F}\\,\\text{N}$ selama $${t}\\,\\text{s}$. Kecepatan benda setelah gaya berhenti bekerja adalah ...`,
        correct: `$${fmt(v)}\\,\\text{m/s}$`,
        distractors: [`$${fmt(F * t)}\\text{ m/s}$`, `$${fmt(F / (m * t))}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`],
        explanation: `Percepatan $a = \\frac{F}{m} = \\frac{${F}}{${m}} = ${fmt(F / m)}\\,\\text{m/s}^2$. Karena benda mulai dari diam, $v = at = ${fmt(F / m)} \\times ${t} = ${fmt(v)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 9) {
      const m = randInt(r, 50, 90);
      const a = randInt(r, 1, 3);
      const N = m * (G + a);
      return {
        difficulty: "sulit",
        tags: ["hukum-newton", "lift", "gaya-normal"],
        question: `Sebuah lift bermassa total $${m}\\,\\text{kg}$ bergerak ke bawah dan diperlambat dengan perlambatan $${a}\\,\\text{m/s}^2$ hingga berhenti. Jika $g = 10\\,\\text{m/s}^2$, gaya normal yang dikerjakan lantai lift pada penumpang di dalamnya adalah ...`,
        correct: `$${N}\\,\\text{N}$`,
        distractors: [`$${m * (G - a)}\\,\\text{N}$`, `$${m * G}\\,\\text{N}$`, `$${m * a}\\,\\text{N}$`],
        explanation: `Lift bergerak ke bawah tetapi diperlambat, sehingga percepatannya berarah ke atas. Dari $N - mg = ma$ diperoleh $N = m(g+a) = ${m}(10 + ${a}) = ${N}\\,\\text{N}$.`,
      };
    }
    const m1 = randInt(r, 2, 6);
    const m2 = randInt(r, 2, 6);
    const F = randInt(r, 4, 10) * (m1 + m2);
    const Fc = (F * m2) / (m1 + m2);
    return {
      difficulty: "sulit",
      tags: ["hukum-newton", "gaya-kontak", "sistem-benda"],
      question: `Dua balok bermassa $${m1}\\,\\text{kg}$ dan $${m2}\\,\\text{kg}$ bersentuhan di atas lantai licin. Gaya horizontal $${F}\\,\\text{N}$ didorongkan pada balok $${m1}\\,\\text{kg}$. Besar gaya kontak antara kedua balok adalah ...`,
      correct: `$${fmtInt(Fc)}\\,\\text{N}$`,
      distractors: [`$${fmtInt((F * m1) / (m1 + m2))}\\text{ N}$`, `$${F}\\,\\text{N}$`, `$${fmtInt(F / 2)}\\text{ N}$`],
      explanation: `Percepatan sistem $a = \\frac{F}{m_1+m_2} = \\frac{${F}}{${m1 + m2}} = ${fmt(F / (m1 + m2))}\\,\\text{m/s}^2$. Gaya kontak adalah gaya yang mempercepat balok kedua: $F_c = m_2 a = ${m2} \\times ${fmt(F / (m1 + m2))} = ${fmtInt(Fc)}\\,\\text{N}$.`,
    };
  },

  "gaya-gesek": (r, i) => {
    const benda = ctx(["peti", "balok kayu", "kotak kardus", "drum", "lemari", "kereta barang", "papan", "mesin", "peti kemas", "gerobak"], i);
    if (i === 1) {
      const m = randInt(r, 2, 10);
      const mu = 0.2 * randInt(r, 1, 4);
      const f = mu * m * G;
      return {
        difficulty: "mudah",
        tags: ["gaya-gesek", "gesek-kinetis", "gaya-normal"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ bergerak di lantai mendatar dengan koefisien gesek kinetis $${fmt(mu, 1)}$. Jika $g = 10\\,\\text{m/s}^2$, besar gaya gesek kinetis yang bekerja adalah ...`,
        correct: `$${fmt(f)}\\text{ N}$`,
        distractors: [`$${fmt(mu * m)}\\text{ N}$`, `$${fmt(f * 2)}\\text{ N}$`, `$${fmt(m * G)}\\text{ N}$`],
        explanation: `Gaya normal pada lantai datar $N = mg = ${m}(10) = ${m * G}\\,\\text{N}$. Maka $f_k = \\mu_k N = ${fmt(mu, 1)} \\times ${m * G} = ${fmt(f)}\\,\\text{N}$.`,
      };
    }
    if (i === 2) {
      const m = randInt(r, 2, 8);
      const mu = 0.1 * randInt(r, 1, 3);
      const f = mu * m * G;
      const F = f + m * randInt(r, 1, 3);
      const a = (F - f) / m;
      return {
        difficulty: "mudah",
        tags: ["gaya-gesek", "hukum-newton", "percepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ ditarik dengan gaya $${fmt(F)}\\text{ N}$ di lantai mendatar. Jika koefisien gesek kinetis $${fmt(mu, 1)}$ dan $g = 10\\,\\text{m/s}^2$, percepatan benda adalah ...`,
        correct: `$${fmt(a)}\\text{ m/s}^2$`,
        distractors: [`$${fmt(F / m)}\\text{ m/s}^2$`, `$${fmt((F + f) / m)}\\text{ m/s}^2$`, `$${fmt(f / m)}\\text{ m/s}^2$`],
        explanation: `Gaya gesek $f_k = \\mu_k mg = ${fmt(mu, 1)} \\times ${m} \\times 10 = ${fmt(f)}\\,\\text{N}$. Resultan gaya $= ${fmt(F)} - ${fmt(f)} = ${fmt(F - f)}\\,\\text{N}$, sehingga $a = \\frac{${fmt(F - f)}}{${m}} = ${fmt(a)}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 3) {
      const m = randInt(r, 5, 20);
      const muS = 0.4;
      const fmax = muS * m * G;
      const F = fmax - 10;
      return {
        difficulty: "mudah",
        tags: ["gaya-gesek", "gesek-statis", "kesetimbangan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ diam di lantai dengan koefisien gesek statis maksimum $0{,}4$. Sebuah gaya horizontal $${fmt(F)}\\text{ N}$ dikerjakan pada benda tetapi benda tetap diam. Besar gaya gesek statis yang bekerja adalah ...`,
        correct: `$${fmt(F)}\\text{ N}$`,
        distractors: [`$${fmt(fmax)}\\text{ N}$`, `$${fmt(F / 2)}\\text{ N}$`, `$0\\,\\text{N}$`],
        explanation: `Selama benda tetap diam, gaya gesek statis menyesuaikan gaya dorong agar resultan nol: $f_s = F = ${fmt(F)}\\,\\text{N}$. Nilai $\\mu_s N = ${fmt(fmax)}\\,\\text{N}$ hanyalah batas maksimum, bukan gaya gesek yang sebenarnya.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 4, 12);
      const N = m * G;
      const f = randInt(r, 5, 30);
      const mu = f / N;
      return {
        difficulty: "sedang",
        tags: ["gaya-gesek", "koefisien-gesek", "gaya-normal"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ ditarik mendatar dan mengalami gaya gesek kinetis $${f}\\,\\text{N}$. Jika $g = 10\\,\\text{m/s}^2$, koefisien gesek kinetis antara benda dan lantai adalah ...`,
        correct: `$${fmt(mu, 3)}$`,
        distractors: [`$${fmt(mu * 2, 3)}$`, `$${fmt(half(mu), 3)}$`, `$${fmt(f / m, 3)}$`],
        explanation: `Dengan $N = mg = ${N}\\,\\text{N}$, maka $\\mu_k = \\frac{f_k}{N} = \\frac{${f}}{${N}} = ${fmt(mu, 3)}$. Koefisien gesek tidak bersatuan.`,
      };
    }
    if (i === 5) {
      const m = randInt(r, 3, 10);
      const F = randInt(r, 20, 60);
      const N = m * G - 0.6 * F;
      const f = 0.3 * N;
      return {
        difficulty: "sedang",
        tags: ["gaya-gesek", "komponen-gaya", "gaya-normal"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ ditarik dengan gaya $${F}\\,\\text{N}$ yang membentuk sudut $37^{\\circ}$ di atas horizontal ($\\sin 37^{\\circ} = 0{,}6$). Jika $\\mu_k = 0{,}3$ dan $g = 10\\,\\text{m/s}^2$, besar gaya gesek kinetis adalah ...`,
        correct: `$${fmt(f)}\\text{ N}$`,
        distractors: [`$${fmt(0.3 * m * G)}\\text{ N}$`, `$${fmt(0.3 * (m * G + 0.6 * F))}\\text{ N}$`, `$${fmt(0.3 * F)}\\text{ N}$`],
        explanation: `Komponen vertikal gaya tarik mengurangi tekanan pada lantai: $N = mg - F\\sin\\theta = ${m * G} - ${fmt(0.6 * F)} = ${fmt(N)}\\,\\text{N}$. Maka $f_k = \\mu_k N = 0{,}3 \\times ${fmt(N)} = ${fmt(f)}\\,\\text{N}$.`,
      };
    }
    if (i === 6) {
      const mu = 0.2 * randInt(r, 1, 3);
      const v = randInt(r, 5, 20);
      const t = v / (mu * G);
      return {
        difficulty: "sedang",
        tags: ["gaya-gesek", "perlambatan", "waktu-berhenti"],
        question: `Sebuah ${benda} meluncur di lantai mendatar dengan kecepatan $${v}\\,\\text{m/s}$ lalu hanya diperlambat oleh gaya gesek kinetis dengan $\\mu_k = ${fmt(mu, 1)}$. Jika $g = 10\\,\\text{m/s}^2$, waktu sampai benda berhenti adalah ...`,
        correct: `$${fmt(t)}\\text{ s}$`,
        distractors: [`$${fmt(v / mu)}\\text{ s}$`, `$${fmt(t * 2)}\\text{ s}$`, `$${fmt(half(t))}\\text{ s}$`],
        explanation: `Perlambatan akibat gesek $a = \\mu_k g = ${fmt(mu, 1)} \\times 10 = ${fmt(mu * G)}\\text{ m/s}^2$. Dengan $v_t = v_0 - at = 0$, diperoleh $t = \\frac{${v}}{${fmt(mu * G)}} = ${fmt(t)}\\,\\text{s}$.`,
      };
    }
    if (i === 7) {
      const mu = 0.2 * randInt(r, 1, 3);
      const v = randInt(r, 4, 12) * 2;
      const s = (v * v) / (2 * mu * G);
      return {
        difficulty: "sedang",
        tags: ["gaya-gesek", "jarak-berhenti", "energi"],
        question: `Sebuah ${benda} bergerak dengan kecepatan $${v}\\,\\text{m/s}$ di lantai mendatar dan hanya diperlambat oleh gesek kinetis $\\mu_k = ${fmt(mu, 1)}$. Jika $g = 10\\,\\text{m/s}^2$, jarak yang ditempuh sebelum berhenti adalah ...`,
        correct: `$${fmt(s)}\\text{ m}$`,
        distractors: [`$${fmt(s * 2)}\\text{ m}$`, `$${fmt(half(s))}\\text{ m}$`, `$${fmt(s * 4)}\\text{ m}$`],
        explanation: `Dengan $a = \\mu_k g = ${fmt(mu * G)}\\text{ m/s}^2$ dan $v_t = 0$, berlaku $v_0^2 = 2as$ sehingga $s = \\frac{v_0^2}{2\\mu_k g} = \\frac{${v * v}}{${fmt(2 * mu * G)}} = ${fmt(s)}\\,\\text{m}$.`,
      };
    }
    if (i === 8) {
      const m = randInt(r, 5, 15);
      const muS = 0.4;
      const Fmin = muS * m * G;
      return {
        difficulty: "sulit",
        tags: ["gaya-gesek", "gesek-statis", "gaya-minimum"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ berada di lantai mendatar dengan koefisien gesek statis $0{,}4$. Gaya horizontal minimum yang diperlukan agar benda mulai bergerak adalah ...`,
        correct: `$${fmt(Fmin)}\\text{ N}$`,
        distractors: [`$${fmt(m * G)}\\text{ N}$`, `$${fmt(Fmin / 2)}\\text{ N}$`, `$${fmt(Fmin * 2)}\\text{ N}$`],
        explanation: `Benda mulai bergerak ketika gaya dorong melampaui gesek statis maksimum: $F_{\\min} = \\mu_s N = \\mu_s mg = 0{,}4 \\times ${m} \\times 10 = ${fmt(Fmin)}\\,\\text{N}$.`,
      };
    }
    if (i === 9) {
      const m = randInt(r, 4, 12);
      const muS = 0.5;
      const fmax = muS * m * G;
      return {
        difficulty: "sulit",
        tags: ["gaya-gesek", "gesek-statis", "gaya-normal"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ diam di lantai mendatar dengan $\\mu_s = 0{,}5$ dan $g = 10\\,\\text{m/s}^2$. Berapa besar gaya gesek statis maksimum yang dapat bekerja pada benda tersebut?`,
        correct: `$${fmt(fmax)}\\text{ N}$`,
        distractors: [`$${fmt(fmax / 2)}\\text{ N}$`, `$${fmt(m * G)}\\text{ N}$`, `$${fmt(m * muS)}\\text{ N}$`],
        explanation: `Gaya gesek statis maksimum $f_{s,\\max} = \\mu_s N = \\mu_s mg = 0{,}5 \\times ${m} \\times 10 = ${fmt(fmax)}\\,\\text{N}$. Nilai ini adalah batas sebelum benda mulai bergerak.`,
      };
    }
    const a = randInt(r, 2, 5);
    const mu = a / G;
    const m = randInt(r, 4, 12);
    const f = mu * m * G;
    return {
      difficulty: "sulit",
      tags: ["gaya-gesek", "perlambatan", "koefisien-gesek"],
      question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ meluncur di lantai mendatar dan berhenti setelah mengalami perlambatan tetap $${a}\\,\\text{m/s}^2$ akibat gesek kinetis. Jika $g = 10\\,\\text{m/s}^2$, besar gaya gesek yang bekerja adalah ...`,
      correct: `$${fmt(f)}\\text{ N}$`,
      distractors: [`$${fmt(m * a * G)}\\text{ N}$`, `$${fmt(m * G)}\\text{ N}$`, `$${fmt(f / 2)}\\text{ N}$`],
      explanation: `Gaya gesek adalah satu-satunya gaya horizontal, sehingga $f_k = ma = ${m} \\times ${a} = ${fmt(f)}\\,\\text{N}$. Dari sini juga diperoleh $\\mu_k = \\frac{a}{g} = ${fmt(mu, 2)}$.`,
    };
  },
  "bidang-miring": (r, i) => {
    const benda = ctx(["balok", "peti", "kotak", "drum", "kereta kecil", "papan", "batu", "mesin", "gerobak", "kontainer"], i);
    if (i === 1) {
      const m = randInt(r, 2, 10);
      const F = 6 * m;
      return {
        difficulty: "mudah",
        tags: ["bidang-miring", "komponen-berat", "trigonometri"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ diam di bidang miring licin dengan sudut kemiringan $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$). Jika $g = 10\\,\\text{m/s}^2$, komponen berat yang sejajar bidang miring adalah ...`,
        correct: `$${F}\\,\\text{N}$`,
        distractors: [`$${8 * m}\\,\\text{N}$`, `$${m * G}\\,\\text{N}$`, `$${fmt(half(F))}\\text{ N}$`],
        explanation: `Komponen berat sejajar bidang $= mg\\sin\\theta = ${m}(10)(0{,}6) = ${F}\\,\\text{N}$. Nilai $${8 * m}\\,\\text{N}$ adalah komponen tegak lurus bidang, $mg\\cos\\theta$.`,
      };
    }
    if (i === 2) {
      const m = randInt(r, 2, 10);
      const N = 8 * m;
      return {
        difficulty: "mudah",
        tags: ["bidang-miring", "gaya-normal", "trigonometri"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ terletak di bidang miring dengan sudut $37^{\\circ}$ ($\\cos 37^{\\circ} = 0{,}8$). Jika $g = 10\\,\\text{m/s}^2$, gaya normal yang dikerjakan bidang pada benda adalah ...`,
        correct: `$${N}\\,\\text{N}$`,
        distractors: [`$${6 * m}\\,\\text{N}$`, `$${m * G}\\,\\text{N}$`, `$${fmt(half(N))}\\text{ N}$`],
        explanation: `Pada bidang miring, $N = mg\\cos\\theta = ${m}(10)(0{,}8) = ${N}\\,\\text{N}$. Gaya normal lebih kecil daripada berat karena bidang tidak mendatar.`,
      };
    }
    if (i === 3) {
      const a = G * 0.6;
      return {
        difficulty: "mudah",
        tags: ["bidang-miring", "percepatan", "licin"],
        question: `Sebuah ${benda} meluncur pada bidang miring licin dengan sudut kemiringan $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$). Jika $g = 10\\,\\text{m/s}^2$, percepatan benda adalah ...`,
        correct: `$${fmt(a)}\\text{ m/s}^2$`,
        distractors: [`$${fmt(G)}\\text{ m/s}^2$`, `$${fmt(G * 0.8)}\\text{ m/s}^2$`, `$0\\,\\text{m/s}^2$`],
        explanation: `Tanpa gesekan, satu-satunya gaya searah gerak adalah $mg\\sin\\theta$, sehingga $a = g\\sin\\theta = 10(0{,}6) = ${fmt(a)}\\,\\text{m/s}^2$. Percepatan ini tidak bergantung pada massa benda.`,
      };
    }
    if (i === 4) {
      const mu = 0.25;
      const a = G * (0.6 - mu * 0.8);
      return {
        difficulty: "sedang",
        tags: ["bidang-miring", "gaya-gesek", "percepatan"],
        question: `Sebuah ${benda} meluncur ke bawah pada bidang miring dengan sudut $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$, $\\cos 37^{\\circ} = 0{,}8$) dan koefisien gesek kinetis $0{,}25$. Jika $g = 10\\,\\text{m/s}^2$, percepatan benda adalah ...`,
        correct: `$${fmt(a)}\\text{ m/s}^2$`,
        distractors: [`$${fmt(G * 0.6)}\\text{ m/s}^2$`, `$${fmt(G * (0.6 + 0.3))}\\text{ m/s}^2$`, `$${fmt(G * (0.6 - 0.25))}\\text{ m/s}^2$`],
        explanation: `Gaya searah gerak $= mg\\sin\\theta - \\mu_k mg\\cos\\theta$, sehingga $a = g(\\sin\\theta - \\mu_k\\cos\\theta) = 10(0{,}6 - 0{,}25 \\times 0{,}8) = 10(0{,}4) = ${fmt(a)}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 5) {
      const m = randInt(r, 2, 10);
      const F = 6 * m;
      return {
        difficulty: "sedang",
        tags: ["bidang-miring", "kesetimbangan", "gaya-penahan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ ditahan agar tidak meluncur turun pada bidang miring licin bersudut $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$). Jika $g = 10\\,\\text{m/s}^2$, gaya penahan minimum yang sejajar bidang adalah ...`,
        correct: `$${F}\\,\\text{N}$`,
        distractors: [`$${m * G}\\,\\text{N}$`, `$${8 * m}\\,\\text{N}$`, `$${fmt(half(F))}\\text{ N}$`],
        explanation: `Agar setimbang, gaya penahan harus mengimbangi komponen berat sejajar bidang: $F = mg\\sin\\theta = ${m}(10)(0{,}6) = ${F}\\,\\text{N}$.`,
      };
    }
    if (i === 6) {
      const k = randInt(r, 1, 4);
      const s = 3 * k * k;
      const v = 6 * k;
      return {
        difficulty: "sedang",
        tags: ["bidang-miring", "kecepatan", "glbb"],
        question: `Sebuah ${benda} meluncur dari keadaan diam di bidang miring licin bersudut $37^{\\circ}$ sepanjang $${s}\\,\\text{m}$ ($\\sin 37^{\\circ} = 0{,}6$, $g = 10\\,\\text{m/s}^2$). Kecepatan benda di dasar bidang adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${fmt(half(v))}\\text{ m/s}$`, `$${v * 2}\\,\\text{m/s}$`, `$${fmt(Math.sqrt(G * s))}\\text{ m/s}$`],
        explanation: `Percepatan $a = g\\sin\\theta = 6\\,\\text{m/s}^2$. Dengan $v^2 = 2as = 2(6)(${s}) = ${12 * s}$, diperoleh $v = ${v}\\,\\text{m/s}$.`,
      };
    }
    if (i === 7) {
      return {
        difficulty: "sedang",
        tags: ["bidang-miring", "gesek-statis", "sudut-kritis"],
        question: `Sebuah ${benda} tepat akan meluncur pada bidang miring bersudut $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$, $\\cos 37^{\\circ} = 0{,}8$). Koefisien gesek statis antara benda dan bidang adalah ...`,
        correct: `$0{,}75$`,
        distractors: [`$0{,}6$`, `$0{,}8$`, `$1{,}33$`],
        explanation: `Pada batas tepat akan meluncur, $mg\\sin\\theta = \\mu_s mg\\cos\\theta$, sehingga $\\mu_s = \\tan\\theta = \\frac{0{,}6}{0{,}8} = 0{,}75$.`,
      };
    }
    if (i === 8) {
      const k = randInt(r, 1, 4);
      const h = 5 * k * k;
      const v = 10 * k;
      return {
        difficulty: "sulit",
        tags: ["bidang-miring", "kekekalan-energi", "kecepatan"],
        question: `Sebuah ${benda} meluncur tanpa gesekan dari puncak bidang miring yang tingginya $${h}\\,\\text{m}$ dan mencapai dasar bidang. Jika $g = 10\\,\\text{m/s}^2$, kecepatan benda di dasar adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${fmt(Math.sqrt(G * h))}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`],
        explanation: `Energi potensial berubah menjadi energi kinetik: $mgh = \\frac{1}{2}mv^2$, sehingga $v = \\sqrt{2gh} = \\sqrt{2(10)(${h})} = ${v}\\,\\text{m/s}$. Massa benda tidak memengaruhi hasil.`,
      };
    }
    if (i === 9) {
      const t = randInt(r, 2, 5);
      const s = 3 * t * t;
      return {
        difficulty: "sulit",
        tags: ["bidang-miring", "waktu", "glbb"],
        question: `Sebuah ${benda} meluncur dari keadaan diam pada bidang miring licin bersudut $37^{\\circ}$ ($\\sin 37^{\\circ} = 0{,}6$, $g = 10\\,\\text{m/s}^2$) sepanjang $${s}\\,\\text{m}$. Waktu yang diperlukan untuk mencapai dasar adalah ...`,
        correct: `$${t}\\,\\text{s}$`,
        distractors: [`$${t * 2}\\,\\text{s}$`, `$${fmt(half(t))}\\text{ s}$`, `$${fmt(Math.sqrt(s))}\\text{ s}$`],
        explanation: `Percepatan $a = g\\sin\\theta = 6\\,\\text{m/s}^2$. Dari $s = \\frac{1}{2}at^2$ diperoleh $t = \\sqrt{\\frac{2s}{a}} = \\sqrt{\\frac{${2 * s}}{6}} = ${t}\\,\\text{s}$.`,
      };
    }
    const m = randInt(r, 2, 10);
    const N = 6 * m;
    return {
      difficulty: "sulit",
      tags: ["bidang-miring", "gaya-normal", "analisis-gaya"],
      question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ diletakkan di bidang miring bersudut $53^{\\circ}$ ($\\cos 53^{\\circ} = 0{,}6$). Jika $g = 10\\,\\text{m/s}^2$ dan benda diam, besar gaya normal pada benda adalah ...`,
      correct: `$${N}\\,\\text{N}$`,
      distractors: [`$${8 * m}\\,\\text{N}$`, `$${m * G}\\,\\text{N}$`, `$${fmt(half(N))}\\text{ N}$`],
      explanation: `Gaya normal tegak lurus bidang: $N = mg\\cos\\theta = ${m}(10)(0{,}6) = ${N}\\,\\text{N}$. Sudut yang lebih besar membuat $\\cos\\theta$ lebih kecil, sehingga gaya normal makin kecil.`,
    };
  },

  katrol: (r, i) => {
    if (i === 1) {
      const m2 = randInt(r, 2, 5);
      const m1 = m2 + randInt(r, 1, 3);
      const a = ((m1 - m2) * G) / (m1 + m2);
      return {
        difficulty: "mudah",
        tags: ["katrol", "atwood", "hukum-newton"],
        question: `Dua beban bermassa $${m1}\\,\\text{kg}$ dan $${m2}\\,\\text{kg}$ dihubungkan tali melalui katrol licin. Jika $g = 10\\,\\text{m/s}^2$, percepatan sistem adalah ...`,
        correct: `$${fmt(a)}\\text{ m/s}^2$`,
        distractors: [`$${fmt(G)}\\text{ m/s}^2$`, `$${fmt(a / 2)}\\text{ m/s}^2$`, `$${fmt(a * 2)}\\text{ m/s}^2$`],
        explanation: `Untuk katrol Atwood: $a = \\frac{(m_1-m_2)g}{m_1+m_2} = \\frac{(${m1}-${m2})(10)}{${m1 + m2}} = ${fmt(a)}\\,\\text{m/s}^2$. Beban yang lebih berat bergerak turun.`,
      };
    }
    if (i === 2) {
      const m2 = randInt(r, 2, 4);
      const m1 = m2 + randInt(r, 2, 4);
      const T = (2 * m1 * m2 * G) / (m1 + m2);
      return {
        difficulty: "sedang",
        tags: ["katrol", "tegangan-tali", "atwood"],
        question: `Dua beban $${m1}\\,\\text{kg}$ dan $${m2}\\,\\text{kg}$ digantung pada katrol licin. Jika $g = 10\\,\\text{m/s}^2$, tegangan tali sistem tersebut adalah ...`,
        correct: `$${fmt(T)}\\text{ N}$`,
        distractors: [`$${fmt(m1 * G)}\\text{ N}$`, `$${fmt(m2 * G)}\\text{ N}$`, `$${fmt(T / 2)}\\text{ N}$`],
        explanation: `Tegangan tali pada katrol Atwood: $T = \\frac{2m_1m_2g}{m_1+m_2} = \\frac{2(${m1})(${m2})(10)}{${m1 + m2}} = ${fmt(T)}\\,\\text{N}$. Nilainya di antara kedua berat beban.`,
      };
    }
    if (i === 3) {
      const m = randInt(r, 2, 12);
      const F = m * G;
      return {
        difficulty: "mudah",
        tags: ["katrol", "katrol-tetap", "gaya"],
        question: `Sebuah beban bermassa $${m}\\,\\text{kg}$ digantung pada katrol tetap yang licin. Jika $g = 10\\,\\text{m/s}^2$ dan beban dinaikkan dengan kecepatan tetap, gaya tarik minimum pada tali adalah ...`,
        correct: `$${F}\\,\\text{N}$`,
        distractors: [`$${fmt(half(F))}\\text{ N}$`, `$${F * 2}\\,\\text{N}$`, `$${fmt(F / 3)}\\text{ N}$`],
        explanation: `Pada katrol tetap, tali hanya mengubah arah gaya tanpa mengurangi besar gaya. Karena kecepatan tetap, $T = mg = ${m}(10) = ${F}\\,\\text{N}$.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 2, 12);
      const F = half(m * G);
      return {
        difficulty: "mudah",
        tags: ["katrol", "katrol-bergerak", "keuntungan-mekanis"],
        question: `Sebuah beban bermassa $${m}\\,\\text{kg}$ digantung pada katrol bergerak yang licin. Jika $g = 10\\,\\text{m/s}^2$, gaya minimum untuk mengangkat beban dengan kecepatan tetap adalah ...`,
        correct: `$${fmt(F)}\\text{ N}$`,
        distractors: [`$${fmt(m * G * 2)}\\text{ N}$`, `$${fmt(F / 2)}\\text{ N}$`, `$${fmt(F * 3)}\\text{ N}$`],
        explanation: `Katrol bergerak ditopang dua bagian tali, sehingga $2T = mg$ dan $T = \\frac{mg}{2} = \\frac{${m * G}}{2} = ${fmt(F)}\\,\\text{N}$. Keuntungan mekanisnya 2.`,
      };
    }
    if (i === 5) {
      const m1 = randInt(r, 4, 8);
      const m2 = randInt(r, 1, 3);
      const a = (m2 * G) / (m1 + m2);
      return {
        difficulty: "sedang",
        tags: ["katrol", "bidang-datar", "percepatan"],
        question: `Balok bermassa $${m1}\\,\\text{kg}$ di atas meja licin dihubungkan dengan beban $${m2}\\,\\text{kg}$ melalui katrol di tepi meja. Jika $g = 10\\,\\text{m/s}^2$, percepatan sistem adalah ...`,
        correct: `$${fmt(a)}\\text{ m/s}^2$`,
        distractors: [`$${fmt(a / 2)}\\text{ m/s}^2$`, `$${fmt(a * 2)}\\text{ m/s}^2$`, `$${fmt(G)}\\text{ m/s}^2$`],
        explanation: `Gaya penggerak hanya berat beban gantung, sedangkan massa total yang dipercepat adalah $m_1 + m_2$. Maka $a = \\frac{m_2g}{m_1+m_2} = \\frac{${m2}(10)}{${m1 + m2}} = ${fmt(a)}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 6) {
      const m1 = randInt(r, 4, 8);
      const m2 = randInt(r, 1, 3);
      const a = (m2 * G) / (m1 + m2);
      const T = m1 * a;
      return {
        difficulty: "sedang",
        tags: ["katrol", "tegangan-tali", "hukum-newton"],
        question: `Balok $${m1}\\,\\text{kg}$ di meja licin dihubungkan tali ke beban $${m2}\\,\\text{kg}$ yang menggantung melalui katrol. Jika $g = 10\\,\\text{m/s}^2$, tegangan tali sistem adalah ...`,
        correct: `$${fmt(T)}\\text{ N}$`,
        distractors: [`$${m2 * G}\\,\\text{N}$`, `$${fmt(m2 * G - T)}\\text{ N}$`, `$${fmt(T * 2)}\\text{ N}$`],
        explanation: `Percepatan sistem $a = \\frac{m_2g}{m_1+m_2} = ${fmt(a)}\\,\\text{m/s}^2$. Untuk balok di meja, satu-satunya gaya horizontal adalah tegangan tali, sehingga $T = m_1a = ${m1} \\times ${fmt(a)} = ${fmt(T)}\\,\\text{N}$.`,
      };
    }
    if (i === 7) {
      const m = randInt(r, 3, 9);
      const F = (m * G) / 3;
      return {
        difficulty: "sedang",
        tags: ["katrol", "keuntungan-mekanis", "gaya"],
        question: `Sebuah sistem katrol memiliki keuntungan mekanis 3 dan digunakan untuk mengangkat beban $${m}\\,\\text{kg}$ dengan kecepatan tetap. Jika $g = 10\\,\\text{m/s}^2$, gaya tarik yang diperlukan adalah ...`,
        correct: `$${fmt(F)}\\text{ N}$`,
        distractors: [`$${m * G}\\,\\text{N}$`, `$${fmt(F / 2)}\\text{ N}$`, `$${fmt(F * 2)}\\text{ N}$`],
        explanation: `Keuntungan mekanis $KM = \\frac{w}{F}$, sehingga $F = \\frac{mg}{KM} = \\frac{${m * G}}{3} = ${fmt(F)}\\,\\text{N}$. Gaya lebih kecil, tetapi tali harus ditarik lebih panjang.`,
      };
    }
    if (i === 8) {
      const m2 = randInt(r, 2, 4);
      const m1 = m2 + 2;
      const a = ((m1 - m2) * G) / (m1 + m2);
      const T = (2 * m1 * m2 * G) / (m1 + m2);
      return {
        difficulty: "sulit",
        tags: ["katrol", "atwood", "tegangan-tali"],
        question: `Pada sistem katrol Atwood dengan beban $${m1}\\,\\text{kg}$ dan $${m2}\\,\\text{kg}$, sistem bergerak dengan percepatan $${fmt(a)}\\text{ m/s}^2$. Jika $g = 10\\,\\text{m/s}^2$, besar tegangan talinya adalah ...`,
        correct: `$${fmt(T)}\\text{ N}$`,
        distractors: [`$${m1 * G}\\,\\text{N}$`, `$${m2 * G}\\,\\text{N}$`, `$${fmt(T * 2)}\\text{ N}$`],
        explanation: `Tinjau beban yang turun: $m_1g - T = m_1a$, sehingga $T = m_1(g-a) = ${m1}(10 - ${fmt(a)}) = ${fmt(T)}\\,\\text{N}$. Hasil ini sama dengan rumus $\\frac{2m_1m_2g}{m_1+m_2}$.`,
      };
    }
    if (i === 9) {
      const m1 = randInt(r, 2, 6);
      const m2 = randInt(r, 2, 6);
      const F = randInt(r, 3, 8) * (m1 + m2);
      const a = F / (m1 + m2);
      return {
        difficulty: "sulit",
        tags: ["katrol", "sistem-benda", "percepatan"],
        question: `Dua balok $${m1}\\,\\text{kg}$ dan $${m2}\\,\\text{kg}$ dihubungkan tali di atas meja licin. Gaya $${F}\\,\\text{N}$ menarik balok $${m2}\\,\\text{kg}$ menjauhi balok pertama. Percepatan sistem adalah ...`,
        correct: `$${a}\\,\\text{m/s}^2$`,
        distractors: [`$${fmt(a / 2)}\\text{ m/s}^2$`, `$${fmt(a * 2)}\\text{ m/s}^2$`, `$${fmt(a * 3)}\\text{ m/s}^2$`],
        explanation: `Kedua balok bergerak bersama, sehingga massa total $= ${m1 + m2}\\,\\text{kg}$ dan $a = \\frac{F}{m_1+m_2} = \\frac{${F}}{${m1 + m2}} = ${a}\\,\\text{m/s}^2$.`,
      };
    }
    const m1 = randInt(r, 2, 6);
    const m2 = randInt(r, 2, 6);
    const F = randInt(r, 3, 8) * (m1 + m2);
    const T = (F * m1) / (m1 + m2);
    return {
      difficulty: "sulit",
      tags: ["katrol", "tegangan-tali", "sistem-benda"],
      question: `Dua balok $${m1}\\,\\text{kg}$ dan $${m2}\\,\\text{kg}$ dihubungkan tali di atas meja licin. Gaya $${F}\\,\\text{N}$ dikerjakan pada balok $${m2}\\,\\text{kg}$ dan tali menarik balok $${m1}\\,\\text{kg}$. Besar tegangan tali adalah ...`,
      correct: `$${fmtInt(T)}\\text{ N}$`,
      distractors: [`$${fmtInt((F * m2) / (m1 + m2))}\\text{ N}$`, `$${F}\\,\\text{N}$`, `$${fmtInt(F / 2)}\\text{ N}$`],
      explanation: `Percepatan sistem $a = \\frac{F}{m_1+m_2} = ${fmt(F / (m1 + m2))}\\,\\text{m/s}^2$. Tali hanya menarik balok $${m1}\\,\\text{kg}$, sehingga $T = m_1a = ${m1} \\times ${fmt(F / (m1 + m2))} = ${fmtInt(T)}\\,\\text{N}$.`,
    };
  },
  "usaha-energi": (r, i) => {
    const benda = ctx(["peti", "balok", "kereta", "kotak", "drum", "lemari", "gerobak", "mesin", "papan", "kontainer"], i);
    if (i === 1) {
      const F = randInt(r, 10, 60);
      const s = randInt(r, 2, 10);
      const W = F * s;
      return {
        difficulty: "mudah",
        tags: ["usaha", "gaya", "perpindahan"],
        question: `Sebuah ${benda} didorong dengan gaya horizontal $${F}\\,\\text{N}$ sehingga berpindah sejauh $${s}\\,\\text{m}$ searah gaya. Usaha yang dilakukan gaya tersebut adalah ...`,
        correct: `$${W}\\,\\text{J}$`,
        distractors: [`$${F + s}\\,\\text{J}$`, `$${fmt(half(W))}\\text{ J}$`, `$${fmt(F / s)}\\text{ J}$`],
        explanation: `Usaha $W = F s \\cos\\theta$ dengan $\\theta = 0$ karena gaya searah perpindahan. Maka $W = ${F} \\times ${s} = ${W}\\,\\text{J}$.`,
      };
    }
    if (i === 2) {
      const m = randInt(r, 2, 10);
      const v = 2 * randInt(r, 1, 6);
      const Ek = half(m * v * v);
      return {
        difficulty: "mudah",
        tags: ["energi-kinetik", "massa", "kecepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ bergerak dengan kecepatan $${v}\\,\\text{m/s}$. Energi kinetik benda tersebut adalah ...`,
        correct: `$${Ek}\\,\\text{J}$`,
        distractors: [`$${m * v}\\,\\text{J}$`, `$${m * v * v}\\,\\text{J}$`, `$${fmt(half(m * v))}\\text{ J}$`],
        explanation: `Energi kinetik $E_k = \\frac{1}{2}mv^2 = \\frac{1}{2}(${m})(${v})^2 = ${Ek}\\,\\text{J}$. Faktor $\\frac{1}{2}$ wajib disertakan.`,
      };
    }
    if (i === 3) {
      const m = randInt(r, 2, 10);
      const h = randInt(r, 2, 12);
      const Ep = m * G * h;
      return {
        difficulty: "mudah",
        tags: ["energi-potensial", "ketinggian", "gravitasi"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ diangkat ke ketinggian $${h}\\,\\text{m}$ dari lantai. Jika $g = 10\\,\\text{m/s}^2$, energi potensial benda terhadap lantai adalah ...`,
        correct: `$${Ep}\\,\\text{J}$`,
        distractors: [`$${m * h}\\,\\text{J}$`, `$${Ep * 2}\\,\\text{J}$`, `$${fmt(half(Ep))}\\text{ J}$`],
        explanation: `Energi potensial gravitasi $E_p = mgh = ${m}(10)(${h}) = ${Ep}\\,\\text{J}$.`,
      };
    }
    if (i === 4) {
      const v = randInt(r, 2, 8);
      const m = 2;
      const F = v;
      const s = v;
      return {
        difficulty: "sedang",
        tags: ["teorema-usaha-energi", "energi-kinetik", "kecepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ mula-mula diam di lantai licin, lalu didorong dengan gaya $${F}\\,\\text{N}$ sejauh $${s}\\,\\text{m}$. Kecepatan benda setelah didorong adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${fmt(half(v))}\\text{ m/s}$`, `$${v * 2}\\,\\text{m/s}$`, `$${fmt(F * s)}\\text{ m/s}$`],
        explanation: `Usaha gaya sama dengan perubahan energi kinetik: $Fs = \\frac{1}{2}mv^2$, sehingga $v = \\sqrt{\\frac{2Fs}{m}} = \\sqrt{\\frac{2(${F})(${s})}{${m}}} = ${v}\\,\\text{m/s}$.`,
      };
    }
    if (i === 5) {
      const f = randInt(r, 10, 40);
      const s = randInt(r, 3, 12);
      const W = f * s;
      return {
        difficulty: "sedang",
        tags: ["usaha", "gaya-gesek", "energi"],
        question: `Sebuah ${benda} meluncur di lantai dan mengalami gaya gesek tetap $${f}\\,\\text{N}$ sepanjang $${s}\\,\\text{m}$ hingga berhenti. Besar usaha yang dilakukan gaya gesek adalah ...`,
        correct: `$${W}\\,\\text{J}$`,
        distractors: [`$${fmt(-W)}\\text{ J}$`, `$${fmt(half(W))}\\text{ J}$`, `$${f + s}\\,\\text{J}$`],
        explanation: `Usaha oleh gesek bernilai negatif karena berlawanan arah perpindahan: $W = -f s = -${W}\\,\\text{J}$. Besarnya (magnitudo) adalah $${W}\\,\\text{J}$, sehingga pilihan yang menyebut besar usaha memakai nilai positif.`,
      };
    }
    if (i === 6) {
      const k = randInt(r, 1, 4);
      const h = 5 * k * k;
      const v = 10 * k;
      return {
        difficulty: "sedang",
        tags: ["kekekalan-energi", "energi-mekanik", "kecepatan"],
        question: `Sebuah ${benda} dilepaskan dari ketinggian $${h}\\,\\text{m}$ tanpa kecepatan awal dan jatuh bebas. Jika $g = 10\\,\\text{m/s}^2$ dan gesekan udara diabaikan, kecepatan benda saat berada $${fmt(h / 2)}\\text{ m}$ di atas tanah adalah ...`,
        correct: `$${fmt(v / Math.SQRT2)}\\text{ m/s}$`,
        distractors: [`$${v}\\,\\text{m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(v * 0.75)}\\text{ m/s}$`],
        explanation: `Benda telah jatuh sejauh $${fmt(h / 2)}\\text{ m}$, sehingga $v = \\sqrt{2g\\Delta h} = \\sqrt{2(10)(${fmt(h / 2)})} = ${fmt(v / Math.SQRT2)}\\,\\text{m/s}$. Nilai $${v}\\,\\text{m/s}$ adalah kecepatan saat menyentuh tanah.`,
      };
    }
    if (i === 7) {
      const k = 50 * randInt(r, 2, 6);
      const x = 0.1 * randInt(r, 1, 4);
      const Ep = half(k * x * x);
      return {
        difficulty: "sedang",
        tags: ["energi-potensial-pegas", "konstanta-pegas", "getaran"],
        question: `Sebuah pegas dengan konstanta $${k}\\,\\text{N/m}$ ditekan sejauh $${fmt(x, 1)}\\,\\text{m}$ dari posisi setimbangnya. Energi potensial pegas tersebut adalah ...`,
        correct: `$${fmt(Ep)}\\text{ J}$`,
        distractors: [`$${fmt(k * x)}\\text{ J}$`, `$${fmt(k * x * x)}\\text{ J}$`, `$${fmt(half(Ep))}\\text{ J}$`],
        explanation: `Energi potensial pegas $E_p = \\frac{1}{2}kx^2 = \\frac{1}{2}(${k})(${fmt(x, 1)})^2 = ${fmt(Ep)}\\,\\text{J}$. Simpangan dikuadratkan, bukan dikalikan satu kali.`,
      };
    }
    if (i === 8) {
      const m = randInt(r, 2, 8);
      const v0 = randInt(r, 2, 6);
      const v = v0 + 2 * randInt(r, 1, 3);
      const W = half(m * (v * v - v0 * v0));
      return {
        difficulty: "sulit",
        tags: ["teorema-usaha-energi", "perubahan-energi-kinetik", "usaha"],
        question: `Kecepatan sebuah ${benda} bermassa $${m}\\,\\text{kg}$ bertambah dari $${v0}\\,\\text{m/s}$ menjadi $${v}\\,\\text{m/s}$. Usaha total yang bekerja pada benda adalah ...`,
        correct: `$${fmt(W)}\\text{ J}$`,
        distractors: [`$${fmt(half(m * (v - v0) * (v - v0)))}\\text{ J}$`, `$${fmt(m * (v - v0))}\\text{ J}$`, `$${fmt(half(m * v * v))}\\text{ J}$`],
        explanation: `Usaha total sama dengan perubahan energi kinetik: $W = \\frac{1}{2}m(v^2-v_0^2) = \\frac{1}{2}(${m})(${v}^2-${v0}^2) = ${fmt(W)}\\,\\text{J}$. Selisih kecepatan tidak boleh dikuadratkan langsung.`,
      };
    }
    if (i === 9) {
      const k = randInt(r, 1, 4);
      const v = 10 * k;
      const h = 5 * k * k;
      return {
        difficulty: "sulit",
        tags: ["energi-kinetik", "energi-potensial", "kekekalan-energi"],
        question: `Sebuah ${benda} dilempar vertikal ke atas dengan kecepatan awal $${v}\\,\\text{m/s}$. Jika $g = 10\\,\\text{m/s}^2$, ketinggian maksimum yang dicapai berdasarkan kekekalan energi adalah ...`,
        correct: `$${h}\\,\\text{m}$`,
        distractors: [`$${h * 2}\\,\\text{m}$`, `$${fmt(half(h))}\\text{ m}$`, `$${fmt(v * v)}\\text{ m}$`],
        explanation: `Di titik tertinggi seluruh energi kinetik berubah menjadi energi potensial: $\\frac{1}{2}mv^2 = mgh$, sehingga $h = \\frac{v^2}{2g} = \\frac{${v * v}}{20} = ${h}\\,\\text{m}$.`,
      };
    }
    const F = randInt(r, 20, 80);
    const s = randInt(r, 4, 12);
    const W = 0.8 * F * s;
    return {
      difficulty: "sulit",
      tags: ["usaha", "komponen-gaya", "sudut"],
      question: `Sebuah ${benda} ditarik dengan gaya $${F}\\,\\text{N}$ yang membentuk sudut $37^{\\circ}$ terhadap horizontal ($\\cos 37^{\\circ} = 0{,}8$) dan berpindah sejauh $${s}\\,\\text{m}$. Usaha yang dilakukan gaya tarik tersebut adalah ...`,
      correct: `$${fmt(W)}\\text{ J}$`,
      distractors: [`$${F * s}\\,\\text{J}$`, `$${fmt(0.6 * F * s)}\\text{ J}$`, `$${fmt(half(W))}\\text{ J}$`],
      explanation: `Hanya komponen gaya searah perpindahan yang melakukan usaha: $W = F s \\cos\\theta = ${F}(${s})(0{,}8) = ${fmt(W)}\\,\\text{J}$. Nilai $${F * s}\\,\\text{J}$ keliru karena mengabaikan sudut.`,
    };
  },

  "daya-efisiensi": (r, i) => {
    const alat = ctx(["motor listrik", "pompa air", "mesin diesel", "generator", "kerekan", "konveyor", "mesin jahit", "kompresor", "gerinda", "bor listrik"], i);
    if (i === 1) {
      const W = randInt(r, 10, 60) * 10;
      const t = randInt(r, 2, 10);
      const P = W / t;
      return {
        difficulty: "mudah",
        tags: ["daya", "usaha", "waktu"],
        question: `Sebuah ${alat} melakukan usaha $${fmtInt(W)}\\,\\text{J}$ dalam waktu $${t}\\,\\text{s}$. Daya alat tersebut adalah ...`,
        correct: `$${fmt(P)}\\text{ W}$`,
        distractors: [`$${fmt(W * t)}\\text{ W}$`, `$${fmt(P * 2)}\\text{ W}$`, `$${fmt(P / t)}\\text{ W}$`],
        explanation: `Daya adalah usaha per satuan waktu: $P = \\frac{W}{t} = \\frac{${fmtInt(W)}}{${t}} = ${fmt(P)}\\,\\text{W}$.`,
      };
    }
    if (i === 2) {
      const F = randInt(r, 20, 100);
      const v = randInt(r, 2, 10);
      const P = F * v;
      return {
        difficulty: "mudah",
        tags: ["daya", "gaya", "kelajuan"],
        question: `Sebuah ${alat} memberikan gaya tarik tetap $${F}\\,\\text{N}$ dan menggerakkan beban dengan kelajuan tetap $${v}\\,\\text{m/s}$. Daya yang dihasilkan adalah ...`,
        correct: `$${P}\\,\\text{W}$`,
        distractors: [`$${F + v}\\,\\text{W}$`, `$${fmt(half(P))}\\text{ W}$`, `$${fmt(F / v)}\\text{ W}$`],
        explanation: `Untuk gaya yang searah gerak, $P = F v = ${F} \\times ${v} = ${P}\\,\\text{W}$.`,
      };
    }
    if (i === 3) {
      const P = randInt(r, 1, 5) * 100;
      const t = randInt(r, 2, 8);
      const E = P * t * 3600;
      return {
        difficulty: "mudah",
        tags: ["daya", "energi-listrik", "konversi-satuan"],
        question: `Sebuah lampu berdaya $${P}\\,\\text{W}$ menyala selama $${t}\\,\\text{jam}$. Energi listrik yang digunakan setara dengan ...`,
        correct: `$${fmtInt(E)}\\,\\text{J}$`,
        distractors: [`$${fmtInt(P * t)}\\,\\text{J}$`, `$${fmtInt(P * t * 60)}\\text{ J}$`, `$${fmtInt(E * 2)}\\text{ J}$`],
        explanation: `Energi $= Pt$ dengan waktu dalam sekon: $E = ${P} \\times ${t} \\times 3600 = ${fmtInt(E)}\\,\\text{J}$. Mengalikan dengan 60 hanya mengubah jam ke menit, bukan ke sekon.`,
      };
    }
    if (i === 4) {
      const Pin = randInt(r, 4, 12) * 100;
      const eff = randInt(r, 5, 9) * 10;
      const Pout = (Pin * eff) / 100;
      return {
        difficulty: "sedang",
        tags: ["efisiensi", "daya-keluaran", "energi"],
        question: `Sebuah ${alat} menerima daya masukan $${Pin}\\,\\text{W}$ dan bekerja dengan efisiensi $${eff}\\%$. Daya keluaran alat tersebut adalah ...`,
        correct: `$${fmt(Pout)}\\text{ W}$`,
        distractors: [`$${fmt(Pin - Pout)}\\text{ W}$`, `$${Pin}\\,\\text{W}$`, `$${fmt(Pin * eff)}\\text{ W}$`],
        explanation: `Efisiensi $\\eta = \\frac{P_{\\text{keluar}}}{P_{\\text{masuk}}} \\times 100\\%$, sehingga $P_{\\text{keluar}} = \\eta P_{\\text{masuk}} = ${fmt(eff / 100, 2)} \\times ${Pin} = ${fmt(Pout)}\\,\\text{W}$.`,
      };
    }
    if (i === 5) {
      const P = randInt(r, 2, 12) * 50;
      const t = randInt(r, 2, 10);
      const kWh = (P * t) / 1000;
      return {
        difficulty: "sedang",
        tags: ["energi-listrik", "kwh", "daya"],
        question: `Sebuah ${alat} berdaya $${P}\\,\\text{W}$ digunakan selama $${t}\\,\\text{jam}$. Energi yang terpakai dinyatakan dalam kWh adalah ...`,
        correct: `$${fmt(kWh)}\\text{ kWh}$`,
        distractors: [`$${fmt(P * t)}\\text{ kWh}$`, `$${fmt(kWh / 1000, 5)}\\text{ kWh}$`, `$${fmt(kWh * 10)}\\text{ kWh}$`],
        explanation: `Energi (kWh) $= \\frac{P(\\text{W}) \\times t(\\text{jam})}{1000} = \\frac{${P} \\times ${t}}{1000} = ${fmt(kWh)}\\,\\text{kWh}$. Pembagi 1000 muncul karena 1 kW = 1000 W.`,
      };
    }
    if (i === 6) {
      const m = randInt(r, 2, 10) * 10;
      const h = randInt(r, 3, 10);
      const t = randInt(r, 2, 10);
      const P = (m * G * h) / t;
      return {
        difficulty: "sedang",
        tags: ["daya", "usaha", "pompa"],
        question: `Sebuah pompa mengangkat $${m}\\,\\text{kg}$ air setinggi $${h}\\,\\text{m}$ dalam waktu $${t}\\,\\text{s}$. Jika $g = 10\\,\\text{m/s}^2$, daya pompa tersebut adalah ...`,
        correct: `$${fmt(P)}\\text{ W}$`,
        distractors: [`$${fmt(m * G)}\\text{ W}$`, `$${fmt(P * t)}\\text{ W}$`, `$${fmt(half(P))}\\text{ W}$`],
        explanation: `Usaha mengangkat air $W = mgh = ${m}(10)(${h}) = ${m * G * h}\\,\\text{J}$. Maka $P = \\frac{W}{t} = \\frac{${m * G * h}}{${t}} = ${fmt(P)}\\,\\text{W}$.`,
      };
    }
    if (i === 7) {
      const Qin = randInt(r, 4, 10) * 1000;
      const eff = randInt(r, 3, 4) * 10;
      const W = (Qin * eff) / 100;
      return {
        difficulty: "sedang",
        tags: ["efisiensi", "mesin-kalor", "energi"],
        question: `Sebuah mesin menyerap energi $${fmtInt(Qin)}\\,\\text{J}$ dan menghasilkan usaha $${fmtInt(W)}\\,\\text{J}$. Efisiensi mesin tersebut adalah ...`,
        correct: `$${eff}\\%$`,
        distractors: [`$${100 - eff}\\%$`, `$${eff * 10}\\%$`, `$${fmt(eff / 10, 1)}\\%$`],
        explanation: `Efisiensi $\\eta = \\frac{W}{Q_{\\text{masuk}}} \\times 100\\% = \\frac{${fmtInt(W)}}{${fmtInt(Qin)}} \\times 100\\% = ${eff}\\%$. Sisa energi terbuang sebagai kalor.`,
      };
    }
    if (i === 8) {
      const kWh = randInt(r, 2, 20) * 5;
      const tarif = 1500;
      const biaya = kWh * tarif;
      return {
        difficulty: "sulit",
        tags: ["energi-listrik", "biaya", "kwh"],
        question: `Pemakaian listrik sebuah rumah tercatat $${kWh}\\,\\text{kWh}$ dalam sebulan. Jika tarif listrik $${fmtInt(tarif)}$ rupiah per kWh, biaya yang harus dibayar adalah ...`,
        correct: `Rp${fmtInt(biaya)}`,
        distractors: [`Rp${fmtInt(biaya * 10)}`, `Rp${fmtInt(kWh * 1000)}`, `Rp${fmtInt(biaya / 2)}`],
        explanation: `Biaya $= \\text{energi (kWh)} \\times \\text{tarif} = ${kWh} \\times ${fmtInt(tarif)} = ${fmtInt(biaya)}$ rupiah.`,
      };
    }
    if (i === 9) {
      const m = randInt(r, 2, 10);
      const v = randInt(r, 2, 10);
      const t = randInt(r, 2, 8);
      const P = half(m * v * v) / t;
      return {
        difficulty: "sulit",
        tags: ["daya", "energi-kinetik", "waktu"],
        question: `Sebuah ${alat} mempercepat benda bermassa $${m}\\,\\text{kg}$ dari keadaan diam hingga $${v}\\,\\text{m/s}$ dalam waktu $${t}\\,\\text{s}$. Daya rata-rata alat tersebut adalah ...`,
        correct: `$${fmt(P)}\\text{ W}$`,
        distractors: [`$${fmt(m * v)}\\text{ W}$`, `$${fmt(half(m * v * v))}\\text{ W}$`, `$${fmt(m * v * v)}\\text{ W}$`],
        explanation: `Energi kinetik akhir $E_k = \\frac{1}{2}mv^2 = \\frac{1}{2}(${m})(${v})^2 = ${fmt(half(m * v * v))}\\,\\text{J}$. Daya rata-rata $P = \\frac{E_k}{t} = ${fmt(P)}\\,\\text{W}$.`,
      };
    }
    const t = randInt(r, 4, 10);
    const h = randInt(r, 4, 10);
    const m = 2 * t;
    const eff = 80;
    const Pout = (m * G * h) / t;
    const Pin = Pout / (eff / 100);
    return {
      difficulty: "sulit",
      tags: ["efisiensi", "daya", "pompa"],
      question: `Sebuah pompa berdaya masukan $${fmtInt(Pin)}\\,\\text{W}$ digunakan untuk mengangkat $${m}\\,\\text{kg}$ air setinggi $${h}\\,\\text{m}$ dalam $${t}\\,\\text{s}$. Jika $g = 10\\,\\text{m/s}^2$, efisiensi pompa tersebut adalah ...`,
      correct: `$80\\%$`,
      distractors: [`$20\\%$`, `$60\\%$`, `$100\\%$`],
      explanation: `Daya berguna $P_{\\text{keluar}} = \\frac{mgh}{t} = \\frac{${m}(10)(${h})}{${t}} = ${fmtInt(Pout)}\\,\\text{W}$. Maka efisiensi $\\eta = \\frac{P_{\\text{keluar}}}{P_{\\text{masuk}}} \\times 100\\% = \\frac{${fmtInt(Pout)}}{${fmtInt(Pin)}} \\times 100\\% = ${eff}\\%$.`,
    };
  },
  "momentum-impuls": (r, i) => {
    const benda = ctx(["bola", "mobil", "kereta", "peti", "gerobak", "sepeda", "benda", "kotak", "drum", "peluru"], i);
    if (i === 1) {
      const m = randInt(r, 2, 10);
      const v = randInt(r, 2, 12);
      const p = m * v;
      return {
        difficulty: "mudah",
        tags: ["momentum", "massa", "kecepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ bergerak dengan kecepatan $${v}\\,\\text{m/s}$. Besar momentum benda tersebut adalah ...`,
        correct: `$${p}\\,\\text{kg}\\cdot\\text{m/s}$`,
        distractors: [`$${fmt(half(m * v * v))}\\text{ kg}\\cdot\\text{m/s}$`, `$${m + v}\\,\\text{kg}\\cdot\\text{m/s}$`, `$${fmt(m * v * 2)}\\text{ kg}\\cdot\\text{m/s}$`],
        explanation: `Momentum $p = mv = ${m} \\times ${v} = ${p}\\,\\text{kg}\\cdot\\text{m/s}$. Nilai $\\frac{1}{2}mv^2$ adalah energi kinetik, bukan momentum.`,
      };
    }
    if (i === 2) {
      const F = randInt(r, 10, 50);
      const t = randInt(r, 1, 6);
      const I = F * t;
      return {
        difficulty: "mudah",
        tags: ["impuls", "gaya", "waktu"],
        question: `Sebuah gaya tetap $${F}\\,\\text{N}$ bekerja pada ${benda} selama $${t}\\,\\text{s}$. Besar impuls yang diberikan gaya tersebut adalah ...`,
        correct: `$${I}\\,\\text{N}\\cdot\\text{s}$`,
        distractors: [`$${fmt(F / t)}\\text{ N}\\cdot\\text{s}$`, `$${F + t}\\,\\text{N}\\cdot\\text{s}$`, `$${fmt(half(I))}\\text{ N}\\cdot\\text{s}$`],
        explanation: `Impuls $I = F \\Delta t = ${F} \\times ${t} = ${I}\\,\\text{N}\\cdot\\text{s}$.`,
      };
    }
    if (i === 3) {
      const m = randInt(r, 2, 8);
      const v1 = randInt(r, 2, 5);
      const v2 = v1 + randInt(r, 2, 5);
      const I = m * (v2 - v1);
      return {
        difficulty: "mudah",
        tags: ["impuls", "perubahan-momentum", "kecepatan"],
        question: `Kecepatan sebuah ${benda} bermassa $${m}\\,\\text{kg}$ bertambah dari $${v1}\\,\\text{m/s}$ menjadi $${v2}\\,\\text{m/s}$. Impuls yang bekerja pada benda adalah ...`,
        correct: `$${I}\\,\\text{N}\\cdot\\text{s}$`,
        distractors: [`$${m * (v1 + v2)}\\,\\text{N}\\cdot\\text{s}$`, `$${m * v2}\\,\\text{N}\\cdot\\text{s}$`, `$${fmt(half(I))}\\text{ N}\\cdot\\text{s}$`],
        explanation: `Impuls sama dengan perubahan momentum: $I = m(v_2 - v_1) = ${m}(${v2} - ${v1}) = ${I}\\,\\text{N}\\cdot\\text{s}$.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 2, 8);
      const I = randInt(r, 2, 6) * m;
      const v = I / m;
      return {
        difficulty: "sedang",
        tags: ["impuls", "momentum", "kecepatan"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ mula-mula diam, lalu menerima impuls $${I}\\,\\text{N}\\cdot\\text{s}$. Kecepatan benda setelah itu adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${fmt(I * m)}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`, `$${I}\\,\\text{m/s}$`],
        explanation: `Impuls menambah momentum: $I = m\\Delta v$, sehingga $\\Delta v = \\frac{I}{m} = \\frac{${I}}{${m}} = ${v}\\,\\text{m/s}$. Karena benda mulai diam, kecepatan akhirnya $${v}\\,\\text{m/s}$.`,
      };
    }
    if (i === 5) {
      const m = randInt(r, 2, 8);
      const v = randInt(r, 4, 12);
      const t = randInt(r, 2, 5);
      const F = (m * v) / t;
      return {
        difficulty: "sedang",
        tags: ["impuls", "gaya-rata-rata", "momentum"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ yang bergerak $${v}\\,\\text{m/s}$ dihentikan dalam waktu $${t}\\,\\text{s}$. Besar gaya rata-rata yang menghentikannya adalah ...`,
        correct: `$${fmt(F)}\\text{ N}$`,
        distractors: [`$${fmt(m * v)}\\text{ N}$`, `$${fmt(m * t)}\\text{ N}$`, `$${fmt(half(F))}\\text{ N}$`],
        explanation: `Gaya rata-rata $F = \\frac{\\Delta p}{\\Delta t} = \\frac{mv}{t} = \\frac{${m}(${v})}{${t}} = ${fmt(F)}\\,\\text{N}$.`,
      };
    }
    if (i === 6) {
      const m = randInt(r, 1, 5) * 2;
      const v1 = randInt(r, 3, 8);
      const v2 = randInt(r, 2, 6);
      const dp = m * (v1 + v2);
      return {
        difficulty: "sedang",
        tags: ["impuls", "pantulan", "perubahan-momentum"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ menumbuk dinding dengan kecepatan $${v1}\\,\\text{m/s}$ dan memantul dengan kecepatan $${v2}\\,\\text{m/s}$ berlawanan arah. Besar perubahan momentum benda adalah ...`,
        correct: `$${dp}\\,\\text{kg}\\cdot\\text{m/s}$`,
        distractors: [`$${m * (v1 - v2)}\\,\\text{kg}\\cdot\\text{m/s}$`, `$${m * v1}\\,\\text{kg}\\cdot\\text{m/s}$`, `$${fmt(half(dp))}\\text{ kg}\\cdot\\text{m/s}$`],
        explanation: `Karena arahnya berbalik, tandanya berlawanan: $\\Delta p = m(v_2 - (-v_1)) = m(v_1+v_2) = ${m}(${v1}+${v2}) = ${dp}\\,\\text{kg}\\cdot\\text{m/s}$.`,
      };
    }
    if (i === 7) {
      const m1 = randInt(r, 2, 6);
      const v1 = randInt(r, 2, 8);
      const m2 = randInt(r, 2, 6);
      const v2 = randInt(r, 2, 8);
      const p = m1 * v1 + m2 * v2;
      return {
        difficulty: "sedang",
        tags: ["momentum", "resultan-momentum", "vektor"],
        question: `Dua benda bergerak searah. Benda pertama bermassa $${m1}\\,\\text{kg}$ dengan kecepatan $${v1}\\,\\text{m/s}$, benda kedua bermassa $${m2}\\,\\text{kg}$ dengan kecepatan $${v2}\\,\\text{m/s}$. Besar momentum total sistem adalah ...`,
        correct: `$${p}\\,\\text{kg}\\cdot\\text{m/s}$`,
        distractors: [`$${Math.abs(m1 * v1 - m2 * v2)}\\,\\text{kg}\\cdot\\text{m/s}$`, `$${(m1 + m2) * (v1 + v2)}\\,\\text{kg}\\cdot\\text{m/s}$`, `$${fmt(half(p))}\\text{ kg}\\cdot\\text{m/s}$`],
        explanation: `Karena searah, momentum dijumlahkan: $p = m_1v_1 + m_2v_2 = ${m1}(${v1}) + ${m2}(${v2}) = ${m1 * v1} + ${m2 * v2} = ${p}\\,\\text{kg}\\cdot\\text{m/s}$.`,
      };
    }
    if (i === 8) {
      const m1 = randInt(r, 2, 5) * 10;
      const v1 = randInt(r, 2, 6);
      const m2 = 10 * randInt(r, 2, 4);
      const v2 = (m1 * v1) / m2;
      return {
        difficulty: "sulit",
        tags: ["momentum", "kekekalan-momentum", "senapan"],
        question: `Sebuah senapan bermassa $${m1}\\,\\text{kg}$ menembakkan peluru bermassa $${m2}\\,\\text{kg}$ dengan kecepatan $${v1}\\,\\text{m/s}$. Kecepatan senapan terdorong ke belakang adalah ...`,
        correct: `$${fmt(v2)}\\text{ m/s}$`,
        distractors: [`$${v1}\\,\\text{m/s}$`, `$${fmt(v2 * 2)}\\text{ m/s}$`, `$${fmt((m1 * v1) / (m1 + m2), 3)}\\text{ m/s}$`],
        explanation: `Momentum awal nol, sehingga $m_1v_1 = m_2v_2$ (besar). Maka $v_2 = \\frac{m_1v_1}{m_2} = \\frac{${m1}(${v1})}{${m2}} = ${fmt(v2)}\\,\\text{m/s}$, berarah berlawanan dengan peluru.`,
      };
    }
    if (i === 9) {
      const m = randInt(r, 2, 8);
      const v = randInt(r, 5, 15);
      const t = randInt(r, 2, 5);
      const F = (m * v) / t;
      return {
        difficulty: "sulit",
        tags: ["impuls", "gaya-rata-rata", "pengereman"],
        question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ bergerak dengan kecepatan $${v}\\,\\text{m/s}$ lalu menabrak penghalang dan berhenti dalam $${t}\\,\\text{s}$. Gaya rata-rata yang diberikan penghalang adalah ...`,
        correct: `$${fmt(F)}\\text{ N}$`,
        distractors: [`$${fmt(m * v)}\\text{ N}$`, `$${fmt(m * v * t)}\\text{ N}$`, `$${fmt(half(F))}\\text{ N}$`],
        explanation: `Perubahan momentum $\\Delta p = mv = ${m}(${v}) = ${m * v}\\,\\text{kg}\\cdot\\text{m/s}$. Gaya rata-rata $F = \\frac{\\Delta p}{\\Delta t} = \\frac{${m * v}}{${t}} = ${fmt(F)}\\,\\text{N}$.`,
      };
    }
    const m = randInt(r, 2, 10);
    const Ek = randInt(r, 10, 100) * 2;
    const p = Math.sqrt(2 * m * Ek);
    return {
      difficulty: "sulit",
      tags: ["momentum", "energi-kinetik", "hubungan-besaran"],
      question: `Sebuah ${benda} bermassa $${m}\\,\\text{kg}$ memiliki energi kinetik $${Ek}\\,\\text{J}$. Besar momentum benda tersebut adalah ...`,
      correct: `$${fmt(p)}\\text{ kg}\\cdot\\text{m/s}$`,
      distractors: [`$${fmt(2 * m * Ek)}\\text{ kg}\\cdot\\text{m/s}$`, `$${fmt(half(m * Ek))}\\text{ kg}\\cdot\\text{m/s}$`, `$${fmt(p / 2)}\\text{ kg}\\cdot\\text{m/s}$`],
      explanation: `Gunakan $E_k = \\frac{p^2}{2m}$, sehingga $p = \\sqrt{2mE_k} = \\sqrt{2(${m})(${Ek})} = ${fmt(p)}\\,\\text{kg}\\cdot\\text{m/s}$.`,
    };
  },

  tumbukan: (r, i) => {
    if (i === 1) {
      const m1 = randInt(r, 1, 4);
      const m2 = 2 * m1;
      const v1 = 3 * randInt(r, 2, 6);
      const v = v1 / 3;
      return {
        difficulty: "mudah",
        tags: ["tumbukan", "tidak-lenting", "momentum"],
        question: `Benda bermassa $${m1}\\,\\text{kg}$ bergerak dengan kecepatan $${v1}\\,\\text{m/s}$ menumbuk benda bermassa $${m2}\\,\\text{kg}$ yang diam. Keduanya menempel lalu bergerak bersama. Kecepatan keduanya setelah tumbukan adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${v1}\\,\\text{m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`, `$${fmt(v1 / 2)}\\text{ m/s}$`],
        explanation: `Tumbukan tidak lenting sama sekali, momentum kekal: $m_1v_1 = (m_1+m_2)v$, sehingga $v = \\frac{${m1}(${v1})}{${m1 + m2}} = ${fmt(v)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 2) {
      const m = randInt(r, 2, 6);
      const v = randInt(r, 3, 10);
      return {
        difficulty: "mudah",
        tags: ["tumbukan", "lenting-sempurna", "momentum"],
        question: `Bola bermassa $${m}\\,\\text{kg}$ bergerak dengan kecepatan $${v}\\,\\text{m/s}$ dan menumbuk bola lain bermassa sama yang sedang diam secara lenting sempurna. Kecepatan bola kedua setelah tumbukan adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$0\\,\\text{m/s}$`, `$${fmt(v / 2)}\\text{ m/s}$`, `$${v * 2}\\,\\text{m/s}$`],
        explanation: `Pada tumbukan lenting sempurna dengan massa sama, kedua benda bertukar kecepatan. Bola kedua yang semula diam memperoleh kecepatan $${v}\\,\\text{m/s}$, sedangkan bola pertama berhenti.`,
      };
    }
    if (i === 3) {
      const k = randInt(r, 1, 3);
      const m1 = 3 * k;
      const m2 = k;
      const v1 = randInt(r, 4, 10) * 2;
      const v = v1 / 2;
      return {
        difficulty: "sedang",
        tags: ["tumbukan", "lenting-sempurna", "kecepatan-akhir"],
        question: `Benda bermassa $${m1}\\,\\text{kg}$ bergerak dengan kecepatan $${v1}\\,\\text{m/s}$ dan menumbuk benda bermassa $${m2}\\,\\text{kg}$ yang diam secara lenting sempurna. Kecepatan benda pertama setelah tumbukan adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${v1}\\,\\text{m/s}$`, `$0\\,\\text{m/s}$`, `$${fmt(v1 * 1.5)}\\text{ m/s}$`],
        explanation: `Untuk lenting sempurna dengan target diam: $v_1' = \\frac{m_1-m_2}{m_1+m_2}v_1 = \\frac{${m1}-${m2}}{${m1 + m2}}(${v1}) = ${fmt(v)}\\,\\text{m/s}$, searah gerak semula.`,
      };
    }
    if (i === 4) {
      const v1 = randInt(r, 4, 10) * 2;
      const e = 0.5;
      const v2 = e * v1;
      return {
        difficulty: "sedang",
        tags: ["tumbukan", "koefisien-restorasi", "kecepatan"],
        question: `Bola menumbuk lantai dengan kecepatan $${v1}\\,\\text{m/s}$ dan memantul. Jika koefisien restitusi antara bola dan lantai $0{,}5$, kecepatan bola setelah memantul adalah ...`,
        correct: `$${fmt(v2)}\\text{ m/s}$`,
        distractors: [`$${v1}\\,\\text{m/s}$`, `$${fmt(v1 / 4)}\\text{ m/s}$`, `$${fmt(v1 * 2)}\\text{ m/s}$`],
        explanation: `Untuk tumbukan dengan lantai diam, $e = \\frac{v'}{v}$, sehingga $v' = e v = 0{,}5 \\times ${v1} = ${fmt(v2)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 5) {
      const m = 2 * randInt(r, 1, 4);
      const v = randInt(r, 3, 8);
      const dE = 0.25 * m * v * v;
      return {
        difficulty: "sedang",
        tags: ["tumbukan", "energi-hilang", "tidak-lenting"],
        question: `Dua benda bermassa sama $${m}\\,\\text{kg}$ bertumbukan tidak lenting sama sekali. Jika benda pertama mula-mula bergerak $${v}\\,\\text{m/s}$ dan benda kedua diam, energi kinetik yang hilang adalah ...`,
        correct: `$${fmt(dE)}\\text{ J}$`,
        distractors: [`$${fmt(0.5 * m * v * v)}\\text{ J}$`, `$${fmt(0.125 * m * v * v)}\\text{ J}$`, `$0\\,\\text{J}$`],
        explanation: `Kecepatan bersama $v' = \\frac{v}{2}$. Energi awal $E_k = \\frac{1}{2}mv^2 = ${fmt(0.5 * m * v * v)}\\,\\text{J}$, energi akhir $\\frac{1}{2}(2m)(v/2)^2 = ${fmt(0.25 * m * v * v)}\\,\\text{J}$, sehingga hilang $${fmt(dE)}\\,\\text{J}$.`,
      };
    }
    if (i === 6) {
      const mb = 10 * randInt(r, 1, 3);
      const v = 20 * randInt(r, 5, 20);
      const v2 = (mb * v) / 1000;
      return {
        difficulty: "sedang",
        tags: ["tumbukan", "balistik", "momentum"],
        question: `Peluru bermassa $${mb}\\,\\text{g}$ ditembakkan dengan kecepatan $${v}\\,\\text{m/s}$ ke dalam balok kayu bermassa $${1000 - mb}\\,\\text{g}$ yang diam di lantai licin. Peluru bersarang di dalam balok. Kecepatan balok setelah tumbukan adalah ...`,
        correct: `$${fmt(v2)}\\text{ m/s}$`,
        distractors: [`$${fmt(v)}\\text{ m/s}$`, `$${fmt(v2 / 2)}\\text{ m/s}$`, `$${fmt(v2 * 10)}\\text{ m/s}$`],
        explanation: `Momentum kekal: $m_pv = (m_p+M)v'$, dengan massa total $1000\\,\\text{g} = 1\\,\\text{kg}$. Maka $v' = \\frac{${mb / 1000} \\times ${v}}{1} = ${fmt(v2)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 7) {
      const m1 = randInt(r, 2, 5);
      const v1 = randInt(r, 2, 6) * 2;
      const m2 = randInt(r, 2, 5);
      const v2 = randInt(r, 1, 4) * 2;
      const v = (m1 * v1 + m2 * v2) / (m1 + m2);
      return {
        difficulty: "sulit",
        tags: ["tumbukan", "tidak-lenting", "momentum"],
        question: `Gerobak bermassa $${m1}\\,\\text{kg}$ bergerak $${v1}\\,\\text{m/s}$ searah dengan gerobak bermassa $${m2}\\,\\text{kg}$ yang bergerak $${v2}\\,\\text{m/s}$. Keduanya bertabrakan dan menempel. Kecepatan setelah tumbukan adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${fmt((m1 * v1 - m2 * v2) / (m1 + m2))}\\text{ m/s}$`, `$${fmt(v1 + v2)}\\text{ m/s}$`, `$${fmt(v / 2)}\\text{ m/s}$`],
        explanation: `Momentum total sebelum $= ${m1}(${v1}) + ${m2}(${v2}) = ${m1 * v1 + m2 * v2}\\,\\text{kg}\\cdot\\text{m/s}$. Setelah menempel, $v' = \\frac{${m1 * v1 + m2 * v2}}{${m1 + m2}} = ${fmt(v)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 8) {
      const m = randInt(r, 2, 5);
      const v = randInt(r, 3, 8);
      return {
        difficulty: "sulit",
        tags: ["tumbukan", "lenting-sempurna", "kekekalan-energi"],
        question: `Dua bola identik bermassa $${m}\\,\\text{kg}$ bergerak saling mendekat dengan kelajuan sama $${v}\\,\\text{m/s}$ dan bertumbukan lenting sempurna. Setelah tumbukan, keadaan kedua bola adalah ...`,
        correct: `Keduanya berbalik arah dengan kelajuan $${v}\\,\\text{m/s}$`,
        distractors: [`Keduanya berhenti`, `Keduanya bergerak searah dengan kelajuan $${fmt(v / 2)}\\text{ m/s}$`, `Keduanya berbalik arah dengan kelajuan $${fmt(v / 2)}\\text{ m/s}$`],
        explanation: `Momentum total nol, dan pada tumbukan lenting sempurna energi kinetik kekal. Dengan massa sama dan kelajuan awal sama, masing-masing bola berbalik arah dengan kelajuan tetap $${v}\\,\\text{m/s}$.`,
      };
    }
    if (i === 9) {
      const k = randInt(r, 2, 6);
      const m1 = 10 * k;
      const m2 = 2 * k;
      const v1 = randInt(r, 2, 6);
      const v2 = ((m1 - m2) * v1) / m2;
      return {
        difficulty: "sulit",
        tags: ["tumbukan", "kekekalan-momentum", "dorongan-balik"],
        question: `Sebuah benda bermassa $${m1}\\,\\text{kg}$ pecah menjadi dua bagian. Bagian bermassa $${m2}\\,\\text{kg}$ terlempar dengan kecepatan $${fmt(v2)}\\,\\text{m/s}$. Kecepatan bagian lainnya yang bermassa $${m1 - m2}\\,\\text{kg}$ adalah ...`,
        correct: `$${v1}\\,\\text{m/s}$`,
        distractors: [`$${fmt(v2)}\\,\\text{m/s}$`, `$${fmt(v1 * 2)}\\,\\text{m/s}$`, `$${fmt(v2 * 2)}\\,\\text{m/s}$`],
        explanation: `Momentum total sebelum pecah nol, sehingga $m_2v_2 = (m_1-m_2)v_1$. Maka $v_1 = \\frac{${m2}(${fmt(v2)})}{${m1 - m2}} = ${v1}\\,\\text{m/s}$, berarah berlawanan dengan bagian $${m2}\\,\\text{kg}$.`,
      };
    }
    const m1 = randInt(r, 2, 6);
    let m2 = randInt(r, 2, 6);
    while (m2 === m1 || m2 === 2 * m1 || m1 === 2 * m2) {
      m2 = m2 >= 6 ? 2 : m2 + 1;
    }
    const v1 = randInt(r, 4, 10);
    const v = (m1 * v1) / (m1 + m2);
    const loss = 0.5 * m1 * v1 * v1 - 0.5 * (m1 + m2) * v * v;
    const pct = (loss / (0.5 * m1 * v1 * v1)) * 100;
    return {
      difficulty: "sulit",
      tags: ["tumbukan", "tidak-lenting", "persentase-energi"],
      question: `Benda bermassa $${m1}\\,\\text{kg}$ bergerak $${v1}\\,\\text{m/s}$ dan menumbuk benda bermassa $${m2}\\,\\text{kg}$ yang diam, lalu keduanya menempel. Persentase energi kinetik yang hilang adalah ...`,
      correct: `$${fmt(pct, 1)}\\%$`,
      distractors: [`$${fmt(100 - pct, 1)}\\%$`, `$${fmt(pct / 2, 1)}\\%$`, `$${fmt(pct * 2, 1)}\\%$`],
      explanation: `Kecepatan bersama $v' = \\frac{${m1}(${v1})}{${m1 + m2}} = ${fmt(v)}\\text{ m/s}$. Energi awal $${fmt(0.5 * m1 * v1 * v1)}\\,\\text{J}$, energi akhir $${fmt(0.5 * (m1 + m2) * v * v)}\\,\\text{J}$, sehingga energi hilang $${fmt(loss)}\\,\\text{J}$ atau sekitar $${fmt(pct, 1)}\\%$.`,
    };
  },
  "rotasi-torsi": (r, i) => {
    if (i === 1) {
      const F = randInt(r, 10, 50);
      const rad = 0.1 * randInt(r, 1, 5);
      const tau = F * rad;
      return {
        difficulty: "mudah",
        tags: ["torsi", "gaya", "lengan-momen"],
        question: `Sebuah kunci pas digunakan untuk memutar baut. Gaya $${F}\\,\\text{N}$ dikerjakan tegak lurus pada lengan sepanjang $${fmt(rad, 1)}\\,\\text{m}$. Besar torsi yang dihasilkan adalah ...`,
        correct: `$${fmt(tau)}\\text{ N}\\cdot\\text{m}$`,
        distractors: [`$${fmt(F / rad)}\\text{ N}\\cdot\\text{m}$`, `$${F + rad}\\,\\text{N}\\cdot\\text{m}$`, `$${fmt(half(tau))}\\text{ N}\\cdot\\text{m}$`],
        explanation: `Torsi $\\tau = F r \\sin\\theta$ dengan $\\theta = 90^{\\circ}$, sehingga $\\tau = ${F} \\times ${fmt(rad, 1)} = ${fmt(tau)}\\,\\text{N}\\cdot\\text{m}$.`,
      };
    }
    if (i === 2) {
      const F = randInt(r, 20, 60);
      const rad = 0.1 * randInt(r, 2, 5);
      const tau = 0.5 * F * rad;
      return {
        difficulty: "mudah",
        tags: ["torsi", "sudut", "komponen-gaya"],
        question: `Gaya $${F}\\,\\text{N}$ bekerja pada ujung lengan $${fmt(rad, 1)}\\,\\text{m}$ dengan sudut $30^{\\circ}$ terhadap lengan ($\\sin 30^{\\circ} = 0{,}5$). Besar torsi terhadap titik poros adalah ...`,
        correct: `$${fmt(tau)}\\text{ N}\\cdot\\text{m}$`,
        distractors: [`$${fmt(F * rad)}\\text{ N}\\cdot\\text{m}$`, `$${fmt(F * rad * 0.866, 3)}\\text{ N}\\cdot\\text{m}$`, `$${fmt(F + rad)}\\text{ N}\\cdot\\text{m}$`],
        explanation: `Hanya komponen tegak lurus lengan yang menghasilkan torsi: $\\tau = F r \\sin 30^{\\circ} = ${F}(${fmt(rad, 1)})(0{,}5) = ${fmt(tau)}\\,\\text{N}\\cdot\\text{m}$.`,
      };
    }
    if (i === 3) {
      const m1 = randInt(r, 1, 4);
      const m2 = 2 * m1;
      const x2 = randInt(r, 1, 3);
      const x1 = 2 * x2;
      return {
        difficulty: "mudah",
        tags: ["kesetimbangan", "torsi", "tuas"],
        question: `Sebuah tuas seimbang. Beban $${m1}\\,\\text{kg}$ diletakkan pada jarak $${x1}\\,\\text{m}$ dari titik tumpu. Jika beban lain bermassa $${m2}\\,\\text{kg}$ diletakkan di sisi lainnya, jaraknya dari titik tumpu adalah ...`,
        correct: `$${x2}\\,\\text{m}$`,
        distractors: [`$${x1}\\,\\text{m}$`, `$${fmt(x2 / 2)}\\text{ m}$`, `$${fmt(x1 + x2)}\\text{ m}$`],
        explanation: `Syarat setimbang: $m_1g x_1 = m_2g x_2$, sehingga $x_2 = \\frac{m_1x_1}{m_2} = \\frac{${m1}(${x1})}{${m2}} = ${x2}\\,\\text{m}$. Massa yang lebih besar ditempatkan lebih dekat ke titik tumpu.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 2, 10);
      const rad = 0.1 * randInt(r, 2, 5);
      const I = m * rad * rad;
      return {
        difficulty: "mudah",
        tags: ["momen-inersia", "partikel", "rotasi"],
        question: `Sebuah partikel bermassa $${m}\\,\\text{kg}$ berputar mengelilingi sumbu pada jarak $${fmt(rad, 1)}\\,\\text{m}$. Momen inersia partikel terhadap sumbu tersebut adalah ...`,
        correct: `$${fmt(I, 3)}\\text{ kg}\\cdot\\text{m}^2$`,
        distractors: [`$${fmt(m * rad, 3)}\\text{ kg}\\cdot\\text{m}^2$`, `$${fmt(half(m * rad * rad), 3)}\\text{ kg}\\cdot\\text{m}^2$`, `$${fmt(m * rad * rad * 2, 3)}\\text{ kg}\\cdot\\text{m}^2$`],
        explanation: `Untuk partikel titik, $I = mr^2 = ${m}(${fmt(rad, 1)})^2 = ${fmt(I, 3)}\\,\\text{kg}\\cdot\\text{m}^2$.`,
      };
    }
    if (i === 5) {
      const m = randInt(r, 2, 10);
      const rad = 0.1 * randInt(r, 2, 5);
      const I = half(m * rad * rad);
      return {
        difficulty: "sedang",
        tags: ["momen-inersia", "cakram", "rotasi"],
        question: `Sebuah cakram pejal bermassa $${m}\\,\\text{kg}$ dan jari-jari $${fmt(rad, 1)}\\,\\text{m}$ diputar terhadap sumbu pusatnya. Momen inersia cakram tersebut adalah ...`,
        correct: `$${fmt(I, 4)}\\text{ kg}\\cdot\\text{m}^2$`,
        distractors: [`$${fmt(m * rad * rad, 4)}\\text{ kg}\\cdot\\text{m}^2$`, `$${fmt(2 * m * rad * rad, 4)}\\text{ kg}\\cdot\\text{m}^2$`, `$${fmt(half(m * rad), 4)}\\text{ kg}\\cdot\\text{m}^2$`],
        explanation: `Untuk cakram pejal terhadap sumbu pusat, $I = \\frac{1}{2}mr^2 = \\frac{1}{2}(${m})(${fmt(rad, 1)})^2 = ${fmt(I, 4)}\\,\\text{kg}\\cdot\\text{m}^2$.`,
      };
    }
    if (i === 6) {
      const v = randInt(r, 4, 20);
      const rad = 0.1 * randInt(r, 2, 5);
      const w = v / rad;
      return {
        difficulty: "sedang",
        tags: ["kecepatan-sudut", "rotasi", "kinematika"],
        question: `Sebuah roda berjari-jari $${fmt(rad, 1)}\\,\\text{m}$ menggelinding tanpa slip dengan kelajuan $${v}\\,\\text{m/s}$. Kecepatan sudut roda tersebut adalah ...`,
        correct: `$${fmt(w)}\\text{ rad/s}$`,
        distractors: [`$${fmt(v * rad)}\\text{ rad/s}$`, `$${fmt(half(w))}\\text{ rad/s}$`, `$${fmt(w * 2)}\\text{ rad/s}$`],
        explanation: `Pada gerak menggelinding tanpa slip, $v = \\omega r$, sehingga $\\omega = \\frac{v}{r} = \\frac{${v}}{${fmt(rad, 1)}} = ${fmt(w)}\\,\\text{rad/s}$.`,
      };
    }
    if (i === 7) {
      const m = randInt(r, 2, 10);
      const rad = 0.1 * randInt(r, 2, 4);
      const w = randInt(r, 2, 6);
      const I = half(m * rad * rad);
      const Ek = half(I * w * w);
      return {
        difficulty: "sedang",
        tags: ["energi-kinetik-rotasi", "momen-inersia", "rotasi"],
        question: `Sebuah cakram pejal bermassa $${m}\\,\\text{kg}$ dan jari-jari $${fmt(rad, 1)}\\,\\text{m}$ berputar dengan kecepatan sudut $${w}\\,\\text{rad/s}$. Energi kinetik rotasinya adalah ...`,
        correct: `$${fmt(Ek, 3)}\\text{ J}$`,
        distractors: [`$${fmt(half(m * w * w), 3)}\\text{ J}$`, `$${fmt(I * w * w, 3)}\\text{ J}$`, `$${fmt(half(I * w), 3)}\\text{ J}$`],
        explanation: `Momen inersia $I = \\frac{1}{2}mr^2 = ${fmt(I, 3)}\\,\\text{kg}\\cdot\\text{m}^2$. Energi kinetik rotasi $E_k = \\frac{1}{2}I\\omega^2 = \\frac{1}{2}(${fmt(I, 3)})(${w})^2 = ${fmt(Ek, 3)}\\,\\text{J}$.`,
      };
    }
    if (i === 8) {
      const I = randInt(r, 2, 10);
      const tau = randInt(r, 4, 20);
      const alpha = tau / I;
      return {
        difficulty: "sulit",
        tags: ["torsi", "percepatan-sudut", "hukum-newton-rotasi"],
        question: `Sebuah benda dengan momen inersia $${I}\\,\\text{kg}\\cdot\\text{m}^2$ dikenai torsi tetap $${tau}\\,\\text{N}\\cdot\\text{m}$. Percepatan sudut benda tersebut adalah ...`,
        correct: `$${fmt(alpha)}\\text{ rad/s}^2$`,
        distractors: [`$${fmt(tau * I)}\\text{ rad/s}^2$`, `$${fmt(half(alpha))}\\text{ rad/s}^2$`, `$${fmt(alpha * 2)}\\text{ rad/s}^2$`],
        explanation: `Hukum II Newton untuk rotasi: $\\tau = I\\alpha$, sehingga $\\alpha = \\frac{\\tau}{I} = \\frac{${tau}}{${I}} = ${fmt(alpha)}\\,\\text{rad/s}^2$.`,
      };
    }
    if (i === 9) {
      const m1 = randInt(r, 2, 6);
      const m2 = randInt(r, 2, 6);
      const x1 = randInt(r, 1, 2);
      const x2 = 1.5;
      const tauKiri = m1 * G * x1;
      return {
        difficulty: "sulit",
        tags: ["kesetimbangan", "torsi", "batang"],
        question: `Sebuah batang ringan panjang $${fmt(2 * x2 + 2 * x1, 1)}\\text{ m}$ ditopang di tengahnya. Beban $${m1}\\,\\text{kg}$ digantung $${x1}\\,\\text{m}$ di kiri titik tumpu. Agar batang seimbang, beban yang harus digantung $${fmt(x2, 1)}\\text{ m}$ di kanan titik tumpu adalah ...`,
        correct: `$${fmt((m1 * x1) / x2)}\\text{ kg}$`,
        distractors: [`$${fmt((m1 * x2) / x1)}\\text{ kg}$`, `$${m1}\\,\\text{kg}$`, `$${fmt(m1 * 2)}\\text{ kg}$`],
        explanation: `Torsi kiri $= ${m1}(10)(${x1}) = ${tauKiri}\\,\\text{N}\\cdot\\text{m}$. Agar setimbang, $m_2(10)(${fmt(x2, 1)}) = ${tauKiri}$, sehingga $m_2 = ${fmt((m1 * x1) / x2)}\\,\\text{kg}$.`,
      };
    }
    const I = randInt(r, 2, 8);
    const w = randInt(r, 2, 8);
    const L = I * w;
    return {
      difficulty: "sulit",
      tags: ["momentum-sudut", "momen-inersia", "rotasi"],
      question: `Sebuah roda dengan momen inersia $${I}\\,\\text{kg}\\cdot\\text{m}^2$ berputar dengan kecepatan sudut $${w}\\,\\text{rad/s}$. Besar momentum sudut roda tersebut adalah ...`,
      correct: `$${L}\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}$`,
      distractors: [`$${fmt(half(I * w * w))}\\text{ kg}\\cdot\\text{m}^2/\\text{s}$`, `$${I + w}\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}$`, `$${fmt(I * w * 2)}\\text{ kg}\\cdot\\text{m}^2/\\text{s}$`],
      explanation: `Momentum sudut $L = I\\omega = ${I} \\times ${w} = ${L}\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}$. Nilai $\\frac{1}{2}I\\omega^2$ adalah energi kinetik rotasi.`,
    };
  },

  "fluida-statis": (r, i) => {
    if (i === 1) {
      const h = randInt(r, 2, 20);
      const P = 1000 * G * h;
      return {
        difficulty: "mudah",
        tags: ["tekanan-hidrostatis", "fluida-statis", "kedalaman"],
        question: `Sebuah kolam berisi air dengan massa jenis $1000\\,\\text{kg/m}^3$. Jika $g = 10\\,\\text{m/s}^2$, tekanan hidrostatis pada kedalaman $${h}\\,\\text{m}$ adalah ...`,
        correct: `$${fmtInt(P)}\\,\\text{Pa}$`,
        distractors: [`$${fmtInt(1000 * h)}\\,\\text{Pa}$`, `$${fmtInt(P * 2)}\\,\\text{Pa}$`, `$${fmtInt(P / 2)}\\,\\text{Pa}$`],
        explanation: `Tekanan hidrostatis $P = \\rho g h = 1000 \\times 10 \\times ${h} = ${fmtInt(P)}\\,\\text{Pa}$.`,
      };
    }
    if (i === 2) {
      const h = randInt(r, 1, 10);
      const P = 100000 + 1000 * G * h;
      return {
        difficulty: "mudah",
        tags: ["tekanan-total", "tekanan-atmosfer", "fluida-statis"],
        question: `Sebuah titik berada $${h}\\,\\text{m}$ di bawah permukaan air ($\\rho = 1000\\,\\text{kg/m}^3$, $g = 10\\,\\text{m/s}^2$). Jika tekanan atmosfer $100.000\\,\\text{Pa}$, tekanan total di titik tersebut adalah ...`,
        correct: `$${fmtInt(P)}\\,\\text{Pa}$`,
        distractors: [`$${fmtInt(1000 * G * h)}\\,\\text{Pa}$`, `$${fmtInt(P * 2)}\\text{ Pa}$`, `$${fmtInt(100000 - 1000 * G * h)}\\text{ Pa}$`],
        explanation: `Tekanan total $P = P_0 + \\rho g h = 100.000 + (1000)(10)(${h}) = ${fmtInt(P)}\\,\\text{Pa}$. Tekanan atmosfer tetap diperhitungkan.`,
      };
    }
    if (i === 3) {
      const V = 0.001 * randInt(r, 1, 5);
      const Fa = 1000 * G * V;
      return {
        difficulty: "mudah",
        tags: ["hukum-archimedes", "gaya-apung", "volume"],
        question: `Sebuah balok bervolume $${fmt(V, 3)}\\,\\text{m}^3$ tercelup seluruhnya dalam air ($\\rho = 1000\\,\\text{kg/m}^3$). Jika $g = 10\\,\\text{m/s}^2$, gaya apung yang bekerja pada balok adalah ...`,
        correct: `$${fmt(Fa)}\\text{ N}$`,
        distractors: [`$${fmt(half(Fa))}\\text{ N}$`, `$${fmt(1000 * V)}\\text{ N}$`, `$${fmt(Fa * 2)}\\text{ N}$`],
        explanation: `Gaya apung $F_a = \\rho g V = 1000 \\times 10 \\times ${fmt(V, 3)} = ${fmt(Fa)}\\,\\text{N}$. Gaya ini tidak bergantung pada massa balok, melainkan pada volume zat cair yang dipindahkan.`,
      };
    }
    if (i === 4) {
      const frac = 0.1 * randInt(r, 4, 9);
      const rho = 1000 * frac;
      return {
        difficulty: "sedang",
        tags: ["hukum-archimedes", "terapung", "massa-jenis"],
        question: `Sebuah benda terapung di air ($\\rho = 1000\\,\\text{kg/m}^3$) dengan $${fmt(frac * 100, 0)}\\%$ volumenya tercelup. Massa jenis benda tersebut adalah ...`,
        correct: `$${fmtInt(rho)}\\,\\text{kg/m}^3$`,
        distractors: [`$${fmtInt(1000)}\\text{ kg/m}^3$`, `$${fmtInt(1000 * (1 - frac))}\\text{ kg/m}^3$`, `$${fmtInt(rho / 10)}\\text{ kg/m}^3$`],
        explanation: `Saat terapung, berat benda sama dengan gaya apung: $\\rho_b V g = \\rho_a (${fmt(frac, 1)}V)g$, sehingga $\\rho_b = ${fmt(frac, 1)} \\times 1000 = ${fmtInt(rho)}\\,\\text{kg/m}^3$.`,
      };
    }
    if (i === 5) {
      const A1 = randInt(r, 1, 4) * 10;
      const A2 = A1 * randInt(r, 5, 10);
      const F1 = randInt(r, 2, 10) * 10;
      const F2 = (F1 * A2) / A1;
      return {
        difficulty: "sedang",
        tags: ["hukum-pascal", "hidrolik", "tekanan"],
        question: `Sebuah dongkrak hidrolik memiliki penampang kecil $${A1}\\,\\text{cm}^2$ dan penampang besar $${A2}\\,\\text{cm}^2$. Jika gaya $${F1}\\,\\text{N}$ diberikan pada penampang kecil, gaya angkat pada penampang besar adalah ...`,
        correct: `$${fmtInt(F2)}\\,\\text{N}$`,
        distractors: [`$${fmtInt(F1)}\\text{ N}$`, `$${fmtInt((F1 * A1) / A2)}\\text{ N}$`, `$${fmtInt(F1 + A2)}\\text{ N}$`],
        explanation: `Hukum Pascal: $\\frac{F_1}{A_1} = \\frac{F_2}{A_2}$, sehingga $F_2 = F_1\\frac{A_2}{A_1} = ${F1} \\times \\frac{${A2}}{${A1}} = ${fmtInt(F2)}\\,\\text{N}$.`,
      };
    }
    if (i === 6) {
      const h = randInt(r, 2, 15);
      const P = 1000 * G * h;
      return {
        difficulty: "sedang",
        tags: ["tekanan-hidrostatis", "fluida-statis", "satuan"],
        question: `Seorang penyelam berada pada kedalaman $${h}\\,\\text{m}$ di dalam air ($\\rho = 1000\\,\\text{kg/m}^3$). Jika $g = 10\\,\\text{m/s}^2$, selisih tekanan antara titik tersebut dan permukaan air adalah ...`,
        correct: `$${fmtInt(P)}\\,\\text{Pa}$`,
        distractors: [`$${fmtInt(P / 2)}\\,\\text{Pa}$`, `$${fmtInt(P + 100000)}\\,\\text{Pa}$`, `$${fmtInt(1000 * h)}\\,\\text{Pa}$`],
        explanation: `Selisih tekanan terhadap permukaan adalah tekanan hidrostatis murni: $\\Delta P = \\rho g h = 1000(10)(${h}) = ${fmtInt(P)}\\,\\text{Pa}$.`,
      };
    }
    if (i === 7) {
      const frac = 0.1 * randInt(r, 5, 9);
      return {
        difficulty: "sulit",
        tags: ["hukum-archimedes", "terapung", "kesetimbangan"],
        question: `Sebuah balok kayu terapung di air ($\\rho = 1000\\,\\text{kg/m}^3$). Jika bagian balok yang berada di atas permukaan air adalah $${fmt((1 - frac) * 100, 0)}\\%$ dari volumenya, massa jenis kayu tersebut adalah ...`,
        correct: `$${fmtInt(1000 * frac)}\\,\\text{kg/m}^3$`,
        distractors: [`$${fmtInt(1000 * (1 - frac))}\\text{ kg/m}^3$`, `$${fmtInt(1000)}\\text{ kg/m}^3$`, `$${fmtInt(1000 * frac * 2)}\\text{ kg/m}^3$`],
        explanation: `Bagian yang tercelup adalah $${fmt(frac * 100, 0)}\\%$, sehingga $\\rho_{\\text{kayu}} = ${fmt(frac, 1)} \\times 1000 = ${fmtInt(1000 * frac)}\\,\\text{kg/m}^3$. Persentase di atas permukaan tidak dipakai langsung.`,
      };
    }
    if (i === 8) {
      const m = randInt(r, 2, 6);
      const V = 0.0005 * randInt(r, 2, 6);
      const w = m * G;
      const Fa = 1000 * G * V;
      const wa = w - Fa;
      return {
        difficulty: "sulit",
        tags: ["hukum-archimedes", "berat-semu", "fluida-statis"],
        question: `Sebuah benda bermassa $${m}\\,\\text{kg}$ dan bervolume $${fmt(V, 4)}\\,\\text{m}^3$ ditimbang di dalam air ($\\rho = 1000\\,\\text{kg/m}^3$, $g = 10\\,\\text{m/s}^2$). Berat benda saat berada di dalam air adalah ...`,
        correct: `$${fmt(wa)}\\text{ N}$`,
        distractors: [`$${fmt(w)}\\text{ N}$`, `$${fmt(w + Fa)}\\text{ N}$`, `$${fmt(Fa)}\\text{ N}$`],
        explanation: `Berat di udara $w = mg = ${w}\\,\\text{N}$, gaya apung $F_a = \\rho g V = ${fmt(Fa)}\\,\\text{N}$. Berat semu $= ${w} - ${fmt(Fa)} = ${fmt(wa)}\\,\\text{N}$.`,
      };
    }
    if (i === 9) {
      const h1 = randInt(r, 1, 4);
      const h2 = h1 + randInt(r, 2, 6);
      const dP = 1000 * G * (h2 - h1);
      return {
        difficulty: "sulit",
        tags: ["tekanan-hidrostatis", "selisih-tekanan", "fluida-statis"],
        question: `Dua titik berada pada kedalaman $${h1}\\,\\text{m}$ dan $${h2}\\,\\text{m}$ di dalam air ($\\rho = 1000\\,\\text{kg/m}^3$, $g = 10\\,\\text{m/s}^2$). Selisih tekanan hidrostatis kedua titik adalah ...`,
        correct: `$${fmtInt(dP)}\\,\\text{Pa}$`,
        distractors: [`$${fmtInt(1000 * G * (h2 + h1))}\\text{ Pa}$`, `$${fmtInt(dP / 2)}\\text{ Pa}$`, `$${fmtInt(1000 * (h2 - h1))}\\text{ Pa}$`],
        explanation: `Selisih kedalaman $= ${h2} - ${h1} = ${h2 - h1}\\,\\text{m}$. Maka $\\Delta P = \\rho g \\Delta h = 1000(10)(${h2 - h1}) = ${fmtInt(dP)}\\,\\text{Pa}$.`,
      };
    }
    const V = 0.001 * randInt(r, 1, 4);
    const Fa = 800 * G * V;
    return {
      difficulty: "sulit",
      tags: ["hukum-archimedes", "massa-jenis", "gaya-apung"],
      question: `Sebuah benda bervolume $${fmt(V, 3)}\\,\\text{m}^3$ tercelup seluruhnya dalam minyak bermassa jenis $800\\,\\text{kg/m}^3$. Jika $g = 10\\,\\text{m/s}^2$, gaya apung yang dialami benda adalah ...`,
      correct: `$${fmt(Fa)}\\text{ N}$`,
      distractors: [`$${fmt(1000 * G * V)}\\text{ N}$`, `$${fmt(half(Fa))}\\text{ N}$`, `$${fmt(800 * V)}\\text{ N}$`],
      explanation: `Gaya apung bergantung pada massa jenis fluida: $F_a = \\rho g V = 800(10)(${fmt(V, 3)}) = ${fmt(Fa)}\\,\\text{N}$. Nilai $${fmt(1000 * G * V)}\\,\\text{N}$ akan berlaku jika fluidanya air.`,
    };
  },

  "fluida-dinamis": (r, i) => {
    if (i === 1) {
      const A1 = randInt(r, 2, 6) * 10;
      const A2 = A1 / 2;
      const v1 = randInt(r, 2, 6);
      const v2 = (A1 * v1) / A2;
      return {
        difficulty: "mudah",
        tags: ["kontinuitas", "debit", "fluida-dinamis"],
        question: `Air mengalir melalui pipa dengan penampang $${A1}\\,\\text{cm}^2$ pada kelajuan $${v1}\\,\\text{m/s}$. Jika pipa menyempit menjadi $${fmt(A2, 0)}\\text{ cm}^2$, kelajuan air pada bagian sempit adalah ...`,
        correct: `$${fmt(v2)}\\text{ m/s}$`,
        distractors: [`$${v1}\\,\\text{m/s}$`, `$${fmt(v1 / 2)}\\text{ m/s}$`, `$${fmt(v2 * 2)}\\text{ m/s}$`],
        explanation: `Persamaan kontinuitas $A_1v_1 = A_2v_2$, sehingga $v_2 = v_1\\frac{A_1}{A_2} = ${v1} \\times \\frac{${A1}}{${fmt(A2, 0)}} = ${fmt(v2)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 2) {
      const k = randInt(r, 1, 3);
      const h = 5 * k * k;
      const v = 10 * k;
      return {
        difficulty: "mudah",
        tags: ["torricelli", "bernoulli", "fluida-dinamis"],
        question: `Sebuah tangki berlubang pada dindingnya memiliki permukaan air $${h}\\,\\text{m}$ di atas lubang. Jika $g = 10\\,\\text{m/s}^2$, kelajuan air yang keluar dari lubang adalah ...`,
        correct: `$${v}\\,\\text{m/s}$`,
        distractors: [`$${fmt(Math.sqrt(G * h))}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`],
        explanation: `Menurut teorema Torricelli, $v = \\sqrt{2gh} = \\sqrt{2(10)(${h})} = ${v}\\,\\text{m/s}$, sama dengan kecepatan benda jatuh bebas dari ketinggian $${h}\\,\\text{m}$.`,
      };
    }
    if (i === 3) {
      const A = randInt(r, 2, 10) * 0.001;
      const v = randInt(r, 2, 6);
      const Q = A * v;
      return {
        difficulty: "mudah",
        tags: ["debit", "kontinuitas", "fluida-dinamis"],
        question: `Air mengalir melalui pipa berpenampang $${fmt(A, 3)}\\,\\text{m}^2$ dengan kelajuan $${v}\\,\\text{m/s}$. Debit aliran air tersebut adalah ...`,
        correct: `$${fmt(Q, 4)}\\text{ m}^3/\\text{s}$`,
        distractors: [`$${fmt(A / v, 5)}\\text{ m}^3/\\text{s}$`, `$${fmt(Q * 2, 4)}\\text{ m}^3/\\text{s}$`, `$${fmt(A + v, 4)}\\text{ m}^3/\\text{s}$`],
        explanation: `Debit $Q = A v = ${fmt(A, 3)} \\times ${v} = ${fmt(Q, 4)}\\,\\text{m}^3/\\text{s}$.`,
      };
    }
    if (i === 4) {
      const v1 = randInt(r, 2, 4);
      const v2 = v1 * 2;
      const dP = 500 * (v2 * v2 - v1 * v1);
      return {
        difficulty: "sedang",
        tags: ["bernoulli", "tekanan", "fluida-dinamis"],
        question: `Air ($\\rho = 1000\\,\\text{kg/m}^3$) mengalir mendatar dalam pipa. Pada bagian yang kelajuannya $${v1}\\,\\text{m/s}$, tekanan air lebih besar $${fmtInt(dP)}\\,\\text{Pa}$ daripada bagian yang kelajuannya $${v2}\\,\\text{m/s}$. Selisih tekanan ini sesuai dengan ...`,
        correct: `$${fmtInt(500 * (v2 * v2 - v1 * v1))}\\,\\text{Pa}$`,
        distractors: [`$${fmtInt(1000 * (v2 - v1))}\\text{ Pa}$`, `$${fmtInt(1000 * (v2 + v1))}\\text{ Pa}$`, `$${fmtInt(500 * (v2 + v1))}\\text{ Pa}$`],
        explanation: `Dari Bernoulli untuk pipa mendatar: $P_1 - P_2 = \\frac{1}{2}\\rho(v_2^2-v_1^2) = 500(${v2}^2-${v1}^2) = ${fmtInt(dP)}\\,\\text{Pa}$.`,
      };
    }
    if (i === 5) {
      const d1 = randInt(r, 2, 4);
      const v1 = randInt(r, 1, 3);
      const v2 = v1 * 4;
      return {
        difficulty: "sedang",
        tags: ["kontinuitas", "diameter", "fluida-dinamis"],
        question: `Air mengalir dalam pipa berdiameter $${d1}\\,\\text{cm}$ dengan kelajuan $${v1}\\,\\text{m/s}$. Pada bagian pipa yang diameternya setengah dari diameter semula, kelajuan air menjadi ...`,
        correct: `$${v2}\\,\\text{m/s}$`,
        distractors: [`$${v1 * 2}\\,\\text{m/s}$`, `$${fmt(v1 / 2)}\\text{ m/s}$`, `$${v1}\\,\\text{m/s}$`],
        explanation: `Luas sebanding dengan kuadrat diameter, sehingga $A_2 = \\frac{1}{4}A_1$. Dari $A_1v_1 = A_2v_2$ diperoleh $v_2 = 4v_1 = ${v2}\\,\\text{m/s}$.`,
      };
    }
    if (i === 6) {
      const Q = randInt(r, 1, 5) * 0.002;
      const V = randInt(r, 2, 10) * 0.01;
      const t = V / Q;
      return {
        difficulty: "sedang",
        tags: ["debit", "waktu-pengisian", "fluida-dinamis"],
        question: `Sebuah keran memiliki debit $${fmt(Q, 3)}\\,\\text{m}^3/\\text{s}$. Waktu yang diperlukan untuk mengisi bak bervolume $${fmt(V, 2)}\\,\\text{m}^3$ adalah ...`,
        correct: `$${fmt(t)}\\text{ s}$`,
        distractors: [`$${fmt(Q / V, 4)}\\text{ s}$`, `$${fmt(t * 2)}\\text{ s}$`, `$${fmt(V)}\\text{ s}$`],
        explanation: `Debit adalah volume per waktu, $Q = \\frac{V}{t}$, sehingga $t = \\frac{V}{Q} = \\frac{${fmt(V, 2)}}{${fmt(Q, 3)}} = ${fmt(t)}\\,\\text{s}$.`,
      };
    }
    if (i === 7) {
      const v1 = randInt(r, 1, 3);
      const v2 = v1 * 3;
      const dP = 500 * (v2 * v2 - v1 * v1);
      return {
        difficulty: "sulit",
        tags: ["bernoulli", "pipa-mendatar", "tekanan"],
        question: `Air ($\\rho = 1000\\,\\text{kg/m}^3$) mengalir mendatar dari pipa lebar dengan kelajuan $${v1}\\,\\text{m/s}$ ke pipa sempit dengan kelajuan $${v2}\\,\\text{m/s}$. Penurunan tekanan air antara kedua bagian adalah ...`,
        correct: `$${fmtInt(dP)}\\,\\text{Pa}$`,
        distractors: [`$${fmtInt(2 * dP)}\\,\\text{Pa}$`, `$${fmtInt(half(dP))}\\,\\text{Pa}$`, `$${fmtInt(dP / 4)}\\,\\text{Pa}$`],
        explanation: `$P_1 + \\frac{1}{2}\\rho v_1^2 = P_2 + \\frac{1}{2}\\rho v_2^2$, sehingga $P_1 - P_2 = \\frac{1}{2}(1000)(${v2}^2 - ${v1}^2) = ${fmtInt(dP)}\\,\\text{Pa}$.`,
      };
    }
    if (i === 8) {
      const h = randInt(r, 2, 8) * 5;
      const v = Math.sqrt(2 * G * h);
      return {
        difficulty: "sulit",
        tags: ["torricelli", "jarak-horizontal", "fluida-dinamis"],
        question: `Sebuah tangki berisi air setinggi $${h}\\,\\text{m}$ dari dasar. Sebuah lubang kecil dibuat pada dinding tepat di dasar tangki. Jika $g = 10\\,\\text{m/s}^2$, kelajuan air keluar dari lubang adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`, `$${fmt(v / 4)}\\text{ m/s}$`],
        explanation: `Dengan teorema Torricelli, $v = \\sqrt{2gh} = \\sqrt{2(10)(${h})} = ${fmt(v)}\\,\\text{m/s}$. Tinggi permukaan air diukur dari lubang.`,
      };
    }
    if (i === 9) {
      const A = randInt(r, 1, 5) * 0.0001;
      const h = randInt(r, 1, 4) * 5;
      const v = Math.sqrt(2 * G * h);
      const Q = A * v;
      return {
        difficulty: "sulit",
        tags: ["debit", "torricelli", "fluida-dinamis"],
        question: `Sebuah lubang berpenampang $${fmt(A, 4)}\\,\\text{m}^2$ berada $${h}\\,\\text{m}$ di bawah permukaan air. Jika $g = 10\\,\\text{m/s}^2$, debit air yang keluar dari lubang adalah ...`,
        correct: `$${fmt(Q, 5)}\\text{ m}^3/\\text{s}$`,
        distractors: [`$${fmt(A * G * h, 5)}\\text{ m}^3/\\text{s}$`, `$${fmt(half(Q), 5)}\\text{ m}^3/\\text{s}$`, `$${fmt(Q * 2, 5)}\\text{ m}^3/\\text{s}$`],
        explanation: `Kelajuan keluar $v = \\sqrt{2gh} = ${fmt(v)}\\,\\text{m/s}$, sehingga $Q = Av = ${fmt(A, 4)} \\times ${fmt(v)} = ${fmt(Q, 5)}\\,\\text{m}^3/\\text{s}$.`,
      };
    }
    const A1 = randInt(r, 4, 8) * 10;
    const v1 = randInt(r, 2, 5);
    const v2 = v1 + randInt(r, 2, 4);
    const A2 = (A1 * v1) / v2;
    return {
      difficulty: "sulit",
      tags: ["kontinuitas", "penampang", "fluida-dinamis"],
      question: `Air mengalir dari pipa berpenampang $${A1}\\,\\text{cm}^2$ dengan kelajuan $${v1}\\,\\text{m/s}$ menuju bagian pipa yang kelajuannya $${v2}\\,\\text{m/s}$. Penampang bagian pipa tersebut adalah ...`,
      correct: `$${fmt(A2)}\\text{ cm}^2$`,
      distractors: [`$${fmt((A1 * v2) / v1)}\\text{ cm}^2$`, `$${A1}\\,\\text{cm}^2$`, `$${fmt(half(A2))}\\text{ cm}^2$`],
      explanation: `Dari $A_1v_1 = A_2v_2$ diperoleh $A_2 = \\frac{A_1v_1}{v_2} = \\frac{${A1}(${v1})}{${v2}} = ${fmt(A2)}\\,\\text{cm}^2$.`,
    };
  },
  kalor: (r, i) => {
    if (i === 1) {
      const m = 0.5 * randInt(r, 2, 8);
      const dT = randInt(r, 2, 8) * 5;
      const Q = m * 4200 * dT;
      return {
        difficulty: "mudah",
        tags: ["kalor", "kalor-jenis", "suhu"],
        question: `Berapa kalor yang diperlukan untuk memanaskan $${fmt(m, 1)}\\,\\text{kg}$ air dari suhu awal hingga suhunya naik $${dT}\\,^{\\circ}\\text{C}$? Kalor jenis air $4200\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$.`,
        correct: `$${fmtInt(Q)}\\,\\text{J}$`,
        distractors: [`$${fmtInt(m * 4200)}\\text{ J}$`, `$${fmtInt(Q * 2)}\\text{ J}$`, `$${fmtInt(m * dT)}\\text{ J}$`],
        explanation: `Kalor $Q = mc\\Delta T = ${fmt(m, 1)}(4200)(${dT}) = ${fmtInt(Q)}\\,\\text{J}$. Kenaikan suhu dipakai, bukan suhu akhirnya.`,
      };
    }
    if (i === 2) {
      const m = 0.5 * randInt(r, 1, 4);
      const Q = m * 336000;
      return {
        difficulty: "mudah",
        tags: ["kalor-laten", "melebur", "es"],
        question: `Berapa kalor yang diperlukan untuk meleburkan $${fmt(m, 1)}\\,\\text{kg}$ es pada $0\\,^{\\circ}\\text{C}$ menjadi air pada $0\\,^{\\circ}\\text{C}$? Kalor lebur es $336.000\\,\\text{J/kg}$.`,
        correct: `$${fmtInt(Q)}\\,\\text{J}$`,
        distractors: [`$${fmtInt(m * 4200)}\\text{ J}$`, `$${fmtInt(Q * 2)}\\text{ J}$`, `$${fmtInt(Q / 2)}\\text{ J}$`],
        explanation: `Pada proses melebur suhu tidak berubah, sehingga $Q = mL = ${fmt(m, 1)}(336.000) = ${fmtInt(Q)}\\,\\text{J}$. Kalor jenis tidak digunakan di sini.`,
      };
    }
    if (i === 3) {
      const m1 = randInt(r, 1, 3);
      const m2 = 3 * m1;
      const T1 = 80;
      const T2 = 20;
      const Tc = (m1 * T1 + m2 * T2) / (m1 + m2);
      return {
        difficulty: "mudah",
        tags: ["kalor", "campuran", "kesetimbangan-termal"],
        question: `Air bermassa $${m1}\\,\\text{kg}$ bersuhu $80\\,^{\\circ}\\text{C}$ dicampur dengan air bermassa $${m2}\\,\\text{kg}$ bersuhu $20\\,^{\\circ}\\text{C}$ dalam wadah tanpa kehilangan kalor. Suhu campuran akhirnya adalah ...`,
        correct: `$${fmt(Tc)}\\,^{\\circ}\\text{C}$`,
        distractors: [`$50\\,^{\\circ}\\text{C}$`, `$${fmt((T1 + T2) / 2 + 10)}\\,^{\\circ}\\text{C}$`, `$${fmt(T2)}\\text{ }^{\\circ}\\text{C}$`],
        explanation: `Karena zatnya sama, $m_1c(80-T) = m_2c(T-20)$. Dengan $m_1 = ${m1}\\,\\text{kg}$ dan $m_2 = ${m2}\\,\\text{kg}$: $${m1}(80-T) = ${m2}(T-20)$, sehingga $T = \\frac{${m1}(80)+${m2}(20)}{${m1 + m2}} = ${fmt(Tc)}\\,^{\\circ}\\text{C}$.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 2, 6) * 0.5;
      const dT = randInt(r, 2, 6) * 10;
      const c = 900;
      const Q = m * c * dT;
      return {
        difficulty: "sedang",
        tags: ["kalor-jenis", "logam", "kalor"],
        question: `Sebuah logam bermassa $${fmt(m, 1)}\\,\\text{kg}$ menyerap kalor $${fmtInt(Q)}\\,\\text{J}$ sehingga suhunya naik $${dT}\\,^{\\circ}\\text{C}$. Kalor jenis logam tersebut adalah ...`,
        correct: `$${fmtInt(c)}\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$`,
        distractors: [`$${fmtInt(Q / (m * dT) * 2)}\\text{ J/(kg}\\cdot{}^{\\circ}\\text{C)}$`, `$${fmtInt(Q / dT)}\\text{ J/(kg}\\cdot{}^{\\circ}\\text{C)}$`, `$${fmtInt(c / 2)}\\text{ J/(kg}\\cdot{}^{\\circ}\\text{C)}$`],
        explanation: `Dari $Q = mc\\Delta T$ diperoleh $c = \\frac{Q}{m\\Delta T} = \\frac{${fmtInt(Q)}}{${fmt(m, 1)}(${dT})} = ${fmtInt(c)}\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$.`,
      };
    }
    if (i === 5) {
      const m = randInt(r, 2, 8) * 0.5;
      const Q = randInt(r, 2, 6) * 21000;
      const dT = Q / (m * 4200);
      return {
        difficulty: "sedang",
        tags: ["kalor", "kenaikan-suhu", "kalor-jenis"],
        question: `Air bermassa $${fmt(m, 1)}\\,\\text{kg}$ menyerap kalor $${fmtInt(Q)}\\,\\text{J}$. Jika kalor jenis air $4200\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$, kenaikan suhu air adalah ...`,
        correct: `$${fmt(dT, 1)}\\,^{\\circ}\\text{C}$`,
        distractors: [`$${fmt(dT * 2, 1)}\\,^{\\circ}\\text{C}$`, `$${fmt(dT * 3, 1)}\\,^{\\circ}\\text{C}$`, `$${fmt(dT / 2, 1)}\\,^{\\circ}\\text{C}$`],
        explanation: `$\\Delta T = \\frac{Q}{mc} = \\frac{${fmtInt(Q)}}{${fmt(m, 1)}(4200)} = ${fmt(dT, 1)}\\,^{\\circ}\\text{C}$.`,
      };
    }
    if (i === 6) {
      const m = 0.5 * randInt(r, 2, 6);
      const Q1 = m * 2100 * 10;
      const Q2 = m * 336000;
      return {
        difficulty: "sedang",
        tags: ["kalor-laten", "es", "kalor-total"],
        question: `Es bermassa $${fmt(m, 1)}\\,\\text{kg}$ bersuhu $-10\\,^{\\circ}\\text{C}$ dipanaskan hingga seluruhnya melebur menjadi air $0\\,^{\\circ}\\text{C}$. Jika kalor jenis es $2100\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$ dan kalor lebur es $336.000\\,\\text{J/kg}$, kalor total yang diperlukan adalah ...`,
        correct: `$${fmtInt(Q1 + Q2)}\\,\\text{J}$`,
        distractors: [`$${fmtInt(Q2)}\\text{ J}$`, `$${fmtInt(Q1)}\\text{ J}$`, `$${fmtInt((Q1 + Q2) * 2)}\\text{ J}$`],
        explanation: `Kalor menaikkan suhu es: $Q_1 = mc\\Delta T = ${fmt(m, 1)}(2100)(10) = ${fmtInt(Q1)}\\,\\text{J}$. Kalor melebur: $Q_2 = mL = ${fmt(m, 1)}(336.000) = ${fmtInt(Q2)}\\,\\text{J}$. Total $= ${fmtInt(Q1 + Q2)}\\,\\text{J}$.`,
      };
    }
    if (i === 7) {
      const mw = 0.5;
      const dTw = 8;
      const mm = 0.4;
      const Tm = 90;
      const Tw = 20;
      const c = (mw * 4200 * dTw) / (mm * (Tm - Tw));
      return {
        difficulty: "sulit",
        tags: ["kalorimeter", "kalor-jenis", "asas-black"],
        question: `Logam bermassa $${fmt(mm, 1)}\\,\\text{kg}$ bersuhu $${Tm}\\,^{\\circ}\\text{C}$ dimasukkan ke dalam $${fmt(mw, 1)}\\,\\text{kg}$ air bersuhu $${Tw}\\,^{\\circ}\\text{C}$. Suhu akhir campuran $${Tw + dTw}\\,^{\\circ}\\text{C}$. Jika kalor jenis air $4200\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$, kalor jenis logam tersebut adalah ...`,
        correct: `$${fmtInt(c)}\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$`,
        distractors: [`$${fmtInt(c * 2)}\\text{ J/(kg}\\cdot{}^{\\circ}\\text{C)}$`, `$${fmtInt(4200)}\\text{ J/(kg}\\cdot{}^{\\circ}\\text{C)}$`, `$${fmtInt(c / 2)}\\text{ J/(kg}\\cdot{}^{\\circ}\\text{C)}$`],
        explanation: `Asas Black: $Q_{\\text{lepas}} = Q_{\\text{terima}}$, yaitu $m_m c_m (${Tm}-${Tw + dTw}) = m_w c_w (${dTw})$. Maka $c_m = \\frac{${fmt(mw, 1)}(4200)(${dTw})}{${fmt(mm, 1)}(${Tm - Tw - dTw})} = ${fmtInt(c)}\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$.`,
      };
    }
    if (i === 8) {
      const m = 0.5 * randInt(r, 1, 4);
      const Q = m * 2260000;
      return {
        difficulty: "sulit",
        tags: ["kalor-uap", "mendidih", "kalor-laten"],
        question: `Air bermassa $${fmt(m, 1)}\\,\\text{kg}$ pada suhu $100\\,^{\\circ}\\text{C}$ diuapkan seluruhnya menjadi uap pada suhu yang sama. Jika kalor uap air $2.260.000\\,\\text{J/kg}$, kalor yang diperlukan adalah ...`,
        correct: `$${fmtInt(Q)}\\,\\text{J}$`,
        distractors: [`$${fmtInt(m * 4200)}\\text{ J}$`, `$${fmtInt(Q / 2)}\\text{ J}$`, `$${fmtInt(Q * 2)}\\text{ J}$`],
        explanation: `Proses mendidih berlangsung pada suhu tetap, sehingga $Q = mL_v = ${fmt(m, 1)}(2.260.000) = ${fmtInt(Q)}\\,\\text{J}$.`,
      };
    }
    if (i === 9) {
      const m = 0.5 * randInt(r, 2, 6);
      const dT = randInt(r, 2, 6) * 10;
      const Q = m * 4200 * dT;
      const P = randInt(r, 2, 8) * 100;
      const t = Q / P;
      return {
        difficulty: "sulit",
        tags: ["kalor", "daya", "waktu-pemanasan"],
        question: `Air bermassa $${fmt(m, 1)}\\,\\text{kg}$ dipanaskan dengan pemanas berdaya $${P}\\,\\text{W}$ hingga suhunya naik $${dT}\\,^{\\circ}\\text{C}$. Jika kalor jenis air $4200\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$ dan seluruh daya menjadi kalor, waktu pemanasan adalah ...`,
        correct: `$${fmt(t)}\\text{ s}$`,
        distractors: [`$${fmtInt(Q)}\\text{ s}$`, `$${fmt(t * 2)}\\text{ s}$`, `$${fmt(t / 2)}\\text{ s}$`],
        explanation: `Kalor yang dibutuhkan $Q = mc\\Delta T = ${fmt(m, 1)}(4200)(${dT}) = ${fmtInt(Q)}\\,\\text{J}$. Karena $P = \\frac{Q}{t}$, maka $t = \\frac{${fmtInt(Q)}}{${P}} = ${fmt(t)}\\,\\text{s}$.`,
      };
    }
    const m = 0.5 * randInt(r, 2, 6);
    const dT = randInt(r, 2, 4) * 10;
    const Q = m * 4200 * dT;
    return {
      difficulty: "sulit",
      tags: ["kalor", "perbandingan", "kalor-jenis"],
      question: `Dua zat bermassa sama dipanaskan dengan kalor yang sama. Zat A memiliki kalor jenis $4200\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$ dan zat B $2100\\,\\text{J/(kg}\\cdot{}^{\\circ}\\text{C)}$. Jika zat A mengalami kenaikan suhu $${dT}\\,^{\\circ}\\text{C}$, kenaikan suhu zat B adalah ...`,
      correct: `$${dT * 2}\\,^{\\circ}\\text{C}$`,
      distractors: [`$${dT}\\,^{\\circ}\\text{C}$`, `$${fmt(dT / 2)}\\,^{\\circ}\\text{C}$`, `$${dT * 4}\\,^{\\circ}\\text{C}$`],
      explanation: `Karena $Q$ dan $m$ sama, $c_A\\Delta T_A = c_B\\Delta T_B$, sehingga $\\Delta T_B = \\Delta T_A\\frac{c_A}{c_B} = ${dT} \\times \\frac{4200}{2100} = ${dT * 2}\\,^{\\circ}\\text{C}$. Kalor jenis lebih kecil berarti kenaikan suhu lebih besar.`,
    };
  },

  "gas-ideal": (r, i) => {
    if (i === 1) {
      const P1 = randInt(r, 2, 6);
      const V1 = randInt(r, 2, 8);
      const V2 = V1 / 2;
      const P2 = (P1 * V1) / V2;
      return {
        difficulty: "mudah",
        tags: ["gas-ideal", "isotermal", "hukum-boyle"],
        question: `Gas ideal pada suhu tetap memiliki tekanan $${P1}\\,\\text{atm}$ dan volume $${V1}\\,\\text{L}$. Jika volumenya diperkecil menjadi $${fmt(V2, 1)}\\,\\text{L}$, tekanannya menjadi ...`,
        correct: `$${P2}\\,\\text{atm}$`,
        distractors: [`$${P1}\\,\\text{atm}$`, `$${fmt(P1 / 2)}\\text{ atm}$`, `$${fmt(P2 * 2)}\\text{ atm}$`],
        explanation: `Pada suhu tetap berlaku $P_1V_1 = P_2V_2$, sehingga $P_2 = \\frac{${P1}(${V1})}{${fmt(V2, 1)}} = ${P2}\\,\\text{atm}$. Volume diperkecil membuat tekanan naik.`,
      };
    }
    if (i === 2) {
      const V1 = randInt(r, 2, 6);
      const T1 = randInt(r, 2, 4) * 100;
      const T2 = T1 / 2;
      const V2 = (V1 * T2) / T1;
      return {
        difficulty: "mudah",
        tags: ["gas-ideal", "isobarik", "hukum-charles"],
        question: `Gas ideal pada tekanan tetap memiliki volume $${V1}\\,\\text{L}$ dan suhu $${T1}\\,\\text{K}$. Jika suhunya diturunkan menjadi $${T2}\\,\\text{K}$, volumenya menjadi ...`,
        correct: `$${fmt(V2, 1)}\\,\\text{L}$`,
        distractors: [`$${V1 * 2}\\,\\text{L}$`, `$${V1}\\,\\text{L}$`, `$${fmt(V1 / 4, 1)}\\text{ L}$`],
        explanation: `Pada tekanan tetap, $\\frac{V_1}{T_1} = \\frac{V_2}{T_2}$, sehingga $V_2 = V_1\\frac{T_2}{T_1} = ${V1} \\times \\frac{${T2}}{${T1}} = ${fmt(V2, 1)}\\,\\text{L}$.`,
      };
    }
    if (i === 3) {
      const P1 = randInt(r, 2, 6);
      const T1 = randInt(r, 2, 4) * 100;
      const T2 = T1 + 100;
      const P2 = (P1 * T2) / T1;
      return {
        difficulty: "mudah",
        tags: ["gas-ideal", "isokhorik", "hukum-gay-lussac"],
        question: `Gas ideal dalam wadah bervolume tetap memiliki tekanan $${P1}\\,\\text{atm}$ pada suhu $${T1}\\,\\text{K}$. Jika suhu dinaikkan menjadi $${T2}\\,\\text{K}$, tekanannya menjadi ...`,
        correct: `$${fmt(P2)}\\text{ atm}$`,
        distractors: [`$${P1}\\,\\text{atm}$`, `$${fmt(P1 / 2)}\\text{ atm}$`, `$${fmt(P1 * (T1 / T2))}\\text{ atm}$`],
        explanation: `Pada volume tetap, $\\frac{P_1}{T_1} = \\frac{P_2}{T_2}$, sehingga $P_2 = P_1\\frac{T_2}{T_1} = ${P1} \\times \\frac{${T2}}{${T1}} = ${fmt(P2)}\\,\\text{atm}$.`,
      };
    }
    if (i === 4) {
      const P1 = 2;
      const V1 = randInt(r, 2, 4);
      const T1 = 300;
      const T2 = 600;
      const V2 = V1 * 2;
      const P2 = (P1 * V1 * T2) / (T1 * V2);
      return {
        difficulty: "sedang",
        tags: ["gas-ideal", "gabungan", "tekanan"],
        question: `Gas ideal mula-mula bertekanan $${P1}\\,\\text{atm}$, volume $${V1}\\,\\text{L}$, dan suhu $${T1}\\,\\text{K}$. Gas kemudian dipanaskan hingga $${T2}\\,\\text{K}$ dan volumenya diubah menjadi $${V2}\\,\\text{L}$. Tekanan akhir gas adalah ...`,
        correct: `$${fmt(P2)}\\text{ atm}$`,
        distractors: [`$${fmt(P1 * 2)}\\text{ atm}$`, `$${fmt(P1 / 2)}\\text{ atm}$`, `$${fmt(P1 * 4)}\\text{ atm}$`],
        explanation: `Gunakan $\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}$: $P_2 = P_1\\frac{V_1}{V_2}\\frac{T_2}{T_1} = ${P1} \\times \\frac{${V1}}{${V2}} \\times \\frac{${T2}}{${T1}} = ${fmt(P2)}\\,\\text{atm}$.`,
      };
    }
    if (i === 5) {
      const n = randInt(r, 1, 4);
      const T = 300;
      const V = 0.1 * randInt(r, 1, 4);
      const P = (n * 8.31 * T) / V;
      return {
        difficulty: "sedang",
        tags: ["gas-ideal", "jumlah-mol", "persamaan-gas"],
        question: `Sebuah wadah bervolume $${fmt(V, 1)}\\,\\text{m}^3$ berisi gas ideal pada tekanan $${fmtInt(P)}\\,\\text{Pa}$ dan suhu $${T}\\,\\text{K}$. Jika $R = 8{,}31\\,\\text{J/(mol}\\cdot\\text{K)}$, jumlah mol gas tersebut adalah ...`,
        correct: `$${fmt(P * V / (8.31 * T))}\\,\\text{mol}$`,
        distractors: [`$${fmt((P * V) / T, 2)}\\text{ mol}$`, `$${fmt((P * V) / (8.31 * T) * 2)}\\text{ mol}$`, `$${fmt((P * V) / (8.31 * T * T), 4)}\\text{ mol}$`],
        explanation: `Dari $PV = nRT$ diperoleh $n = \\frac{PV}{RT} = \\frac{${fmtInt(P)}(${fmt(V, 1)})}{8{,}31(${T})} = ${fmt((P * V) / (8.31 * T))}\\,\\text{mol}$.`,
      };
    }
    if (i === 6) {
      const T = randInt(r, 2, 4) * 100;
      const M = 0.032;
      const rho = (100000 * M) / (8.31 * T);
      return {
        difficulty: "sedang",
        tags: ["gas-ideal", "massa-jenis", "massa-molar"],
        question: `Gas oksigen ($M = 0{,}032\\,\\text{kg/mol}$) berada pada tekanan $100.000\\,\\text{Pa}$ dan suhu $${T}\\,\\text{K}$. Jika $R = 8{,}31\\,\\text{J/(mol}\\cdot\\text{K)}$, massa jenis gas tersebut adalah ...`,
        correct: `$${fmt(rho, 2)}\\text{ kg/m}^3$`,
        distractors: [`$${fmt(rho * 2, 2)}\\text{ kg/m}^3$`, `$${fmt(rho / 2, 2)}\\text{ kg/m}^3$`, `$${fmt((8.31 * T) / (100000 * M), 4)}\\text{ kg/m}^3$`],
        explanation: `Dari $PV = nRT$ dengan $n = \\frac{m}{M}$ diperoleh $\\rho = \\frac{PM}{RT} = \\frac{100.000(0{,}032)}{8{,}31(${T})} = ${fmt(rho, 2)}\\,\\text{kg/m}^3$.`,
      };
    }
    if (i === 7) {
      const n = randInt(r, 1, 3) * 0.5;
      const N = n * 6.02;
      const exp = 23;
      const mant = N >= 10 ? N / 10 : N;
      const e = N >= 10 ? exp + 1 : exp;
      return {
        difficulty: "sedang",
        tags: ["gas-ideal", "jumlah-partikel", "bilangan-avogadro"],
        question: `Sebuah wadah berisi $${fmt(n, 1)}\\,\\text{mol}$ gas ideal. Jika bilangan Avogadro $6{,}02 \\times 10^{23}\\,\\text{partikel/mol}$, jumlah partikel gas tersebut adalah ...`,
        correct: `$${fmt(mant, 2)} \\times 10^{${e}}\\text{ partikel}$`,
        distractors: [`$${fmt(mant, 2)} \\times 10^{${e - 1}}\\text{ partikel}$`, `$${fmt(mant, 2)} \\times 10^{${e + 1}}\\text{ partikel}$`, `$${fmt(n, 1)} \\times 10^{${e}}\\text{ partikel}$`],
        explanation: `Jumlah partikel $N = nN_A = ${fmt(n, 1)} \\times 6{,}02 \\times 10^{23} = ${fmt(mant, 2)} \\times 10^{${e}}$ partikel.`,
      };
    }
    if (i === 8) {
      const T = randInt(r, 2, 5) * 100;
      const Ek = 1.5 * 1.38e-23 * T;
      const mant = Number((Ek / 1e-21).toFixed(2));
      return {
        difficulty: "sulit",
        tags: ["gas-ideal", "energi-kinetik", "teori-kinetik"],
        question: `Gas ideal monoatomik berada pada suhu $${T}\\,\\text{K}$. Jika konstanta Boltzmann $k = 1{,}38 \\times 10^{-23}\\,\\text{J/K}$, energi kinetik rata-rata tiap molekul adalah ...`,
        correct: `$${fmt(mant, 2)} \\times 10^{-21}\\,\\text{J}$`,
        distractors: [`$${fmt(mant * 2, 2)} \\times 10^{-21}\\,\\text{J}$`, `$${fmt(mant / 2, 2)} \\times 10^{-21}\\,\\text{J}$`, `$${fmt(mant, 2)} \\times 10^{-23}\\,\\text{J}$`],
        explanation: `Untuk gas monoatomik, $\\bar{E}_k = \\frac{3}{2}kT = 1{,}5(1{,}38 \\times 10^{-23})(${T}) = ${fmt(mant, 2)} \\times 10^{-21}\\,\\text{J}$.`,
      };
    }
    if (i === 9) {
      const P = randInt(r, 1, 4) * 100000;
      const dV = 0.002 * randInt(r, 1, 5);
      const W = P * dV;
      return {
        difficulty: "sulit",
        tags: ["gas-ideal", "usaha-gas", "isobarik"],
        question: `Gas ideal memuai pada tekanan tetap $${fmtInt(P)}\\,\\text{Pa}$ sehingga volumenya bertambah $${fmt(dV, 3)}\\,\\text{m}^3$. Usaha yang dilakukan gas tersebut adalah ...`,
        correct: `$${fmtInt(W)}\\,\\text{J}$`,
        distractors: [`$${fmtInt(W / 2)}\\text{ J}$`, `$${fmtInt(W * 2)}\\text{ J}$`, `$0\\,\\text{J}$`],
        explanation: `Pada tekanan tetap, $W = P\\Delta V = ${fmtInt(P)} \\times ${fmt(dV, 3)} = ${fmtInt(W)}\\,\\text{J}$. Gas memuai sehingga usaha bernilai positif.`,
      };
    }
    const P1 = 2;
    const V1 = 2;
    const T1 = 300;
    const P2 = 2;
    const V2 = 1;
    const T2 = (P2 * V2 * T1) / (P1 * V1);
    return {
      difficulty: "sulit",
      tags: ["gas-ideal", "suhu-akhir", "gabungan"],
      question: `Gas ideal bertekanan $${P1}\\,\\text{atm}$, volume $${V1}\\,\\text{L}$, dan suhu $${T1}\\,\\text{K}$ diubah ke tekanan $${P2}\\,\\text{atm}$ dengan volume $${V2}\\,\\text{L}$. Suhu akhir gas adalah ...`,
      correct: `$${T2}\\,\\text{K}$`,
      distractors: [`$${T1}\\,\\text{K}$`, `$${T1 * 2}\\,\\text{K}$`, `$${fmt(T1 * 1.5)}\\,\\text{K}$`],
      explanation: `Dari $\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}$ diperoleh $T_2 = T_1\\frac{P_2V_2}{P_1V_1} = ${T1} \\times \\frac{${P2}(${V2})}{${P1}(${V1})} = ${T2}\\,\\text{K}$.`,
    };
  },

  "getaran-harmonik": (r, i) => {
    const PI = 3.14;
    if (i === 1) {
      const n = randInt(r, 2, 8);
      const t = 2 * n;
      return {
        difficulty: "mudah",
        tags: ["getaran", "periode", "frekuensi"],
        question: `Sebuah bandul melakukan $${n}$ getaran penuh dalam waktu $${t}\\,\\text{s}$. Periode getaran bandul tersebut adalah ...`,
        correct: `$${fmt(t / n)}\\text{ s}$`,
        distractors: [`$${n * t}\\,\\text{s}$`, `$${fmt(n / t, 2)}\\text{ s}$`, `$${fmt(t / (2 * n), 2)}\\text{ s}$`],
        explanation: `Periode adalah waktu untuk satu getaran penuh: $T = \\frac{t}{n} = \\frac{${t}}{${n}} = ${fmt(t / n)}\\,\\text{s}$.`,
      };
    }
    if (i === 2) {
      const f = randInt(r, 2, 10);
      const T = 1 / f;
      return {
        difficulty: "mudah",
        tags: ["frekuensi", "periode", "getaran"],
        question: `Sebuah pegas bergetar dengan periode $${fmt(T, 3)}\\,\\text{s}$. Frekuensi getaran pegas tersebut adalah ...`,
        correct: `$${f}\\,\\text{Hz}$`,
        distractors: [`$${fmt(T, 3)}\\,\\text{Hz}$`, `$${f * 2}\\,\\text{Hz}$`, `$${fmt(f / 2, 1)}\\text{ Hz}$`],
        explanation: `Frekuensi adalah kebalikan periode: $f = \\frac{1}{T} = \\frac{1}{${fmt(T, 3)}} = ${f}\\,\\text{Hz}$.`,
      };
    }
    if (i === 3) {
      const f = randInt(r, 1, 5);
      const w = 2 * PI * f;
      return {
        difficulty: "mudah",
        tags: ["frekuensi-sudut", "getaran", "harmonik"],
        question: `Sebuah benda bergetar harmonik dengan frekuensi $${f}\\,\\text{Hz}$. Frekuensi sudut getaran tersebut adalah ...`,
        correct: `$${fmt(w)}\\text{ rad/s}$`,
        distractors: [`$${fmt(f)}\\text{ rad/s}$`, `$${fmt(PI * f)}\\text{ rad/s}$`, `$${fmt(w * 2)}\\text{ rad/s}$`],
        explanation: `Frekuensi sudut $\\omega = 2\\pi f = 2(3{,}14)(${f}) = ${fmt(w)}\\,\\text{rad/s}$.`,
      };
    }
    if (i === 4) {
      const m = randInt(r, 1, 4);
      const k = 4 * m;
      const T = 2 * PI * Math.sqrt(m / k);
      return {
        difficulty: "sedang",
        tags: ["periode-pegas", "konstanta-pegas", "getaran"],
        question: `Sebuah beban bermassa $${m}\\,\\text{kg}$ digantung pada pegas dengan konstanta $${k}\\,\\text{N/m}$. Periode getaran sistem pegas tersebut adalah ...`,
        correct: `$${fmt(T)}\\text{ s}$`,
        distractors: [`$${fmt(T * 2)}\\text{ s}$`, `$${fmt(T / 2)}\\text{ s}$`, `$${fmt(Math.sqrt(m / k), 2)}\\text{ s}$`],
        explanation: `Periode pegas $T = 2\\pi\\sqrt{\\frac{m}{k}} = 2(3{,}14)\\sqrt{\\frac{${m}}{${k}}} = 2(3{,}14)(0{,}5) = ${fmt(T)}\\,\\text{s}$.`,
      };
    }
    if (i === 5) {
      const k = randInt(r, 1, 4);
      const L = 2.5 * k * k;
      const T = 2 * PI * Math.sqrt(L / G);
      return {
        difficulty: "sedang",
        tags: ["periode-bandul", "bandul-sederhana", "getaran"],
        question: `Sebuah bandul sederhana memiliki panjang tali $${fmt(L, 1)}\\,\\text{m}$. Jika $g = 10\\,\\text{m/s}^2$, periode ayunan bandul tersebut adalah ...`,
        correct: `$${fmt(T)}\\text{ s}$`,
        distractors: [`$${fmt(T / 2)}\\text{ s}$`, `$${fmt(T * 2)}\\text{ s}$`, `$${fmt(Math.sqrt(L / G), 2)}\\text{ s}$`],
        explanation: `$T = 2\\pi\\sqrt{\\frac{L}{g}} = 2(3{,}14)\\sqrt{\\frac{${fmt(L, 1)}}{10}} = 2(3{,}14)(${fmt(Math.sqrt(L / G), 1)}) = ${fmt(T)}\\,\\text{s}$.`,
      };
    }
    if (i === 6) {
      const m = randInt(r, 1, 4);
      const T = PI;
      const k = (4 * PI * PI * m) / (T * T);
      return {
        difficulty: "sedang",
        tags: ["konstanta-pegas", "periode-pegas", "getaran"],
        question: `Sebuah beban bermassa $${m}\\,\\text{kg}$ pada pegas bergetar dengan periode $3{,}14\\,\\text{s}$. Konstanta pegas tersebut adalah ...`,
        correct: `$${fmt(k)}\\text{ N/m}$`,
        distractors: [`$${fmt(k / 2)}\\text{ N/m}$`, `$${fmt(k * 2)}\\text{ N/m}$`, `$${fmt(m * T, 2)}\\text{ N/m}$`],
        explanation: `Dari $T = 2\\pi\\sqrt{\\frac{m}{k}}$ diperoleh $k = \\frac{4\\pi^2 m}{T^2} = \\frac{4(3{,}14)^2(${m})}{(3{,}14)^2} = ${fmt(k)}\\,\\text{N/m}$.`,
      };
    }
    if (i === 7) {
      const A = 0.1 * randInt(r, 1, 5);
      const w = randInt(r, 2, 6);
      const v = w * A;
      return {
        difficulty: "sulit",
        tags: ["kecepatan-maksimum", "amplitudo", "harmonik"],
        question: `Sebuah benda bergetar harmonik dengan amplitudo $${fmt(A, 1)}\\,\\text{m}$ dan frekuensi sudut $${w}\\,\\text{rad/s}$. Kelajuan maksimum benda tersebut adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${fmt(A / w, 3)}\\text{ m/s}$`, `$${fmt(w * w * A)}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`],
        explanation: `Kelajuan maksimum terjadi saat benda melewati titik setimbang: $v_{\\max} = \\omega A = ${w} \\times ${fmt(A, 1)} = ${fmt(v)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 8) {
      const A = 0.1 * randInt(r, 1, 4);
      const w = randInt(r, 2, 5);
      const a = w * w * A;
      return {
        difficulty: "sulit",
        tags: ["percepatan-maksimum", "harmonik", "amplitudo"],
        question: `Sebuah benda bergetar harmonik dengan amplitudo $${fmt(A, 1)}\\,\\text{m}$ dan frekuensi sudut $${w}\\,\\text{rad/s}$. Percepatan maksimum benda tersebut adalah ...`,
        correct: `$${fmt(a)}\\text{ m/s}^2$`,
        distractors: [`$${fmt(w * A)}\\text{ m/s}^2$`, `$${fmt(half(a))}\\text{ m/s}^2$`, `$${fmt(a * 2)}\\text{ m/s}^2$`],
        explanation: `Percepatan maksimum terjadi di simpangan terjauh: $a_{\\max} = \\omega^2 A = ${w}^2(${fmt(A, 1)}) = ${fmt(a)}\\,\\text{m/s}^2$.`,
      };
    }
    if (i === 9) {
      const k = randInt(r, 2, 6) * 100;
      const A = 0.1 * randInt(r, 1, 3);
      const E = half(k * A * A);
      return {
        difficulty: "sulit",
        tags: ["energi-getaran", "amplitudo", "pegas"],
        question: `Sebuah pegas dengan konstanta $${k}\\,\\text{N/m}$ bergetar harmonik dengan amplitudo $${fmt(A, 1)}\\,\\text{m}$. Energi mekanik getaran tersebut adalah ...`,
        correct: `$${fmt(E)}\\text{ J}$`,
        distractors: [`$${fmt(k * A)}\\text{ J}$`, `$${fmt(E * 2)}\\text{ J}$`, `$${fmt(half(E))}\\text{ J}$`],
        explanation: `Energi mekanik getaran sama dengan energi potensial maksimum: $E = \\frac{1}{2}kA^2 = \\frac{1}{2}(${k})(${fmt(A, 1)})^2 = ${fmt(E)}\\,\\text{J}$.`,
      };
    }
    const k = randInt(r, 1, 3);
    const T = 2 * PI * k;
    const L = (G * T * T) / (4 * PI * PI);
    return {
      difficulty: "sulit",
      tags: ["bandul-sederhana", "panjang-tali", "periode"],
      question: `Sebuah bandul sederhana berayun dengan periode $${fmt(T)}\\text{ s}$. Jika $g = 10\\,\\text{m/s}^2$ dan $\\pi = 3{,}14$, panjang tali bandul tersebut adalah ...`,
      correct: `$${fmt(L)}\\text{ m}$`,
      distractors: [`$${fmt(L / 2)}\\text{ m}$`, `$${fmt(L * 2)}\\text{ m}$`, `$${fmt(L / 4)}\\text{ m}$`],
      explanation: `Dari $T = 2\\pi\\sqrt{\\frac{L}{g}}$ diperoleh $L = \\frac{gT^2}{4\\pi^2} = \\frac{10(${fmt(T)})^2}{4(3{,}14)^2} = ${fmt(L)}\\,\\text{m}$.`,
    };
  },
  "gelombang-bunyi": (r, i) => {
    if (i === 1) {
      const f = randInt(r, 2, 10) * 50;
      const lambda = randInt(r, 1, 4) * 0.5;
      const v = f * lambda;
      return {
        difficulty: "mudah",
        tags: ["gelombang", "cepat-rambat", "frekuensi"],
        question: `Sebuah gelombang memiliki frekuensi $${f}\\,\\text{Hz}$ dan panjang gelombang $${fmt(lambda, 1)}\\,\\text{m}$. Cepat rambat gelombang tersebut adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${fmt(f / lambda)}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`],
        explanation: `Cepat rambat gelombang $v = \\lambda f = ${fmt(lambda, 1)} \\times ${f} = ${fmt(v)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 2) {
      const v = 340;
      const lambda = randInt(r, 2, 10) * 0.5;
      const f = v / lambda;
      return {
        difficulty: "mudah",
        tags: ["bunyi", "frekuensi", "panjang-gelombang"],
        question: `Bunyi merambat di udara dengan kelajuan $340\\,\\text{m/s}$ dan panjang gelombang $${fmt(lambda, 1)}\\,\\text{m}$. Frekuensi bunyi tersebut adalah ...`,
        correct: `$${fmt(f)}\\text{ Hz}$`,
        distractors: [`$${fmt(v * lambda)}\\text{ Hz}$`, `$${fmt(half(f))}\\text{ Hz}$`, `$${fmt(f * 2)}\\text{ Hz}$`],
        explanation: `Dari $v = \\lambda f$ diperoleh $f = \\frac{v}{\\lambda} = \\frac{340}{${fmt(lambda, 1)}} = ${fmt(f)}\\,\\text{Hz}$.`,
      };
    }
    if (i === 3) {
      const f = randInt(r, 2, 10) * 50;
      const lambda = 340 / f;
      return {
        difficulty: "mudah",
        tags: ["bunyi", "panjang-gelombang", "frekuensi"],
        question: `Sebuah sumber bunyi berfrekuensi $${f}\\,\\text{Hz}$ merambat di udara dengan kelajuan $340\\,\\text{m/s}$. Panjang gelombang bunyi tersebut adalah ...`,
        correct: `$${fmt(lambda, 3)}\\text{ m}$`,
        distractors: [`$${fmt(f / 340, 3)}\\text{ m}$`, `$${fmt(lambda * 2, 3)}\\text{ m}$`, `$${fmt(half(lambda), 3)}\\text{ m}$`],
        explanation: `$\\lambda = \\frac{v}{f} = \\frac{340}{${f}} = ${fmt(lambda, 3)}\\,\\text{m}$. Frekuensi tinggi menghasilkan panjang gelombang pendek.`,
      };
    }
    if (i === 4) {
      const f = randInt(r, 2, 10) * 50;
      const T = 1 / f;
      return {
        difficulty: "mudah",
        tags: ["periode", "gelombang", "frekuensi"],
        question: `Sebuah gelombang bunyi memiliki frekuensi $${f}\\,\\text{Hz}$. Periode gelombang tersebut adalah ...`,
        correct: `$${fmt(T, 5)}\\text{ s}$`,
        distractors: [`$${f}\\,\\text{s}$`, `$${fmt(T * 2, 5)}\\text{ s}$`, `$${fmt(f / 340, 5)}\\text{ s}$`],
        explanation: `Periode adalah kebalikan frekuensi: $T = \\frac{1}{f} = \\frac{1}{${f}} = ${fmt(T, 5)}\\,\\text{s}$.`,
      };
    }
    if (i === 5) {
      const f = 680;
      const vo = randInt(r, 2, 4) * 10;
      const fp = (f * (340 + vo)) / 340;
      return {
        difficulty: "sedang",
        tags: ["efek-doppler", "bunyi", "frekuensi"],
        question: `Sebuah sumber bunyi diam memancarkan frekuensi $${f}\\,\\text{Hz}$. Pengamat bergerak mendekati sumber dengan kelajuan $${vo}\\,\\text{m/s}$. Jika kelajuan bunyi $340\\,\\text{m/s}$, frekuensi yang didengar pengamat adalah ...`,
        correct: `$${fmt(fp)}\\text{ Hz}$`,
        distractors: [`$${f}\\,\\text{Hz}$`, `$${fmt((f * (340 - vo)) / 340)}\\text{ Hz}$`, `$${fmt(fp * 2)}\\text{ Hz}$`],
        explanation: `Pengamat mendekati sumber diam: $f' = f\\frac{v+v_o}{v} = ${f} \\times \\frac{340+${vo}}{340} = ${fmt(fp)}\\,\\text{Hz}$. Mendekat membuat frekuensi terdengar lebih tinggi.`,
      };
    }
    if (i === 6) {
      const f = 680;
      const vo = randInt(r, 2, 4) * 10;
      const fp = (f * (340 - vo)) / 340;
      return {
        difficulty: "sedang",
        tags: ["efek-doppler", "bunyi", "menjauh"],
        question: `Sebuah sumber bunyi diam berfrekuensi $${f}\\,\\text{Hz}$. Pengamat menjauh dari sumber dengan kelajuan $${vo}\\,\\text{m/s}$. Jika cepat rambat bunyi $340\\,\\text{m/s}$, frekuensi yang terdengar adalah ...`,
        correct: `$${fmt(fp)}\\text{ Hz}$`,
        distractors: [`$${f}\\,\\text{Hz}$`, `$${fmt((f * (340 + vo)) / 340)}\\text{ Hz}$`, `$${fmt(half(fp))}\\text{ Hz}$`],
        explanation: `Pengamat menjauh dari sumber diam: $f' = f\\frac{v-v_o}{v} = ${f} \\times \\frac{340-${vo}}{340} = ${fmt(fp)}\\,\\text{Hz}$.`,
      };
    }
    if (i === 7) {
      const f = 600;
      const vs = randInt(r, 2, 4) * 20;
      const fp = (f * 340) / (340 - vs);
      return {
        difficulty: "sedang",
        tags: ["efek-doppler", "sumber-bergerak", "bunyi"],
        question: `Sebuah sirine berfrekuensi $${f}\\,\\text{Hz}$ bergerak mendekati pengamat yang diam dengan kelajuan $${vs}\\,\\text{m/s}$. Jika kelajuan bunyi $340\\,\\text{m/s}$, frekuensi yang didengar pengamat adalah ...`,
        correct: `$${fmt(fp)}\\text{ Hz}$`,
        distractors: [`$${f}\\,\\text{Hz}$`, `$${fmt((f * (340 - vs)) / 340)}\\text{ Hz}$`, `$${fmt(half(fp))}\\text{ Hz}$`],
        explanation: `Sumber mendekati pengamat diam: $f' = f\\frac{v}{v-v_s} = ${f} \\times \\frac{340}{340-${vs}} = ${fmt(fp)}\\,\\text{Hz}$. Penyebut mengecil sehingga frekuensi naik.`,
      };
    }
    if (i === 8) {
      const F = randInt(r, 2, 10) * 10;
      const mu = 0.01 * randInt(r, 1, 4);
      const v = Math.sqrt(F / mu);
      return {
        difficulty: "sulit",
        tags: ["gelombang-tali", "tegangan", "cepat-rambat"],
        question: `Sebuah tali dengan massa per satuan panjang $${fmt(mu, 2)}\\,\\text{kg/m}$ ditegangkan dengan gaya $${F}\\,\\text{N}$. Cepat rambat gelombang pada tali tersebut adalah ...`,
        correct: `$${fmt(v)}\\text{ m/s}$`,
        distractors: [`$${fmt(F / mu)}\\text{ m/s}$`, `$${fmt(half(v))}\\text{ m/s}$`, `$${fmt(v * 2)}\\text{ m/s}$`],
        explanation: `Cepat rambat gelombang transversal pada tali $v = \\sqrt{\\frac{F}{\\mu}} = \\sqrt{\\frac{${F}}{${fmt(mu, 2)}}} = ${fmt(v)}\\,\\text{m/s}$.`,
      };
    }
    if (i === 9) {
      const f1 = randInt(r, 40, 60) * 10;
      const beat = randInt(r, 2, 6);
      const f2 = f1 + beat;
      return {
        difficulty: "sulit",
        tags: ["pelayangan", "frekuensi", "bunyi"],
        question: `Dua sumber bunyi berfrekuensi $${f1}\\,\\text{Hz}$ dan $${f2}\\,\\text{Hz}$ dibunyikan bersamaan. Frekuensi pelayangan yang terdengar adalah ...`,
        correct: `$${beat}\\,\\text{Hz}$`,
        distractors: [`$${f1 + f2}\\,\\text{Hz}$`, `$${fmt((f1 + f2) / 2)}\\text{ Hz}$`, `$${beat * 2}\\,\\text{Hz}$`],
        explanation: `Pelayangan timbul dari selisih frekuensi: $f_{\\text{layangan}} = |f_1 - f_2| = |${f1} - ${f2}| = ${beat}\\,\\text{Hz}$.`,
      };
    }
    const f = 500;
    const vs = randInt(r, 2, 4) * 20;
    const fp = (f * 340) / (340 + vs);
    return {
      difficulty: "sulit",
      tags: ["efek-doppler", "sumber-menjauh", "frekuensi"],
      question: `Sebuah sumber bunyi berfrekuensi $${f}\\,\\text{Hz}$ bergerak menjauh dari pengamat diam dengan kelajuan $${vs}\\,\\text{m/s}$. Jika cepat rambat bunyi $340\\,\\text{m/s}$, frekuensi yang terdengar adalah ...`,
      correct: `$${fmt(fp)}\\text{ Hz}$`,
      distractors: [`$${f}\\,\\text{Hz}$`, `$${fmt((f * 340) / (340 - vs))}\\text{ Hz}$`, `$${fmt(half(fp))}\\text{ Hz}$`],
      explanation: `Sumber menjauh: $f' = f\\frac{v}{v+v_s} = ${f} \\times \\frac{340}{340+${vs}} = ${fmt(fp)}\\,\\text{Hz}$. Penyebut membesar sehingga frekuensi terdengar lebih rendah.`,
    };
  },

  "listrik-statis": (r, i) => {
    if (i === 1) {
      const q1 = randInt(r, 1, 5);
      const q2 = randInt(r, 1, 5);
      const rad = 0.1 * randInt(r, 1, 5);
      const F = (9e9 * q1 * q2 * 1e-12) / (rad * rad);
      return {
        difficulty: "mudah",
        tags: ["hukum-coulomb", "muatan", "gaya-listrik"],
        question: `Dua muatan titik $${q1}\\,\\mu\\text{C}$ dan $${q2}\\,\\mu\\text{C}$ terpisah sejauh $${fmt(rad, 1)}\\,\\text{m}$. Jika $k = 9 \\times 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2$, gaya Coulomb antara keduanya adalah ...`,
        correct: `$${fmt(F, 3)}\\text{ N}$`,
        distractors: [`$${fmt(F * 2, 3)}\\text{ N}$`, `$${fmt(F / 2, 3)}\\text{ N}$`, `$${fmt((9e9 * q1 * q2 * 1e-12) / rad, 3)}\\text{ N}$`],
        explanation: `$F = k\\frac{q_1q_2}{r^2} = 9 \\times 10^9 \\times \\frac{(${q1} \\times 10^{-6})(${q2} \\times 10^{-6})}{(${fmt(rad, 1)})^2} = ${fmt(F, 3)}\\,\\text{N}$.`,
      };
    }
    if (i === 2) {
      const q = randInt(r, 1, 6);
      const rad = 0.1 * randInt(r, 2, 6);
      const E = (9e9 * q * 1e-6) / (rad * rad);
      return {
        difficulty: "mudah",
        tags: ["medan-listrik", "muatan-titik", "kuat-medan"],
        question: `Sebuah muatan titik $${q}\\,\\mu\\text{C}$ berada di ruang hampa. Kuat medan listrik pada titik berjarak $${fmt(rad, 1)}\\,\\text{m}$ dari muatan tersebut adalah ...`,
        correct: `$${fmt(E)}\\text{ N/C}$`,
        distractors: [`$${fmt((9e9 * q * 1e-6) / rad)}\\text{ N/C}$`, `$${fmt(E * 2)}\\text{ N/C}$`, `$${fmt(half(E))}\\text{ N/C}$`],
        explanation: `$E = k\\frac{q}{r^2} = 9 \\times 10^9 \\times \\frac{${q} \\times 10^{-6}}{(${fmt(rad, 1)})^2} = ${fmt(E)}\\,\\text{N/C}$.`,
      };
    }
    if (i === 3) {
      const q = randInt(r, 1, 6);
      const rad = 0.1 * randInt(r, 2, 6);
      const V = (9e9 * q * 1e-6) / rad;
      return {
        difficulty: "mudah",
        tags: ["potensial-listrik", "muatan-titik", "volt"],
        question: `Potensial listrik pada titik berjarak $${fmt(rad, 1)}\\,\\text{m}$ dari muatan titik $${q}\\,\\mu\\text{C}$ adalah ...`,
        correct: `$${fmt(V)}\\text{ V}$`,
        distractors: [`$${fmt(V / 2)}\\text{ V}$`, `$${fmt(V * 2)}\\text{ V}$`, `$${fmt(V * 4)}\\text{ V}$`],
        explanation: `$V = k\\frac{q}{r} = 9 \\times 10^9 \\times \\frac{${q} \\times 10^{-6}}{${fmt(rad, 1)}} = ${fmt(V)}\\,\\text{V}$. Potensial berbanding $1/r$, bukan $1/r^2$.`,
      };
    }
    if (i === 4) {
      const C = randInt(r, 2, 10);
      const V = randInt(r, 2, 6) * 10;
      const Q = C * V * 1e-6;
      return {
        difficulty: "sedang",
        tags: ["kapasitor", "muatan", "kapasitansi"],
        question: `Sebuah kapasitor berkapasitansi $${C}\\,\\mu\\text{F}$ dihubungkan dengan sumber tegangan $${V}\\,\\text{V}$. Muatan yang tersimpan pada kapasitor adalah ...`,
        correct: `$${fmt(Q * 1e6)}\\text{ }\\mu\\text{C}$`,
        distractors: [`$${fmt(Q * 1e6 * 2)}\\text{ }\\mu\\text{C}$`, `$${fmt(C / V, 3)}\\text{ }\\mu\\text{C}$`, `$${fmt(C + V)}\\text{ }\\mu\\text{C}$`],
        explanation: `Muatan kapasitor $Q = CV = (${C} \\times 10^{-6})(${V}) = ${fmt(Q)} \\,\\text{C} = ${fmt(Q * 1e6)}\\,\\mu\\text{C}$.`,
      };
    }
    if (i === 5) {
      const C = randInt(r, 2, 10);
      const V = randInt(r, 2, 6) * 10;
      const E = half(C * 1e-6 * V * V);
      return {
        difficulty: "sedang",
        tags: ["energi-kapasitor", "kapasitansi", "energi-listrik"],
        question: `Kapasitor $${C}\\,\\mu\\text{F}$ bermuatan penuh pada tegangan $${V}\\,\\text{V}$. Energi yang tersimpan dalam kapasitor adalah ...`,
        correct: `$${fmt(E * 1000, 3)}\\text{ mJ}$`,
        distractors: [`$${fmt(E * 1000 * 2, 3)}\\text{ mJ}$`, `$${fmt(E * 1e6, 3)}\\text{ mJ}$`, `$${fmt(half(E * 1000), 3)}\\text{ mJ}$`],
        explanation: `Energi kapasitor $E = \\frac{1}{2}CV^2 = \\frac{1}{2}(${C} \\times 10^{-6})(${V})^2 = ${fmt(E, 4)}\\,\\text{J} = ${fmt(E * 1000, 3)}\\,\\text{mJ}$.`,
      };
    }
    if (i === 6) {
      const q1 = randInt(r, 1, 4);
      const q2 = randInt(r, 1, 4);
      const rad = 0.1 * randInt(r, 1, 3);
      const F = (9e9 * q1 * q2 * 1e-12) / (rad * rad);
      const F2 = F / 4;
      return {
        difficulty: "sedang",
        tags: ["hukum-coulomb", "perbandingan", "jarak"],
        question: `Dua muatan titik terpisah $${fmt(rad, 1)}\\,\\text{m}$ dan mengalami gaya Coulomb $${fmt(F, 3)}\\,\\text{N}$. Jika jarak keduanya dijadikan $${fmt(rad * 2, 1)}\\,\\text{m}$, gaya Coulomb menjadi ...`,
        correct: `$${fmt(F2, 4)}\\text{ N}$`,
        distractors: [`$${fmt(F * 2, 3)}\\text{ N}$`, `$${fmt(F / 2, 3)}\\text{ N}$`, `$${fmt(F, 3)}\\text{ N}$`],
        explanation: `Gaya Coulomb berbanding terbalik dengan kuadrat jarak. Jarak menjadi 2 kali, sehingga gaya menjadi $\\frac{1}{4}$ kali: $F' = \\frac{${fmt(F, 3)}}{4} = ${fmt(F2, 4)}\\,\\text{N}$.`,
      };
    }
    if (i === 7) {
      const q1 = randInt(r, 1, 4);
      const q2 = randInt(r, 1, 4);
      const rad = 0.1 * randInt(r, 2, 5);
      const U = (9e9 * q1 * q2 * 1e-12) / rad;
      return {
        difficulty: "sulit",
        tags: ["energi-potensial-listrik", "usaha", "muatan"],
        question: `Dua muatan $${q1}\\,\\mu\\text{C}$ dan $${q2}\\,\\mu\\text{C}$ terpisah sejauh $${fmt(rad, 1)}\\,\\text{m}$. Energi potensial listrik sistem tersebut adalah ...`,
        correct: `$${fmt(U, 3)}\\text{ J}$`,
        distractors: [`$${fmt(U * 2, 3)}\\text{ J}$`, `$${fmt(half(U), 3)}\\text{ J}$`, `$${fmt(U / rad, 3)}\\text{ J}$`],
        explanation: `$U = k\\frac{q_1q_2}{r} = 9 \\times 10^9 \\times \\frac{(${q1} \\times 10^{-6})(${q2} \\times 10^{-6})}{${fmt(rad, 1)}} = ${fmt(U, 3)}\\,\\text{J}$.`,
      };
    }
    if (i === 8) {
      const V = randInt(r, 2, 10) * 10;
      const d = 0.01 * randInt(r, 1, 5);
      const E = V / d;
      return {
        difficulty: "sulit",
        tags: ["medan-listrik", "keping-sejajar", "tegangan"],
        question: `Dua keping sejajar berjarak $${fmt(d, 2)}\\,\\text{m}$ diberi beda potensial $${V}\\,\\text{V}$. Kuat medan listrik di antara kedua keping adalah ...`,
        correct: `$${fmt(E)}\\text{ V/m}$`,
        distractors: [`$${fmt(V * d)}\\text{ V/m}$`, `$${fmt(half(E))}\\text{ V/m}$`, `$${fmt(E * 2)}\\text{ V/m}$`],
        explanation: `Pada keping sejajar, medan listrik homogen: $E = \\frac{V}{d} = \\frac{${V}}{${fmt(d, 2)}} = ${fmt(E)}\\,\\text{V/m}$.`,
      };
    }
    if (i === 9) {
      const A = 0.01 * randInt(r, 2, 8);
      const d = 0.001 * randInt(r, 1, 5);
      const C = (8.85e-12 * A) / d;
      return {
        difficulty: "sulit",
        tags: ["kapasitansi", "keping-sejajar", "permitivitas"],
        question: `Sebuah kapasitor keping sejajar memiliki luas keping $${fmt(A, 2)}\\,\\text{m}^2$ dan jarak antar keping $${fmt(d, 3)}\\,\\text{m}$. Jika $\\varepsilon_0 = 8{,}85 \\times 10^{-12}\\,\\text{F/m}$, kapasitansinya adalah ...`,
        correct: `$${fmt(C * 1e12, 2)}\\text{ pF}$`,
        distractors: [`$${fmt((8.85e-12 * d) / A * 1e12, 2)}\\text{ pF}$`, `$${fmt(C * 1e12 * 2, 2)}\\text{ pF}$`, `$${fmt(half(C * 1e12), 2)}\\text{ pF}$`],
        explanation: `$C = \\frac{\\varepsilon_0 A}{d} = \\frac{8{,}85 \\times 10^{-12}(${fmt(A, 2)})}{${fmt(d, 3)}} = ${fmt(C, 3)}\\,\\text{F} = ${fmt(C * 1e12, 2)}\\,\\text{pF}$.`,
      };
    }
    const q1 = randInt(r, 2, 8) * 2;
    const q2 = randInt(r, 2, 8) * 2;
    const q = (q1 + q2) / 2;
    return {
      difficulty: "sulit",
      tags: ["konduktor", "pembagian-muatan", "elektrostatika"],
      question: `Dua bola konduktor identik bermuatan $${q1}\\,\\mu\\text{C}$ dan $${q2}\\,\\mu\\text{C}$ disentuhkan lalu dipisahkan kembali. Muatan masing-masing bola setelah bersentuhan adalah ...`,
      correct: `$${fmt(q)}\\text{ }\\mu\\text{C}$`,
      distractors: [`$${q1}\\,\\mu\\text{C}$`, `$${q2}\\,\\mu\\text{C}$`, `$${q1 + q2}\\,\\mu\\text{C}$`],
      explanation: `Pada bola identik, muatan total dibagi rata: $q' = \\frac{q_1+q_2}{2} = \\frac{${q1}+${q2}}{2} = ${fmt(q)}\\,\\mu\\text{C}$.`,
    };
  },
  "rangkaian-dc": (r, i) => {
    if (i === 1) {
      const R = randInt(r, 2, 20);
      const I = randInt(r, 1, 5);
      const V = I * R;
      return {
        difficulty: "mudah",
        tags: ["hukum-ohm", "tegangan", "arus"],
        question: `Sebuah resistor $${R}\\,\\Omega$ dialiri arus listrik $${I}\\,\\text{A}$. Beda potensial pada ujung-ujung resistor tersebut adalah ...`,
        correct: `$${V}\\,\\text{V}$`,
        distractors: [`$${fmt(R / I)}\\text{ V}$`, `$${R + I}\\,\\text{V}$`, `$${fmt(half(V))}\\text{ V}$`],
        explanation: `Hukum Ohm: $V = IR = ${I} \\times ${R} = ${V}\\,\\text{V}$.`,
      };
    }
    if (i === 2) {
      const R1 = randInt(r, 2, 10);
      const R2 = randInt(r, 2, 10);
      const R3 = randInt(r, 2, 10);
      const Rs = R1 + R2 + R3;
      return {
        difficulty: "mudah",
        tags: ["rangkaian-seri", "hambatan", "resistor"],
        question: `Tiga resistor $${R1}\\,\\Omega$, $${R2}\\,\\Omega$, dan $${R3}\\,\\Omega$ disusun seri. Hambatan pengganti rangkaian tersebut adalah ...`,
        correct: `$${Rs}\\,\\Omega$`,
        distractors: [`$${fmt(1 / (1 / R1 + 1 / R2 + 1 / R3), 2)}\\text{ }\\Omega$`, `$${R1 * R2 * R3}\\,\\Omega$`, `$${fmt(Rs / 3)}\\text{ }\\Omega$`],
        explanation: `Pada rangkaian seri, hambatan dijumlahkan: $R_s = ${R1} + ${R2} + ${R3} = ${Rs}\\,\\Omega$. Arus yang mengalir sama besar pada setiap resistor.`,
      };
    }
    if (i === 3) {
      const R1 = randInt(r, 2, 6) * 2;
      const R2 = R1 * 2;
      const Rp = (R1 * R2) / (R1 + R2);
      return {
        difficulty: "mudah",
        tags: ["rangkaian-paralel", "hambatan", "resistor"],
        question: `Dua resistor $${R1}\\,\\Omega$ dan $${R2}\\,\\Omega$ disusun paralel. Hambatan pengganti rangkaian tersebut adalah ...`,
        correct: `$${fmt(Rp)}\\text{ }\\Omega$`,
        distractors: [`$${R1 + R2}\\,\\Omega$`, `$${fmt(Rp * 2)}\\text{ }\\Omega$`, `$${fmt((R1 + R2) / 2)}\\text{ }\\Omega$`],
        explanation: `Untuk dua hambatan paralel: $\\frac{1}{R_p} = \\frac{1}{${R1}} + \\frac{1}{${R2}}$, sehingga $R_p = \\frac{${R1} \\times ${R2}}{${R1}+${R2}} = ${fmt(Rp)}\\,\\Omega$.`,
      };
    }
    if (i === 4) {
      const V = randInt(r, 2, 12) * 10;
      const R = randInt(r, 2, 10) * 10;
      const P = (V * V) / R;
      return {
        difficulty: "mudah",
        tags: ["daya-listrik", "tegangan", "hambatan"],
        question: `Sebuah resistor $${R}\\,\\Omega$ dihubungkan pada sumber tegangan $${V}\\,\\text{V}$. Daya yang diserap resistor tersebut adalah ...`,
        correct: `$${fmt(P)}\\text{ W}$`,
        distractors: [`$${fmt(V / R)}\\text{ W}$`, `$${fmt((V * V) / (R * R), 3)}\\text{ W}$`, `$${fmt(P * 2)}\\text{ W}$`],
        explanation: `Daya listrik $P = \\frac{V^2}{R} = \\frac{(${V})^2}{${R}} = ${fmt(P)}\\,\\text{W}$.`,
      };
    }
    if (i === 5) {
      const R1 = randInt(r, 2, 10);
      const R2 = randInt(r, 2, 10);
      const V = randInt(r, 2, 6) * (R1 + R2);
      const I = V / (R1 + R2);
      return {
        difficulty: "sedang",
        tags: ["rangkaian-seri", "arus", "hukum-ohm"],
        question: `Resistor $${R1}\\,\\Omega$ dan $${R2}\\,\\Omega$ disusun seri lalu dihubungkan dengan sumber $${V}\\,\\text{V}$. Arus yang mengalir pada rangkaian adalah ...`,
        correct: `$${fmt(I)}\\text{ A}$`,
        distractors: [`$${fmt(V / R1)}\\text{ A}$`, `$${fmt(V / R2)}\\text{ A}$`, `$${fmt(I * 2)}\\text{ A}$`],
        explanation: `Hambatan total seri $= ${R1} + ${R2} = ${R1 + R2}\\,\\Omega$. Maka $I = \\frac{V}{R_s} = \\frac{${V}}{${R1 + R2}} = ${fmt(I)}\\,\\text{A}$.`,
      };
    }
    if (i === 6) {
      const R1 = randInt(r, 1, 4) * 10;
      const R2 = randInt(r, 1, 4) * 10;
      const V = randInt(r, 2, 6) * 10;
      const V1 = (V * R1) / (R1 + R2);
      return {
        difficulty: "sedang",
        tags: ["pembagi-tegangan", "rangkaian-seri", "tegangan"],
        question: `Dua resistor $${R1}\\,\\Omega$ dan $${R2}\\,\\Omega$ disusun seri pada sumber tegangan $${V}\\,\\text{V}$. Beda potensial pada resistor $${R1}\\,\\Omega$ adalah ...`,
        correct: `$${fmt(V1)}\\text{ V}$`,
        distractors: [`$${V}\\,\\text{V}$`, `$${fmt((V * R2) / (R1 + R2))}\\text{ V}$`, `$${fmt(half(V1))}\\text{ V}$`],
        explanation: `Arus $I = \\frac{V}{R_1+R_2} = \\frac{${V}}{${R1 + R2}}\\,\\text{A}$, sehingga $V_1 = IR_1 = ${fmt(V / (R1 + R2))} \\times ${R1} = ${fmt(V1)}\\,\\text{V}$.`,
      };
    }
    if (i === 7) {
      const R1 = randInt(r, 2, 6) * 10;
      const R2 = randInt(r, 2, 6) * 10;
      const I = randInt(r, 1, 4);
      const I1 = (I * R2) / (R1 + R2);
      return {
        difficulty: "sedang",
        tags: ["rangkaian-paralel", "pembagi-arus", "arus"],
        question: `Dua resistor $${R1}\\,\\Omega$ dan $${R2}\\,\\Omega$ dipasang paralel dan dialiri arus total $${I}\\,\\text{A}$. Arus yang mengalir pada resistor $${R1}\\,\\Omega$ adalah ...`,
        correct: `$${fmt(I1)}\\text{ A}$`,
        distractors: [`$${I}\\,\\text{A}$`, `$${fmt((I * R1) / (R1 + R2))}\\text{ A}$`, `$${fmt(half(I1))}\\text{ A}$`],
        explanation: `Pada rangkaian paralel, tegangan sama besar. Dengan $I_1R_1 = I_2R_2$ dan $I_1+I_2 = ${I}\\,\\text{A}$, diperoleh $I_1 = I\\frac{R_2}{R_1+R_2} = ${I} \\times \\frac{${R2}}{${R1 + R2}} = ${fmt(I1)}\\,\\text{A}$.`,
      };
    }
    if (i === 8) {
      const I = randInt(r, 1, 4);
      const R = randInt(r, 5, 20);
      const P = I * I * R;
      return {
        difficulty: "sedang",
        tags: ["daya-listrik", "arus", "hambatan"],
        question: `Sebuah hambatan $${R}\\,\\Omega$ dialiri arus $${I}\\,\\text{A}$. Daya yang terdisipasi sebagai kalor pada hambatan tersebut adalah ...`,
        correct: `$${P}\\,\\text{W}$`,
        distractors: [`$${I * R}\\,\\text{W}$`, `$${fmt(P * 2)}\\text{ W}$`, `$${fmt(half(P))}\\text{ W}$`],
        explanation: `Daya pada hambatan $P = I^2R = (${I})^2(${R}) = ${P}\\,\\text{W}$.`,
      };
    }
    if (i === 9) {
      const R1 = randInt(r, 2, 4) * 2;
      const R2 = R1;
      const Rp = R1 / 2;
      const R3 = randInt(r, 2, 6);
      const Rt = Rp + R3;
      return {
        difficulty: "sulit",
        tags: ["rangkaian-campuran", "hambatan-pengganti", "resistor"],
        question: `Resistor $${R1}\\,\\Omega$ dan $${R2}\\,\\Omega$ dipasang paralel, lalu hasilnya disusun seri dengan resistor $${R3}\\,\\Omega$. Hambatan pengganti total rangkaian adalah ...`,
        correct: `$${fmt(Rt)}\\text{ }\\Omega$`,
        distractors: [`$${R1 + R2 + R3}\\,\\Omega$`, `$${fmt(Rp)}\\text{ }\\Omega$`, `$${fmt(Rt * 2)}\\text{ }\\Omega$`],
        explanation: `Paralel dua hambatan sama besar: $R_p = \\frac{${R1}}{2} = ${fmt(Rp)}\\,\\Omega$. Disusun seri dengan $${R3}\\,\\Omega$, sehingga $R_t = ${fmt(Rp)} + ${R3} = ${fmt(Rt)}\\,\\Omega$.`,
      };
    }
    const e = randInt(r, 2, 6) * 3;
    const rr = randInt(r, 1, 2);
    const R = randInt(r, 2, 5) * 2;
    const I = e / (R + rr);
    return {
      difficulty: "sulit",
      tags: ["gaya-gerak-listrik", "hambatan-dalam", "arus"],
      question: `Sebuah baterai dengan gaya gerak listrik $${e}\\,\\text{V}$ dan hambatan dalam $${fmt(rr, 1)}\\,\\Omega$ dihubungkan dengan resistor $${R}\\,\\Omega$. Kuat arus yang mengalir adalah ...`,
      correct: `$${fmt(I)}\\text{ A}$`,
      distractors: [`$${fmt(e / R)}\\text{ A}$`, `$${fmt(e / rr)}\\text{ A}$`, `$${fmt(I * 2)}\\text{ A}$`],
      explanation: `Hambatan total mencakup hambatan dalam: $I = \\frac{\\varepsilon}{R+r} = \\frac{${e}}{${R}+${fmt(rr, 1)}} = ${fmt(I)}\\,\\text{A}$.`,
    };
  },

  "magnet-induksi": (r, i) => {
    if (i === 1) {
      const B = randInt(r, 2, 10) * 0.1;
      const I = randInt(r, 2, 6);
      const L = randInt(r, 2, 5) * 0.1;
      const F = B * I * L;
      return {
        difficulty: "mudah",
        tags: ["gaya-lorentz", "medan-magnet", "arus"],
        question: `Kawat lurus sepanjang $${fmt(L, 1)}\\,\\text{m}$ dialiri arus $${I}\\,\\text{A}$ dan berada tegak lurus dalam medan magnet $${fmt(B, 1)}\\,\\text{T}$. Gaya Lorentz pada kawat tersebut adalah ...`,
        correct: `$${fmt(F, 3)}\\text{ N}$`,
        distractors: [`$${fmt(B * I, 3)}\\text{ N}$`, `$${fmt(half(F), 3)}\\text{ N}$`, `$${fmt(F * 2, 3)}\\text{ N}$`],
        explanation: `Gaya Lorentz pada kawat berarus: $F = BIL\\sin\\theta = ${fmt(B, 1)}(${I})(${fmt(L, 1)}) = ${fmt(F, 3)}\\,\\text{N}$ karena $\\theta = 90^{\\circ}$.`,
      };
    }
    if (i === 2) {
      const q = randInt(r, 1, 4);
      const v = randInt(r, 2, 5) * 1000;
      const B = 0.2 * randInt(r, 1, 4);
      const F = q * 1e-6 * v * B;
      return {
        difficulty: "mudah",
        tags: ["gaya-lorentz", "muatan-bergerak", "medan-magnet"],
        question: `Sebuah partikel bermuatan $${q}\\,\\mu\\text{C}$ bergerak dengan kecepatan $${fmtInt(v)}\\,\\text{m/s}$ tegak lurus terhadap medan magnet $${fmt(B, 1)}\\,\\text{T}$. Gaya magnet yang dialami partikel adalah ...`,
        correct: `$${fmt(F * 1000, 2)}\\text{ mN}$`,
        distractors: [`$${fmt(F * 1000 * 2, 2)}\\text{ mN}$`, `$${fmt(half(F * 1000), 2)}\\text{ mN}$`, `$${fmt(q * v * B * 1e-6 / 2, 3)}\\text{ mN}$`],
        explanation: `$F = qvB\\sin 90^{\\circ} = (${q} \\times 10^{-6})(${fmtInt(v)})(${fmt(B, 1)}) = ${fmt(F, 4)}\\,\\text{N} = ${fmt(F * 1000, 2)}\\,\\text{mN}$.`,
      };
    }
    if (i === 3) {
      const B = 0.2 * randInt(r, 1, 4);
      const L = randInt(r, 2, 5) * 0.1;
      const v = randInt(r, 2, 6);
      const E = B * L * v;
      return {
        difficulty: "sedang",
        tags: ["ggl-induksi", "batang-bergerak", "medan-magnet"],
        question: `Batang konduktor sepanjang $${fmt(L, 1)}\\,\\text{m}$ digerakkan tegak lurus medan magnet $${fmt(B, 1)}\\,\\text{T}$ dengan kecepatan $${v}\\,\\text{m/s}$. Gaya gerak listrik induksi yang timbul adalah ...`,
        correct: `$${fmt(E, 3)}\\text{ V}$`,
        distractors: [`$${fmt(B * L * v * 2, 3)}\\text{ V}$`, `$${fmt(half(B * L * v), 3)}\\text{ V}$`, `$${fmt(B * v, 3)}\\text{ V}$`],
        explanation: `GGL induksi pada batang bergerak: $\\varepsilon = BLv = ${fmt(B, 1)}(${fmt(L, 1)})(${v}) = ${fmt(E, 3)}\\,\\text{V}$.`,
      };
    }
    if (i === 4) {
      const Np = randInt(r, 2, 6) * 100;
      const Ns = Np / 2;
      const Vp = randInt(r, 2, 6) * 100;
      const Vs = (Vp * Ns) / Np;
      return {
        difficulty: "sedang",
        tags: ["transformator", "tegangan", "induksi"],
        question: `Sebuah transformator ideal memiliki $${Np}$ lilitan primer dan $${Ns}$ lilitan sekunder. Jika tegangan primer $${Vp}\\,\\text{V}$, tegangan sekundernya adalah ...`,
        correct: `$${fmt(Vs)}\\text{ V}$`,
        distractors: [`$${Vp * 2}\\,\\text{V}$`, `$${Vp}\\,\\text{V}$`, `$${fmt(Vp * 4)}\\text{ V}$`],
        explanation: `Untuk transformator ideal: $\\frac{V_s}{V_p} = \\frac{N_s}{N_p}$, sehingga $V_s = ${Vp} \\times \\frac{${Ns}}{${Np}} = ${fmt(Vs)}\\,\\text{V}$.`,
      };
    }
    if (i === 5) {
      const N = randInt(r, 2, 6) * 100;
      const dPhi = 0.01 * randInt(r, 2, 8);
      const dt = 0.1 * randInt(r, 1, 5);
      const E = (N * dPhi) / dt;
      return {
        difficulty: "sedang",
        tags: ["hukum-faraday", "ggl-induksi", "fluks-magnet"],
        question: `Sebuah kumparan dengan $${N}$ lilitan mengalami perubahan fluks magnet $${fmt(dPhi, 2)}\\,\\text{Wb}$ dalam waktu $${fmt(dt, 1)}\\,\\text{s}$. Gaya gerak listrik induksi rata-rata pada kumparan adalah ...`,
        correct: `$${fmt(E)}\\text{ V}$`,
        distractors: [`$${fmt(dPhi / dt, 3)}\\text{ V}$`, `$${fmt(half(E))}\\text{ V}$`, `$${fmt(E * 2)}\\text{ V}$`],
        explanation: `Hukum Faraday: $\\varepsilon = N\\frac{\\Delta\\Phi}{\\Delta t} = ${N} \\times \\frac{${fmt(dPhi, 2)}}{${fmt(dt, 1)}} = ${fmt(E)}\\,\\text{V}$.`,
      };
    }
    if (i === 6) {
      const n = randInt(r, 2, 6) * 100;
      const I = randInt(r, 1, 4);
      const B = 4 * Math.PI * 1e-7 * n * I;
      return {
        difficulty: "sulit",
        tags: ["solenoida", "medan-magnet", "induksi"],
        question: `Sebuah solenoida memiliki $${fmtInt(n)}\\,\\text{lilitan per meter}$ dan dialiri arus $${I}\\,\\text{A}$. Jika $\\mu_0 = 4\\pi \\times 10^{-7}\\,\\text{T}\\cdot\\text{m/A}$, induksi magnet di tengah solenoida adalah ...`,
        correct: `$${fmt(B * 1000, 2)}\\text{ mT}$`,
        distractors: [`$${fmt(B * 1000 * 2, 2)}\\text{ mT}$`, `$${fmt(half(B * 1000), 2)}\\text{ mT}$`, `$${fmt(B * 100, 2)}\\text{ mT}$`],
        explanation: `$B = \\mu_0 n I = (4\\pi \\times 10^{-7})(${fmtInt(n)})(${I}) = ${fmt(B, 6)}\\,\\text{T} = ${fmt(B * 1000, 2)}\\,\\text{mT}$.`,
      };
    }
    if (i === 7) {
      const I = randInt(r, 2, 10);
      const a = 0.01 * randInt(r, 2, 8);
      const B = (4 * Math.PI * 1e-7 * I) / (2 * Math.PI * a);
      return {
        difficulty: "sulit",
        tags: ["kawat-lurus", "medan-magnet", "arus"],
        question: `Sebuah kawat lurus panjang dialiri arus $${I}\\,\\text{A}$. Induksi magnet pada titik berjarak $${fmt(a, 2)}\\,\\text{m}$ dari kawat adalah ...`,
        correct: `$${fmt(B * 1e6, 2)}\\text{ }\\mu\\text{T}$`,
        distractors: [`$${fmt(B * 1e6 * 2, 2)}\\text{ }\\mu\\text{T}$`, `$${fmt(half(B * 1e6), 2)}\\text{ }\\mu\\text{T}$`, `$${fmt(B * 1e6 * a, 2)}\\text{ }\\mu\\text{T}$`],
        explanation: `$B = \\frac{\\mu_0 I}{2\\pi a} = \\frac{4\\pi \\times 10^{-7}(${I})}{2\\pi(${fmt(a, 2)})} = ${fmt(B, 8)}\\,\\text{T} = ${fmt(B * 1e6, 2)}\\,\\mu\\text{T}$.`,
      };
    }
    if (i === 8) {
      const Np = randInt(r, 2, 6) * 100;
      const Ns = Np * 2;
      const Ip = randInt(r, 2, 6);
      const Is = (Ip * Np) / Ns;
      return {
        difficulty: "sulit",
        tags: ["transformator", "arus", "daya"],
        question: `Transformator ideal memiliki $${Np}$ lilitan primer dan $${Ns}$ lilitan sekunder. Jika arus primer $${Ip}\\,\\text{A}$, arus sekunder yang mengalir adalah ...`,
        correct: `$${fmt(Is)}\\text{ A}$`,
        distractors: [`$${Ip * 2}\\,\\text{A}$`, `$${Ip}\\,\\text{A}$`, `$${fmt(Ip * 4)}\\text{ A}$`],
        explanation: `Pada transformator ideal daya kekal, $V_pI_p = V_sI_s$, dan $\\frac{I_s}{I_p} = \\frac{N_p}{N_s}$. Maka $I_s = ${Ip} \\times \\frac{${Np}}{${Ns}} = ${fmt(Is)}\\,\\text{A}$.`,
      };
    }
    if (i === 9) {
      const B = 0.2 * randInt(r, 1, 5);
      const A = 0.01 * randInt(r, 2, 8);
      const theta = 60;
      const Phi = B * A * 0.5;
      return {
        difficulty: "sulit",
        tags: ["fluks-magnet", "medan-magnet", "sudut"],
        question: `Sebuah bidang seluas $${fmt(A, 2)}\\,\\text{m}^2$ berada dalam medan magnet $${fmt(B, 1)}\\,\\text{T}$ dengan sudut $60^{\\circ}$ terhadap arah medan. Fluks magnet yang menembus bidang tersebut adalah ...`,
        correct: `$${fmt(Phi, 3)}\\text{ Wb}$`,
        distractors: [`$${fmt(B * A * 0.866, 3)}\\text{ Wb}$`, `$${fmt(Phi * 2, 3)}\\text{ Wb}$`, `$${fmt(Phi / 2, 3)}\\text{ Wb}$`],
        explanation: `Fluks magnet $\\Phi = BA\\cos\\theta = ${fmt(B, 1)}(${fmt(A, 2)})(\\cos 60^{\\circ}) = ${fmt(B, 1)}(${fmt(A, 2)})(0{,}5) = ${fmt(Phi, 3)}\\,\\text{Wb}$.`,
      };
    }
    const I1 = randInt(r, 2, 6);
    const I2 = randInt(r, 2, 6);
    const a = 0.1 * randInt(r, 2, 5);
    const L = 1;
    const F = (2e-7 * I1 * I2 * L) / a;
    return {
      difficulty: "sulit",
      tags: ["gaya-magnet", "kawat-sejajar", "arus"],
      question: `Dua kawat sejajar berjarak $${fmt(a, 1)}\\,\\text{m}$ masing-masing dialiri arus $${I1}\\,\\text{A}$ dan $${I2}\\,\\text{A}$ dengan arah sama. Gaya magnet per satuan panjang pada kawat adalah ...`,
      correct: `$${fmt(F * 1e6, 2)}\\text{ }\\mu\\text{N/m}$`,
      distractors: [`$${fmt(F * 1e6 * 2, 2)}\\text{ }\\mu\\text{N/m}$`, `$${fmt(half(F * 1e6), 2)}\\text{ }\\mu\\text{N/m}$`, `$${fmt(F * 1e6 * a, 2)}\\text{ }\\mu\\text{N/m}$`],
      explanation: `Gaya per satuan panjang $\\frac{F}{L} = \\frac{\\mu_0 I_1I_2}{2\\pi a} = \\frac{2 \\times 10^{-7}(${I1})(${I2})}{${fmt(a, 1)}} = ${fmt(F, 7)}\\,\\text{N/m} = ${fmt(F * 1e6, 2)}\\,\\mu\\text{N/m}$. Arus searah menghasilkan gaya tarik-menarik.`,
    };
  },

  optik: (r, i) => {
    if (i === 1) {
      const s = randInt(r, 2, 6) * 10;
      const f = randInt(r, 1, 3) * 10;
      const sp = (s * f) / (s - f);
      return {
        difficulty: "mudah",
        tags: ["cermin-cekung", "jarak-bayangan", "optik"],
        question: `Sebuah benda berada $${s}\\,\\text{cm}$ di depan cermin cekung berfokus $${f}\\,\\text{cm}$. Jarak bayangan yang terbentuk adalah ...`,
        correct: `$${fmt(sp)}\\text{ cm}$`,
        distractors: [`$${fmt((s * f) / (s + f))}\\text{ cm}$`, `$${fmt(s - f)}\\text{ cm}$`, `$${fmt(sp * 2)}\\text{ cm}$`],
        explanation: `Gunakan $\\frac{1}{f} = \\frac{1}{s} + \\frac{1}{s'}$, sehingga $s' = \\frac{sf}{s-f} = \\frac{${s}(${f})}{${s}-${f}} = ${fmt(sp)}\\,\\text{cm}$.`,
      };
    }
    if (i === 2) {
      const f = 0.1 * randInt(r, 2, 5);
      const P = 1 / f;
      return {
        difficulty: "mudah",
        tags: ["kekuatan-lensa", "fokus", "optik"],
        question: `Sebuah lensa cembung memiliki jarak fokus $${fmt(f * 100, 0)}\\,\\text{cm}$. Kekuatan lensa tersebut adalah ...`,
        correct: `$${fmt(P)}\\text{ dioptri}$`,
        distractors: [`$${fmt(f)}\\text{ dioptri}$`, `$${fmt(P * 2)}\\text{ dioptri}$`, `$${fmt(half(P))}\\text{ dioptri}$`],
        explanation: `Kekuatan lensa $P = \\frac{1}{f}$ dengan $f$ dalam meter: $P = \\frac{1}{${fmt(f, 2)}} = ${fmt(P)}\\,\\text{dioptri}$.`,
      };
    }
    if (i === 3) {
      const s = randInt(r, 2, 6) * 5;
      const sp = randInt(r, 2, 6) * 5;
      const h = randInt(r, 2, 8);
      const hp = (sp / s) * h;
      return {
        difficulty: "mudah",
        tags: ["perbesaran", "lensa", "optik"],
        question: `Sebuah benda setinggi $${h}\\,\\text{cm}$ diletakkan $${s}\\,\\text{cm}$ di depan lensa dan menghasilkan bayangan pada jarak $${sp}\\,\\text{cm}$. Tinggi bayangan yang terbentuk adalah ...`,
        correct: `$${fmt(hp, 2)}\\text{ cm}$`,
        distractors: [`$${fmt((s / sp) * h, 2)}\\text{ cm}$`, `$${h}\\,\\text{cm}$`, `$${fmt(hp * 2, 2)}\\text{ cm}$`],
        explanation: `Perbesaran $M = \\frac{s'}{s} = \\frac{${sp}}{${s}} = ${fmt(sp / s, 2)}$. Tinggi bayangan $h' = Mh = ${fmt(sp / s, 2)} \\times ${h} = ${fmt(hp, 2)}\\,\\text{cm}$.`,
      };
    }
    if (i === 4) {
      const theta1 = 30;
      const n2 = 1.5;
      const sin2 = Math.sin((theta1 * Math.PI) / 180) / n2;
      const theta2 = (Math.asin(sin2) * 180) / Math.PI;
      return {
        difficulty: "sedang",
        tags: ["pembiasan", "hukum-snellius", "indeks-bias"],
        question: `Cahaya merambat dari udara ($n_1 = 1$) ke dalam kaca ($n_2 = 1{,}5$) dengan sudut datang $30^{\\circ}$. Sudut bias cahaya di dalam kaca adalah ...`,
        correct: `$${fmt(theta2, 1)}\\,^{\\circ}$`,
        distractors: [`$30\\,^{\\circ}$`, `$${fmt(theta1 * n2, 1)}\\,^{\\circ}$`, `$${fmt(theta2 / 2, 1)}\\,^{\\circ}$`],
        explanation: `Hukum Snellius: $n_1\\sin\\theta_1 = n_2\\sin\\theta_2$, sehingga $\\sin\\theta_2 = \\frac{1 \\times 0{,}5}{1{,}5} = 0{,}333$ dan $\\theta_2 \\approx ${fmt(theta2, 1)}^{\\circ}$.`,
      };
    }
    if (i === 5) {
      const n = 0.1 * randInt(r, 12, 20);
      const sinC = 1 / n;
      const C = (Math.asin(sinC) * 180) / Math.PI;
      return {
        difficulty: "sedang",
        tags: ["pemantulan-total", "sudut-kritis", "optik"],
        question: `Cahaya merambat dari medium dengan indeks bias $${fmt(n, 1)}$ menuju udara ($n = 1$). Sudut kritis pemantulan total adalah ...`,
        correct: `$${fmt(C, 1)}\\,^{\\circ}$`,
        distractors: [`$${fmt(90 - C, 1)}\\,^{\\circ}$`, `$${fmt(C / 2, 1)}\\,^{\\circ}$`, `$45\\,^{\\circ}$`],
        explanation: `Sudut kritis memenuhi $\\sin\\theta_c = \\frac{n_2}{n_1} = \\frac{1}{${fmt(n, 1)}} = ${fmt(sinC, 2)}$, sehingga $\\theta_c \\approx ${fmt(C, 1)}^{\\circ}$.`,
      };
    }
    if (i === 6) {
      const f = randInt(r, 2, 5) * 5;
      const s = f + randInt(r, 2, 5) * 5;
      const sp = (s * f) / (s - f);
      const M = sp / s;
      return {
        difficulty: "sedang",
        tags: ["cermin-cekung", "perbesaran", "bayangan"],
        question: `Benda diletakkan $${s}\\,\\text{cm}$ di depan cermin cekung berfokus $${f}\\,\\text{cm}$. Perbesaran bayangan yang terbentuk adalah ...`,
        correct: `$${fmt(M, 2)}\\text{ kali}$`,
        distractors: [`$${fmt(1 / M, 2)}\\text{ kali}$`, `$${fmt(M * 2, 2)}\\text{ kali}$`, `$${fmt(half(M), 2)}\\text{ kali}$`],
        explanation: `Jarak bayangan $s' = \\frac{sf}{s-f} = \\frac{${s}(${f})}{${s}-${f}} = ${fmt(sp)}\\,\\text{cm}$. Perbesaran $M = \\frac{s'}{s} = ${fmt(M, 2)}$ kali.`,
      };
    }
    if (i === 7) {
      const f = randInt(r, 2, 5) * 5;
      const s = f + randInt(r, 1, 3) * 5;
      const sp = (s * f) / (s - f);
      return {
        difficulty: "sedang",
        tags: ["lensa-cembung", "bayangan-nyata", "optik"],
        question: `Sebuah benda ditempatkan $${s}\\,\\text{cm}$ di depan lensa cembung berfokus $${f}\\,\\text{cm}$. Jarak bayangan yang terbentuk adalah ...`,
        correct: `$${fmt(sp)}\\text{ cm}$`,
        distractors: [`$${fmt((s * f) / (s + f))}\\text{ cm}$`, `$${fmt(sp * 2)}\\text{ cm}$`, `$${fmt(s + f)}\\text{ cm}$`],
        explanation: `$\\frac{1}{f} = \\frac{1}{s} + \\frac{1}{s'}$ sehingga $s' = \\frac{sf}{s-f} = \\frac{${s}(${f})}{${s}-${f}} = ${fmt(sp)}\\,\\text{cm}$.`,
      };
    }
    if (i === 8) {
      const s = randInt(r, 2, 6) * 10;
      const sp = randInt(r, 2, 6) * 10;
      const f = (s * sp) / (s + sp);
      return {
        difficulty: "sulit",
        tags: ["jarak-fokus", "lensa", "optik"],
        question: `Sebuah lensa cembung membentuk bayangan nyata pada jarak $${sp}\\,\\text{cm}$ ketika benda berada $${s}\\,\\text{cm}$ di depannya. Jarak fokus lensa tersebut adalah ...`,
        correct: `$${fmt(f)}\\text{ cm}$`,
        distractors: [`$${fmt(s + sp)}\\text{ cm}$`, `$${fmt((s * sp) / (sp - s), 2)}\\text{ cm}$`, `$${fmt(half(f))}\\text{ cm}$`],
        explanation: `$\\frac{1}{f} = \\frac{1}{s} + \\frac{1}{s'} = \\frac{1}{${s}} + \\frac{1}{${sp}}$, sehingga $f = \\frac{ss'}{s+s'} = \\frac{${s}(${sp})}{${s}+${sp}} = ${fmt(f)}\\,\\text{cm}$.`,
      };
    }
    if (i === 9) {
      const h = randInt(r, 2, 8) * 10;
      const n = 1.5;
      const ha = h / n;
      return {
        difficulty: "sulit",
        tags: ["kedalaman-semu", "pembiasan", "optik"],
        question: `Sebuah kolam memiliki kedalaman $${h}\\,\\text{cm}$ berisi air dengan indeks bias $1{,}5$. Kedalaman semu kolam jika dilihat tegak lurus dari atas adalah ...`,
        correct: `$${fmt(ha)}\\text{ cm}$`,
        distractors: [`$${h * n}\\,\\text{cm}$`, `$${h}\\,\\text{cm}$`, `$${fmt(ha / 2)}\\text{ cm}$`],
        explanation: `Kedalaman semu $h' = \\frac{h}{n} = \\frac{${h}}{1{,}5} = ${fmt(ha)}\\,\\text{cm}$. Kolam tampak lebih dangkal daripada kedalaman sebenarnya.`,
      };
    }
    const f1 = 10;
    const f2 = 15;
    const fg = 1 / (1 / f1 + 1 / f2);
    return {
      difficulty: "sulit",
      tags: ["lensa-gabungan", "kekuatan-lensa", "optik"],
      question: `Dua lensa tipis berjarak fokus $${f1}\\,\\text{cm}$ dan $${f2}\\,\\text{cm}$ dilekatkan menjadi satu. Jarak fokus gabungan kedua lensa tersebut adalah ...`,
      correct: `$${fmt(fg)}\\text{ cm}$`,
      distractors: [`$${f1 + f2}\\,\\text{cm}$`, `$${fmt((f1 + f2) / 2)}\\text{ cm}$`, `$${fmt(f1 * f2)}\\text{ cm}$`],
      explanation: `Untuk lensa yang dilekatkan, $\\frac{1}{f_g} = \\frac{1}{f_1} + \\frac{1}{f_2} = \\frac{1}{${f1}} + \\frac{1}{${f2}} = \\frac{1}{${fmt(fg)}}$, sehingga $f_g = ${fmt(fg)}\\,\\text{cm}$.`,
    };
  },

  "fisika-modern": (r, i) => {
    const h = 6.63e-34;
    const c = 3e8;
    const e = 1.6e-19;
    if (i === 1) {
      const f = randInt(r, 2, 6) * 1e14;
      const E = h * f;
      return {
        difficulty: "mudah",
        tags: ["foton", "energi-foton", "fisika-modern"],
        question: `Sebuah foton memiliki frekuensi $${fmt(f / 1e14, 0)} \\times 10^{14}\\,\\text{Hz}$. Jika $h = 6{,}63 \\times 10^{-34}\\,\\text{J}\\cdot\\text{s}$, energi foton tersebut adalah ...`,
        correct: `$${fmt(E / e, 2)}\\text{ eV}$`,
        distractors: [`$${fmt(E / e / 2, 2)}\\text{ eV}$`, `$${fmt(E / e * 2, 2)}\\text{ eV}$`, `$${fmt(f * h * e, 2)}\\text{ eV}$`],
        explanation: `$E = hf = (6{,}63 \\times 10^{-34})(${fmt(f / 1e14, 0)} \\times 10^{14}) = ${fmt(E, 3)}\\,\\text{J}$. Dalam elektronvolt: $E = \\frac{${fmt(E, 3)}}{1{,}6 \\times 10^{-19}} = ${fmt(E / e, 2)}\\,\\text{eV}$.`,
      };
    }
    if (i === 2) {
      const lam = randInt(r, 2, 6) * 100;
      const E = (h * c) / (lam * 1e-9);
      return {
        difficulty: "mudah",
        tags: ["foton", "panjang-gelombang", "energi"],
        question: `Cahaya dengan panjang gelombang $${lam}\\,\\text{nm}$ memiliki foton berenergi ...`,
        correct: `$${fmt(E / e, 2)}\\text{ eV}$`,
        distractors: [`$${fmt(E / e * 2, 2)}\\text{ eV}$`, `$${fmt(half(E / e), 2)}\\text{ eV}$`, `$${fmt(E / e / 10, 2)}\\text{ eV}$`],
        explanation: `$E = \\frac{hc}{\\lambda} = \\frac{(6{,}63 \\times 10^{-34})(3 \\times 10^8)}{${lam} \\times 10^{-9}} = ${fmt(E, 3)}\\,\\text{J} = ${fmt(E / e, 2)}\\,\\text{eV}$.`,
      };
    }
    if (i === 3) {
      const W = randInt(r, 2, 4);
      const Ef = W + randInt(r, 1, 2);
      const Ek = Ef - W;
      return {
        difficulty: "mudah",
        tags: ["efek-fotolistrik", "fungsi-kerja", "energi-kinetik"],
        question: `Cahaya dengan energi foton $${Ef}\\,\\text{eV}$ mengenai logam berfungsi kerja $${W}\\,\\text{eV}$. Energi kinetik maksimum fotoelektron yang lepas adalah ...`,
        correct: `$${Ek}\\,\\text{eV}$`,
        distractors: [`$${Ef + W}\\,\\text{eV}$`, `$${Ef}\\,\\text{eV}$`, `$${W}\\,\\text{eV}$`],
        explanation: `Persamaan Einstein untuk efek fotolistrik: $E_k = hf - W_0 = ${Ef} - ${W} = ${Ek}\\,\\text{eV}$. Energi foton harus melampaui fungsi kerja.`,
      };
    }
    if (i === 4) {
      const f0 = randInt(r, 2, 5) * 1e14;
      const W = h * f0;
      return {
        difficulty: "sedang",
        tags: ["frekuensi-ambang", "fungsi-kerja", "fotolistrik"],
        question: `Fungsi kerja sebuah logam adalah $${fmt(W / e, 2)}\\,\\text{eV}$. Frekuensi ambang logam tersebut adalah ...`,
        correct: `$${fmt(f0 / 1e14, 0)} \\times 10^{14}\\,\\text{Hz}$`,
        distractors: [`$${fmt((f0 / 1e14) * 2, 0)} \\times 10^{14}\\text{ Hz}$`, `$${fmt((f0 / 1e14) / 2, 1)} \\times 10^{14}\\text{ Hz}$`, `$${fmt(f0 / 1e15, 0)} \\times 10^{15}\\text{ Hz}$`],
        explanation: `Frekuensi ambang $f_0 = \\frac{W_0}{h} = \\frac{${fmt(W, 3)}}{6{,}63 \\times 10^{-34}} = ${fmt(f0 / 1e14, 0)} \\times 10^{14}\\,\\text{Hz}$.`,
      };
    }
    if (i === 5) {
      const lam = randInt(r, 2, 8) * 100;
      const p = h / (lam * 1e-9);
      return {
        difficulty: "sedang",
        tags: ["momentum-foton", "panjang-gelombang", "fisika-modern"],
        question: `Momentum sebuah foton dengan panjang gelombang $${lam}\\,\\text{nm}$ adalah ...`,
        correct: `$${fmt(p / 1e-27, 2)} \\times 10^{-27}\\,\\text{kg}\\cdot\\text{m/s}$`,
        distractors: [`$${fmt((p / 1e-27) * 2, 2)} \\times 10^{-27}\\text{ kg}\\cdot\\text{m/s}$`, `$${fmt((p / 1e-27) / 2, 2)} \\times 10^{-27}\\text{ kg}\\cdot\\text{m/s}$`, `$${fmt(p / 1e-30, 2)} \\times 10^{-30}\\text{ kg}\\cdot\\text{m/s}$`],
        explanation: `Momentum foton $p = \\frac{h}{\\lambda} = \\frac{6{,}63 \\times 10^{-34}}{${lam} \\times 10^{-9}} = ${fmt(p, 4)}\\,\\text{kg}\\cdot\\text{m/s} = ${fmt(p / 1e-27, 2)} \\times 10^{-27}\\,\\text{kg}\\cdot\\text{m/s}$.`,
      };
    }
    if (i === 6) {
      const v = randInt(r, 1, 4) * 1e6;
      const me = 9.1e-31;
      const lam = h / (me * v);
      return {
        difficulty: "sedang",
        tags: ["de-broglie", "panjang-gelombang", "elektron"],
        question: `Sebuah elektron ($m = 9{,}1 \\times 10^{-31}\\,\\text{kg}$) bergerak dengan kecepatan $${fmt(v / 1e6, 0)} \\times 10^6\\,\\text{m/s}$. Panjang gelombang de Broglie elektron tersebut adalah ...`,
        correct: `$${fmt(lam / 1e-10, 2)} \\times 10^{-10}\\,\\text{m}$`,
        distractors: [`$${fmt((lam / 1e-10) * 2, 2)} \\times 10^{-10}\\text{ m}$`, `$${fmt((lam / 1e-10) / 2, 2)} \\times 10^{-10}\\text{ m}$`, `$${fmt(lam / 1e-13, 2)} \\times 10^{-13}\\text{ m}$`],
        explanation: `$\\lambda = \\frac{h}{mv} = \\frac{6{,}63 \\times 10^{-34}}{(9{,}1 \\times 10^{-31})(${fmt(v / 1e6, 0)} \\times 10^6)} = ${fmt(lam, 4)}\\,\\text{m} = ${fmt(lam / 1e-10, 2)} \\times 10^{-10}\\,\\text{m}$.`,
      };
    }
    if (i === 7) {
      const dE = randInt(r, 2, 5) * 0.5 + 1;
      const f = (dE * e) / h;
      return {
        difficulty: "sulit",
        tags: ["transisi-energi", "foton", "atom"],
        question: `Sebuah atom bertransisi dari tingkat energi yang lebih tinggi ke tingkat yang lebih rendah dengan selisih energi $${fmt(dE, 1)}\\,\\text{eV}$. Frekuensi foton yang dipancarkan adalah ...`,
        correct: `$${fmt(f / 1e14, 2)} \\times 10^{14}\\,\\text{Hz}$`,
        distractors: [`$${fmt((f / 1e14) * 2, 2)} \\times 10^{14}\\text{ Hz}$`, `$${fmt((f / 1e14) / 2, 2)} \\times 10^{14}\\text{ Hz}$`, `$${fmt(dE, 1)} \\times 10^{14}\\text{ Hz}$`],
        explanation: `$\\Delta E = hf$, sehingga $f = \\frac{\\Delta E}{h} = \\frac{${fmt(dE, 1)}(1{,}6 \\times 10^{-19})}{6{,}63 \\times 10^{-34}} = ${fmt(f, 3)}\\,\\text{Hz} = ${fmt(f / 1e14, 2)} \\times 10^{14}\\,\\text{Hz}$.`,
      };
    }
    if (i === 8) {
      const V0 = randInt(r, 1, 4) * 0.5;
      const Ek = V0 * e;
      return {
        difficulty: "sulit",
        tags: ["potensial-henti", "fotolistrik", "energi-kinetik"],
        question: `Dalam percobaan efek fotolistrik, potensial henti yang diperlukan untuk menghentikan fotoelektron adalah $${fmt(V0, 1)}\\,\\text{V}$. Energi kinetik maksimum fotoelektron tersebut adalah ...`,
        correct: `$${fmt(V0, 1)}\\,\\text{eV}$`,
        distractors: [`$${fmt(V0 * 2, 1)}\\text{ eV}$`, `$${fmt(V0 / 2, 1)}\\text{ eV}$`, `$${fmt(V0 * e, 2)} \\times 10^{-19}\\text{ eV}$`],
        explanation: `Energi kinetik maksimum sama dengan energi yang dibutuhkan medan penahan: $E_k = eV_0 = e(${fmt(V0, 1)}\\,\\text{V})$, sehingga $E_k = ${fmt(V0, 1)}\\,\\text{eV}$.`,
      };
    }
    if (i === 9) {
      const P = randInt(r, 2, 10) * 10;
      const lam = randInt(r, 2, 6) * 100;
      const Eph = (h * c) / (lam * 1e-9);
      const N = P / Eph;
      const mant = N / Math.pow(10, Math.floor(Math.log10(N)));
      const exp = Math.floor(Math.log10(N));
      return {
        difficulty: "sulit",
        tags: ["foton", "daya", "laju-foton"],
        question: `Sebuah lampu memancarkan cahaya berdaya $${P}\\,\\text{W}$ dengan panjang gelombang $${lam}\\,\\text{nm}$. Jumlah foton yang dipancarkan tiap sekon adalah ...`,
        correct: `$${fmt(mant, 2)} \\times 10^{${exp}}\\text{ foton/s}$`,
        distractors: [`$${fmt(mant, 2)} \\times 10^{${exp - 1}}\\text{ foton/s}$`, `$${fmt(mant, 2)} \\times 10^{${exp + 1}}\\text{ foton/s}$`, `$${fmt(P, 1)} \\times 10^{${exp}}\\text{ foton/s}$`],
        explanation: `Energi satu foton $E = \\frac{hc}{\\lambda} = ${fmt(Eph, 3)}\\,\\text{J}$. Laju foton $n = \\frac{P}{E} = \\frac{${P}}{${fmt(Eph, 3)}} = ${fmt(N, 3)}$ foton/s atau sekitar $${fmt(mant, 2)} \\times 10^{${exp}}$ foton/s.`,
      };
    }
    const m = randInt(r, 1, 5) * 1e-3;
    const E = m * c * c;
    return {
      difficulty: "sulit",
      tags: ["kesetaraan-massa-energi", "einstein", "fisika-modern"],
      question: `Menurut kesetaraan massa dan energi, energi yang setara dengan massa $${fmt(m * 1000, 0)}\\,\\text{g}$ adalah ...`,
      correct: `$${fmt(E / 1e13, 2)} \\times 10^{13}\\,\\text{J}$`,
      distractors: [`$${fmt((E / 1e13) * 2, 2)} \\times 10^{13}\\text{ J}$`, `$${fmt((E / 1e13) / 2, 2)} \\times 10^{13}\\text{ J}$`, `$${fmt(E / 1e10, 2)} \\times 10^{10}\\text{ J}$`],
      explanation: `$E = mc^2 = (${fmt(m, 4)})(3 \\times 10^8)^2 = ${fmt(E, 3)}\\,\\text{J} = ${fmt(E / 1e13, 2)} \\times 10^{13}\\,\\text{J}$.`,
    };
  },
  // __TEMPLATES__
};
