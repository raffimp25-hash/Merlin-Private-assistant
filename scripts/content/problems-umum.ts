/**
 * Bank soal kategori "umum" — 10 topik x 10 varian = 100 soal.
 *
 * Fokus pada keterampilan kuantitatif yang relevan untuk belajar dan riset:
 * statistika dasar, ukuran sampel, konversi data, galat pengukuran, regresi,
 * skala Likert, indeks prestasi, estimasi waktu belajar, dan persentase perubahan.
 * Semua jawaban dihitung secara deterministik.
 */
import { buildProblem, randInt, pick, rngFor, fmt, fmtInt } from "./problem-kit";
import type { ProblemDifficulty, ProblemSeed } from "./problem-kit";

interface Draft {
  question: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

interface TopicDef {
  topic: string;
  titleTopic: string;
  prefix: string;
  tags: string[];
  make: (r: () => number, i: number) => Draft;
}

const DIFFICULTY_BY_INDEX: ProblemDifficulty[] = [
  "mudah", "mudah", "mudah", "sedang", "sedang",
  "sedang", "sedang", "sedang", "sulit", "sulit",
];

const normOpt = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Keep only unique, non-correct distractors (up to 4). */
function dist(correct: string, candidates: string[]): string[] {
  const seen = new Set<string>([normOpt(correct)]);
  const out: string[] = [];
  for (const c of candidates) {
    const t = c.trim();
    const k = normOpt(t);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(t);
    if (out.length === 4) break;
  }
  return out;
}

const CONTEXTS = [
  "persiapan kuis mingguan",
  "persiapan ujian tengah semester",
  "persiapan ujian akhir semester",
  "persiapan presentasi kelompok",
  "persiapan praktikum laboratorium",
  "persiapan lomba karya tulis",
  "persiapan sidang proposal",
  "persiapan seminar hasil",
  "persiapan ujian sertifikasi",
  "persiapan review materi semester",
];

const TOPICS: TopicDef[] = [
  {
    topic: "statistika-rata-rata",
    titleTopic: "Rata-rata aritmetika data tunggal",
    prefix: "soal-umum-statistika-rata-rata",
    tags: ["statistika", "rata-rata", "data"],
    make: (r) => {
      const data = Array.from({ length: 5 }, () => randInt(r, 12, 60));
      const sum = data.reduce((a, b) => a + b, 0);
      const mean = sum / 5;
      const correct = fmt(mean, 2);
      return {
        question: `Hasil pengukuran lima sampel adalah ${data.join(", ")}. Rata-rata aritmetika dari kelima data tersebut adalah ...`,
        correct,
        distractors: dist(correct, [
          fmt(sum),
          fmt(mean * 2, 2),
          fmt(mean + 1, 2),
          fmt(mean - 1, 2),
          fmt(sum * 2),
          fmt(mean + 5, 2),
        ]),
        explanation:
          `Jumlahkan seluruh data: ${data.join(" + ")} = ${sum}. Banyak data 5, sehingga rata-rata = ` +
          `$\\bar{x} = \\frac{${sum}}{5} = ${correct}$.`,
      };
    },
  },
  {
    topic: "simpangan-baku",
    titleTopic: "Simpangan baku sampel",
    prefix: "soal-umum-simpangan-baku",
    tags: ["statistika", "simpangan-baku", "sampel"],
    make: (_r, i) => {
      const k = 1 + ((i - 1) % 4);
      const m = 30 + i * 4;
      const data = [m - 2 * k, m - 2 * k, m, m + 2 * k, m + 2 * k];
      const s = 2 * k;
      const correct = String(s);
      return {
        question: `Data hasil pengamatan: ${data.join(", ")}. Simpangan baku sampel (menggunakan pembagi $n - 1$) dari data tersebut adalah ...`,
        correct,
        distractors: dist(correct, [
          String(k),
          String(4 * k),
          String(2 * k + 1),
          String(2 * k - 1),
          String(8 * k),
          fmt(1.5 * k, 2),
        ]),
        explanation:
          `Rata-rata data adalah ${m}. Simpangan tiap data: ${[-2 * k, -2 * k, 0, 2 * k, 2 * k].join(", ")}. ` +
          `Jumlah kuadrat simpangan = ${16 * k * k}. Varians sampel $s^2 = \\frac{${16 * k * k}}{5 - 1} = ${4 * k * k}$, ` +
          `sehingga simpangan baku sampel $s = \\sqrt{${4 * k * k}} = ${s}$.`,
      };
    },
  },
  {
    topic: "ukuran-sampel-slovin",
    titleTopic: "Ukuran sampel dengan rumus Slovin",
    prefix: "soal-umum-ukuran-sampel-slovin",
    tags: ["statistika", "slovin", "sampel"],
    make: (_r, i) => {
      const sizes = [120, 200, 300, 400, 500, 800, 1000, 1500, 2000, 3000];
      const N = sizes[(i - 1) % sizes.length];
      const e = i % 2 === 0 ? 0.05 : 0.1;
      const raw = N / (1 + N * e * e);
      const n = Math.ceil(raw - 1e-9);
      const correct = fmtInt(n);
      return {
        question:
          `Sebuah populasi berukuran ${fmtInt(N)} orang akan diteliti. Dengan rumus Slovin dan taraf kesalahan ` +
          `$${e === 0.1 ? "10\\%" : "5\\%"}$ ($e = ${e === 0.1 ? "0{,}1" : "0{,}05"}$), ukuran sampel minimal setelah dibulatkan ke atas adalah ...`,
        correct,
        distractors: dist(correct, [
          fmtInt(Math.floor(raw)),
          fmtInt(n + 1),
          fmtInt(n + 2),
          fmtInt(Math.max(1, n - 5)),
          fmtInt(Math.max(1, Math.floor(n / 2))),
          fmtInt(N),
        ]),
        explanation:
          `Rumus Slovin: $n = \\frac{N}{1 + Ne^2} = \\frac{${fmtInt(N)}}{1 + ${fmtInt(N)}(${e})^2} = ${fmt(raw, 2)}$. ` +
          `Karena ukuran sampel harus bilangan bulat dan mencukupi, hasilnya dibulatkan ke atas menjadi ${correct} responden.`,
      };
    },
  },
  {
    topic: "konversi-kecepatan-data",
    titleTopic: "Konversi kecepatan data Mbps ke MB/s",
    prefix: "soal-umum-konversi-kecepatan-data",
    tags: ["konversi", "data-digital", "bandwidth"],
    make: (_r, i) => {
      const rates = [8, 16, 24, 32, 40, 48, 64, 80, 96, 120];
      const rate = rates[(i - 1) % rates.length];
      const mbps = rate / 8;
      const correct = `${fmt(mbps, 2)} MB/s`;
      return {
        question:
          `Sebuah paket internet berkecepatan ${rate} Mbps. Dengan ketentuan 1 byte = 8 bit, kecepatan paket tersebut ` +
          `setara dengan ... MB/s.`,
        correct,
        distractors: dist(correct, [
          `${fmt(rate * 8, 2)} MB/s`,
          `${fmt(rate / 4, 2)} MB/s`,
          `${fmt(rate / 2, 2)} MB/s`,
          `${fmt(rate / 16, 2)} MB/s`,
          `${fmt(rate, 2)} MB/s`,
          `${fmt(rate / 64, 3)} MB/s`,
        ]),
        explanation:
          `Mbps berarti megabit per detik, sedangkan MB/s berarti megabyte per detik. Bagi dengan 8: ` +
          `${rate} Mbps / 8 = ${fmt(mbps, 2)} MB/s.`,
      };
    },
  },
  {
    topic: "galat-relatif",
    titleTopic: "Galat relatif pengukuran",
    prefix: "soal-umum-galat-relatif",
    tags: ["pengukuran", "galat", "ketelitian"],
    make: (_r, i) => {
      const pctList = [2, 4, 5, 8, 10, 15, 20, 25, 5, 10];
      const benarList = [100, 200, 100, 400, 500, 100, 200, 400, 400, 200];
      const pct = pctList[(i - 1) % pctList.length];
      const benar = benarList[(i - 1) % benarList.length];
      const galat = (benar * pct) / 100;
      const ukur = benar + galat;
      const correct = `${fmt(pct, 2)}%`;
      return {
        question:
          `Nilai sebenarnya sebuah besaran adalah ${benar}. Hasil pengukuran alat mencatat ${ukur}. ` +
          `Galat relatif pengukuran tersebut adalah ...`,
        correct,
        distractors: dist(correct, [
          `${fmt(pct * 2, 2)}%`,
          `${fmt(pct / 2, 2)}%`,
          `${fmt((galat / ukur) * 100, 2)}%`,
          `${fmt(pct + 5, 2)}%`,
          `${fmt(100 - pct, 2)}%`,
          `${fmt(pct + 1, 2)}%`,
        ]),
        explanation:
          `Galat absolut = hasil ukur - nilai benar = ${ukur} - ${benar} = ${galat}. ` +
          `Galat relatif = $\\frac{\\text{galat}}{\\text{nilai benar}} \\times 100\\% = \\frac{${galat}}{${benar}} \\times 100\\% = ${fmt(pct, 2)}\\%$.`,
      };
    },
  },
  {
    topic: "regresi-prediksi",
    titleTopic: "Prediksi nilai dari persamaan regresi linear",
    prefix: "soal-umum-regresi-prediksi",
    tags: ["regresi", "statistika", "prediksi"],
    make: (_r, i) => {
      const a = 10 + ((i * 7) % 40);
      const b = 2 + ((i * 3) % 7);
      const x = 4 + ((i * 5) % 17);
      const y = a + b * x;
      const correct = fmtInt(y);
      return {
        question:
          `Persamaan garis regresi linear sederhana adalah $\\hat{y} = ${a} + ${b}x$. Nilai prediksi $\\hat{y}$ ` +
          `ketika $x = ${x}$ adalah ...`,
        correct,
        distractors: dist(correct, [
          fmtInt(a * b),
          fmtInt(b * x),
          fmtInt(y + b),
          fmtInt(y - b),
          fmtInt(a + b + x),
          fmtInt(y * 2),
        ]),
        explanation:
          `Substitusikan $x = ${x}$ ke persamaan: $\\hat{y} = ${a} + ${b}(${x}) = ${a} + ${b * x} = ${y}$. ` +
          `Konstanta ${a} adalah intersep dan ${b} adalah kemiringan garis regresi.`,
      };
    },
  },
  {
    topic: "skala-likert",
    titleTopic: "Persentase skor skala Likert",
    prefix: "soal-umum-skala-likert",
    tags: ["skala-likert", "kuesioner", "persentase"],
    make: (_r, i) => {
      const total = 15 + i; // 16..25
      const pct = (total / 25) * 100;
      const correct = `${fmt(pct, 2)}%`;
      return {
        question:
          `Sebuah kuesioner berisi 5 pernyataan dengan skala Likert 1 sampai 5. Seorang responden memperoleh total ` +
          `skor ${total} dari skor maksimal 25. Persentase skor responden tersebut adalah ...`,
        correct,
        distractors: dist(correct, [
          `${fmt(pct + 4, 2)}%`,
          `${fmt(pct - 4, 2)}%`,
          `${fmt(pct / 2, 2)}%`,
          `${fmt(total, 2)}%`,
          `${fmt(100 - pct, 2)}%`,
          `${fmt(pct + 8, 2)}%`,
        ]),
        explanation:
          `Skor maksimal = 5 pernyataan x 5 = 25. Persentase skor = $\\frac{${total}}{25} \\times 100\\% = ${fmt(pct, 2)}\\%$ ` +
          `dari skor ideal.`,
      };
    },
  },
  {
    topic: "indeks-prestasi",
    titleTopic: "Rata-rata nilai tertimbang (indeks prestasi)",
    prefix: "soal-umum-indeks-prestasi",
    tags: ["statistika", "nilai", "tertimbang"],
    make: (_r, i) => {
      const sksRows = [
        [2, 3, 4], [2, 4, 3], [3, 2, 4], [3, 4, 2], [4, 2, 3],
        [4, 3, 2], [3, 3, 4], [2, 4, 4], [3, 4, 4], [2, 3, 3],
      ];
      const [s1, s2, s3] = sksRows[(i - 1) % sksRows.length];
      const g1 = 2 + ((i - 1) % 3);
      const g2 = 2 + (i % 3);
      const g3 = 2 + ((i + 1) % 3);
      const totalSks = s1 + s2 + s3;
      const weighted = s1 * g1 + s2 * g2 + s3 * g3;
      const ip = weighted / totalSks;
      const correct = fmt(ip, 2);
      return {
        question:
          `Tiga mata kuliah memiliki bobot dan nilai sebagai berikut: mata kuliah A ${s1} sks bernilai ${g1}, ` +
          `mata kuliah B ${s2} sks bernilai ${g2}, dan mata kuliah C ${s3} sks bernilai ${g3}. Indeks prestasi ` +
          `rata-rata tertimbang ketiga mata kuliah tersebut adalah ...`,
        correct,
        distractors: dist(correct, [
          fmt(ip + 0.5, 2),
          fmt(ip - 0.5, 2),
          fmt((g1 + g2 + g3) / 3, 2),
          fmt(weighted / 3, 2),
          fmt(totalSks, 2),
          fmt(ip + 1, 2),
        ]),
        explanation:
          `Jumlahkan hasil kali sks dan nilai: ${s1}(${g1}) + ${s2}(${g2}) + ${s3}(${g3}) = ${weighted}. ` +
          `Total sks = ${s1} + ${s2} + ${s3} = ${totalSks}. Indeks prestasi = $\\frac{${weighted}}{${totalSks}} = ${correct}$.`,
      };
    },
  },
  {
    topic: "estimasi-waktu-belajar",
    titleTopic: "Estimasi total waktu belajar",
    prefix: "soal-umum-estimasi-waktu-belajar",
    tags: ["manajemen-waktu", "estimasi", "belajar"],
    make: (r, i) => {
      const topik = 4 + ((i - 1) % 4);
      const perTopik = pick(r, [30, 45, 60]);
      const latihan = pick(r, [20, 30, 40, 45]);
      const total = topik * perTopik + latihan;
      const correct = `${total} menit`;
      const ctx = CONTEXTS[(i - 1) % CONTEXTS.length];
      return {
        question:
          `Untuk ${ctx}, kamu membagi rencana belajar menjadi ${topik} topik. Setiap topik dialokasikan ${perTopik} menit, ` +
          `ditambah ${latihan} menit untuk latihan soal. Total waktu belajar yang direncanakan adalah ...`,
        correct,
        distractors: dist(correct, [
          `${topik * perTopik} menit`,
          `${total + 30} menit`,
          `${total - 30} menit`,
          `${topik * (perTopik + latihan)} menit`,
          `${total * 2} menit`,
          `${total + 15} menit`,
        ]),
        explanation:
          `Waktu untuk seluruh topik = ${topik} x ${perTopik} = ${topik * perTopik} menit. ` +
          `Tambahkan latihan soal: ${topik * perTopik} + ${latihan} = ${total} menit.`,
      };
    },
  },
  {
    topic: "persentase-peningkatan",
    titleTopic: "Persentase peningkatan nilai",
    prefix: "soal-umum-persentase-peningkatan",
    tags: ["persentase", "rasio", "perubahan"],
    make: (_r, i) => {
      const awals = [40, 50, 80, 100, 120, 150, 200, 250, 300, 400];
      const pcts = [5, 10, 15, 20, 25, 30, 50, 10, 20, 25];
      const awal = awals[(i - 1) % awals.length];
      const pct = pcts[(i - 1) % pcts.length];
      const akhir = awal * (1 + pct / 100);
      const correct = `${pct}%`;
      return {
        question:
          `Sebuah nilai meningkat dari ${fmtInt(awal)} menjadi ${fmtInt(akhir)}. Persentase peningkatan nilai tersebut ` +
          `terhadap nilai awal adalah ...`,
        correct,
        distractors: dist(correct, [
          `${fmt(pct * 2, 2)}%`,
          `${fmt(pct / 2, 2)}%`,
          `${fmt(((akhir - awal) / akhir) * 100, 2)}%`,
          `${fmt(100 - pct, 2)}%`,
          `${fmt(pct + 5, 2)}%`,
          `${fmt(pct + 1, 2)}%`,
        ]),
        explanation:
          `Selisih nilai = ${fmtInt(akhir)} - ${fmtInt(awal)} = ${fmtInt(akhir - awal)}. ` +
          `Persentase peningkatan = $\\frac{${fmtInt(akhir - awal)}}{${fmtInt(awal)}} \\times 100\\% = ${pct}\\%$. ` +
          `Pembagi yang dipakai adalah nilai awal, bukan nilai akhir.`,
      };
    },
  },
];

export function generate(): ProblemSeed[] {
  const out: ProblemSeed[] = [];
  for (const def of TOPICS) {
    for (let i = 1; i <= 10; i++) {
      const draft = def.make(rngFor(`${def.prefix}-${i}`), i);
      out.push(
        buildProblem({
          prefix: def.prefix,
          index: i,
          category: "umum",
          topic: def.topic,
          titleTopic: def.titleTopic,
          difficulty: DIFFICULTY_BY_INDEX[i - 1] ?? "sedang",
          tags: def.tags,
          ...draft,
        }),
      );
    }
  }
  return out;
}
