/**
 * Bank soal Elektronika — 22 topik × 10 varian = 220 soal.
 * Semua jawaban dihitung dari parameter tiap varian; deterministik.
 */
import { buildProblem, fmt, type ProblemDifficulty, type ProblemSeed } from "./problem-kit";

const CATEGORY = "elektronika";

interface Variant {
  tags: string[];
  q: string;
  c: string;
  w: string[];
  e: string;
}

function difficultyFor(index: number): ProblemDifficulty {
  if (index <= 3) return "mudah";
  if (index <= 7) return "sedang";
  return "sulit";
}

function template(prefix: string, topic: string, titleTopic: string, variants: Variant[]): ProblemSeed[] {
  if (variants.length !== 10) {
    throw new Error(`${prefix}: butuh tepat 10 varian, ada ${variants.length}.`);
  }
  return variants.map((v, i) =>
    buildProblem({
      prefix,
      index: i + 1,
      category: CATEGORY,
      topic,
      titleTopic,
      difficulty: difficultyFor(i + 1),
      tags: v.tags,
      question: v.q,
      correct: v.c,
      distractors: v.w,
      explanation: v.e,
    }),
  );
}

const V = (x: number, digits = 2) => `${fmt(x, digits)} V`;
const A = (x: number, digits = 3) => `${fmt(x, digits)} A`;
const mA = (x: number, digits = 2) => `${fmt(x, digits)} mA`;
const W = (x: number, digits = 2) => `${fmt(x, digits)} W`;
const ohm = (x: number, digits = 2) => `${fmt(x, digits)} Ω`;
const ohmTeX = (x: number, digits = 2) => `$${fmt(x, digits)}\\ \\Omega$`;
const Hz = (x: number, digits = 2) => `${fmt(x, digits)} Hz`;
const kHz = (x: number, digits = 3) => `${fmt(x, digits)} kHz`;

const problems: ProblemSeed[] = [];

// 1. Hukum Ohm dan Daya Listrik
problems.push(
  ...template("soal-elektronika-hukum-ohm-daya", "hukum-ohm-daya", "Hukum Ohm dan Daya Listrik", [
    {
      tags: ["listrik-dasar", "hukum-ohm", "arus-listrik"],
      q: `Sebuah resistor ${ohmTeX(6)} dihubungkan pada sumber tegangan $12$ V. Berapa kuat arus yang mengalir melalui resistor tersebut?`,
      c: A(12 / 6),
      w: [A(12 * 6), A(6 / 12), A(12 + 6)],
      e: "Hukum Ohm menyatakan $I = V/R$. Dengan $V = 12$ V dan $R = 6\\ \\Omega$, diperoleh $I = 12/6 = 2$ A.",
    },
    {
      tags: ["listrik-dasar", "hukum-ohm", "tegangan"],
      q: "Arus sebesar $0.5$ A mengalir pada resistor $20\\ \\Omega$. Berapa tegangan pada ujung-ujung resistor tersebut?",
      c: V(0.5 * 20),
      w: [V(0.5 / 20, 3), V(20 / 0.5), V(0.5 + 20)],
      e: "Dari hukum Ohm $V = I \\cdot R = 0.5 \\times 20 = 10$ V.",
    },
    {
      tags: ["listrik-dasar", "hukum-ohm", "hambatan"],
      q: "Tegangan $24$ V diberikan pada sebuah resistor sehingga mengalir arus $0.2$ A. Berapa nilai hambatan resistor tersebut?",
      c: ohm(24 / 0.2),
      w: [ohm(24 * 0.2), ohm(0.2 / 24, 4), ohm(24 + 0.2)],
      e: "Hambatan dihitung dengan $R = V/I = 24/0.2 = 120\\ \\Omega$.",
    },
    {
      tags: ["daya-listrik", "energi-listrik"],
      q: "Sebuah lampu bekerja pada tegangan $12$ V dan menarik arus $2$ A. Berapa daya listrik yang diserap lampu tersebut?",
      c: W(12 * 2),
      w: [W(12 / 2), W(12 + 2), W(2 * 12 * 2)],
      e: "Daya listrik adalah $P = V \\cdot I = 12 \\times 2 = 24$ W.",
    },
    {
      tags: ["daya-listrik", "resistor"],
      q: "Resistor $100\\ \\Omega$ dialiri arus $0.5$ A. Berapa daya yang didisipasi resistor tersebut?",
      c: W(0.25 * 100),
      w: [W(0.5 * 100), W(0.5 * 0.25 * 100), W(100)],
      e: "Gunakan $P = I^2 R = (0.5)^2 \\times 100 = 0.25 \\times 100 = 25$ W.",
    },
    {
      tags: ["daya-listrik", "tegangan-ac"],
      q: "Pemanas listrik memiliki hambatan $1.15\\ \\text{k}\\Omega$ dan dipasang pada tegangan $230$ V. Berapa daya yang diserap pemanas?",
      c: W((230 * 230) / 1150),
      w: [W(230 / 1150, 3), W((230 * 230) / 1150 * 2), W((230 * 230) / 100)],
      e: "Dengan $P = V^2/R$ dan $R = 1150\\ \\Omega$, diperoleh $P = 230^2/1150 = 52900/1150 = 46$ W.",
    },
    {
      tags: ["hukum-ohm", "arus-listrik", "rangkaian"],
      q: "Resistor $150\\ \\Omega$ mula-mula diberi tegangan $12$ V, kemudian tegangan dinaikkan menjadi $18$ V. Jika hambatan tetap, berapa arus yang mengalir ketika tegangan $18$ V?",
      c: mA((18 / 150) * 1000),
      w: [mA((12 / 150) * 1000), mA((18 / 180) * 1000), mA(18 / 150)],
      e: "Hambatan tetap $150\\ \\Omega$, sehingga $I = V/R = 18/150 = 0.12$ A $= 120$ mA. Arus pada $12$ V hanyalah $80$ mA dan tidak dipakai untuk tegangan baru.",
    },
    {
      tags: ["daya-listrik", "energi-listrik", "kwh"],
      q: "Setrika listrik berdaya $1500$ W digunakan selama $20$ menit. Berapa energi listrik yang dikonsumsi dalam satuan kWh?",
      c: "0.5 kWh",
      w: ["30 kWh", "5 kWh", "0.05 kWh"],
      e: "Ubah daya menjadi kW: $1.5$ kW, dan waktu menjadi jam: $20/60 = 1/3$ jam. Energi $= 1.5 \\times 1/3 = 0.5$ kWh.",
    },
    {
      tags: ["daya-listrik", "efisiensi", "motor"],
      q: "Sebuah motor kecil menarik daya listrik $800$ W dari sumber dan menghasilkan daya mekanik $640$ W. Berapa efisiensi motor tersebut?",
      c: "80%",
      w: ["75%", "85%", "20%"],
      e: "Efisiensi $\\eta = P_{keluar}/P_{masuk} \\times 100\\% = 640/800 \\times 100\\% = 80\\%$.",
    },
    {
      tags: ["daya-listrik", "hukum-ohm", "resistor"],
      q: "Resistor $220\\ \\Omega$ dialiri arus $0.5$ A. Berapa daya yang diserap resistor tersebut?",
      c: W(0.25 * 220),
      w: [W(0.5 * 220), W(0.125 * 220), W(220 * 2)],
      e: "Daya dapat dihitung dari $P = I^2R = (0.5)^2 \\times 220 = 0.25 \\times 220 = 55$ W. Nilai $I \\cdot R = 110$ adalah tegangan, bukan daya.",
    },
  ]),
);

// 2. Resistor Seri dan Paralel
const Rser = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const Rpar = (xs: number[]) => 1 / xs.reduce((a, b) => a + 1 / b, 0);

problems.push(
  ...template("soal-elektronika-resistor-seri-paralel", "resistor-seri-paralel", "Resistor Seri dan Paralel", [
    {
      tags: ["resistor", "rangkaian-seri"],
      q: "Tiga resistor masing-masing $10\\ \\Omega$, $20\\ \\Omega$, dan $30\\ \\Omega$ disusun seri. Berapa hambatan pengganti rangkaian tersebut?",
      c: ohm(Rser([10, 20, 30])),
      w: [ohm(Rpar([10, 20, 30])), ohm(30), ohm(10 * 20 * 30)],
      e: "Pada susunan seri hambatan dijumlahkan: $R_{total} = 10 + 20 + 30 = 60\\ \\Omega$.",
    },
    {
      tags: ["resistor", "rangkaian-seri", "hukum-ohm"],
      q: "Resistor $100\\ \\Omega$ dan $220\\ \\Omega$ disusun seri pada sumber $12$ V. Berapa arus yang mengalir dalam rangkaian?",
      c: mA((12 / 320) * 1000),
      w: [A(0.0375), mA(12 / 100 * 1000), mA(12 / 450 * 1000)],
      e: "Hambatan total seri $= 100 + 220 = 320\\ \\Omega$. Arus $I = V/R_{total} = 12/320 = 0.0375$ A $= 37.5$ mA.",
    },
    {
      tags: ["resistor", "rangkaian-paralel"],
      q: "Dua resistor identik masing-masing $100\\ \\Omega$ dipasang paralel. Berapa hambatan pengganti paralelnya?",
      c: ohm(Rpar([100, 100])),
      w: [ohm(200), ohm(25), ohm(10)],
      e: "Untuk dua hambatan sama besar yang paralel, $R_p = R/2 = 100/2 = 50\\ \\Omega$. Pilihan $200\\ \\Omega$ keliru karena menjumlahkan seperti susunan seri.",
    },
    {
      tags: ["resistor", "rangkaian-paralel"],
      q: "Resistor $200\\ \\Omega$ dan $300\\ \\Omega$ dihubungkan paralel. Berapa hambatan pengganti rangkaian tersebut?",
      c: ohm(Rpar([200, 300])),
      w: [ohm(500), ohm(150), ohm(100)],
      e: "$1/R_p = 1/200 + 1/300 = 3/600 + 2/600 = 5/600$, sehingga $R_p = 600/5 = 120\\ \\Omega$. Nilai $500\\ \\Omega$ adalah hasil jika disusun seri.",
    },
    {
      tags: ["resistor", "rangkaian-seri", "pembagi-tegangan"],
      q: "Resistor $470\\ \\Omega$ dan $330\\ \\Omega$ disusun seri pada tegangan total $8$ V. Berapa tegangan pada resistor $330\\ \\Omega$?",
      c: V(8 * (330 / (470 + 330))),
      w: [V(8 * (470 / 800)), V(8), V(8 * (330 / 470))],
      e: "Arus rangkaian $I = 8/(470+330) = 8/800 = 10$ mA. Tegangan pada $330\\ \\Omega$ adalah $V = I \\cdot R = 0.01 \\times 330 = 3.3$ V.",
    },
    {
      tags: ["resistor", "rangkaian-paralel"],
      q: "Resistor $40\\ \\Omega$ dan $60\\ \\Omega$ dipasang paralel. Berapa hambatan penggantinya?",
      c: ohm(Rpar([40, 60])),
      w: [ohm(100), ohm(50), ohm(20)],
      e: "$1/R_p = 1/40 + 1/60 = (3+2)/120 = 5/120$, maka $R_p = 120/5 = 24\\ \\Omega$.",
    },
    {
      tags: ["resistor", "rangkaian-paralel"],
      q: "Tiga resistor $30\\ \\Omega$, $60\\ \\Omega$, dan $60\\ \\Omega$ dirangkai paralel. Berapa hambatan pengganti totalnya?",
      c: ohm(Rpar([30, 60, 60])),
      w: [ohm(150), ohm(30), ohm(20)],
      e: "$1/R_p = 1/30 + 1/60 + 1/60 = 2/60 + 1/60 + 1/60 = 4/60$, sehingga $R_p = 60/4 = 15\\ \\Omega$.",
    },
    {
      tags: ["resistor", "rangkaian-seri", "daya-listrik"],
      q: "Resistor $2\\ \\text{k}\\Omega$ dan $3\\ \\text{k}\\Omega$ disusun seri pada sumber $10$ V. Berapa daya total yang didisipasi kedua resistor?",
      c: "20 mW",
      w: ["50 mW", "2 mW", "200 mW"],
      e: "Hambatan total $= 5000\\ \\Omega$. Daya total $P = V^2/R_{total} = 100/5000 = 0.02$ W $= 20$ mW.",
    },
    {
      tags: ["resistor", "rangkaian-paralel", "pembagi-arus"],
      q: "Resistor $2\\ \\Omega$ dan $3\\ \\Omega$ dipasang paralel, lalu arus total $10$ A masuk ke rangkaian. Berapa arus yang melewati resistor $2\\ \\Omega$?",
      c: A(10 * (3 / (2 + 3))),
      w: [A(10 * (2 / 5)), A(5), A(10)],
      e: "Tegangan paralel $V = I_{total} \\cdot R_p$, dengan $R_p = (2 \\times 3)/(2+3) = 1.2\\ \\Omega$, sehingga $V = 12$ V. Arus pada $2\\ \\Omega$ adalah $12/2 = 6$ A. Cara cepat: $I_2 = I_{total} \\cdot R_{lain}/(R_1+R_2) = 10 \\times 3/5 = 6$ A.",
    },
    {
      tags: ["resistor", "rangkaian-seri", "pembagi-tegangan"],
      q: "Resistor $100\\ \\Omega$, $200\\ \\Omega$, dan $300\\ \\Omega$ dirangkai seri pada sumber $12$ V. Berapa tegangan pada resistor $300\\ \\Omega$?",
      c: V(12 * (300 / 600)),
      w: [V(12 * (100 / 600)), V(12 * (200 / 600)), V(12)],
      e: "Hambatan total $= 100+200+300 = 600\\ \\Omega$ dan arus $I = 12/600 = 0.02$ A. Tegangan pada $300\\ \\Omega$: $V = 0.02 \\times 300 = 6$ V.",
    },
  ]),
);

// 3. Pembagi Tegangan dan Arus
problems.push(
  ...template("soal-elektronika-pembagi-tegangan-arus", "pembagi-tegangan-arus", "Pembagi Tegangan dan Arus", [
    {
      tags: ["pembagi-tegangan", "rangkaian-seri"],
      q: "Pembagi tegangan terdiri atas $R_1 = 10\\ \\text{k}\\Omega$ dan $R_2 = 10\\ \\text{k}\\Omega$ seri dengan masukan $12$ V. Berapa tegangan keluaran yang diambil pada $R_2$?",
      c: V(12 * (10 / 20)),
      w: [V(12), V(12 * (10 / 30)), V(12 * (10 / 40))],
      e: "Karena kedua resistor sama besar, tegangan masukan terbagi dua sama rata: $V_{keluar} = 12 \\times 10\\text{k}/(10\\text{k}+10\\text{k}) = 6$ V.",
    },
    {
      tags: ["pembagi-tegangan", "rangkaian-seri"],
      q: "Rangkaian pembagi tegangan memiliki $R_1 = 4\\ \\text{k}\\Omega$ dan $R_2 = 6\\ \\text{k}\\Omega$. Jika tegangan masukan $12$ V, berapa tegangan pada $R_2$?",
      c: V(12 * (6 / 10)),
      w: [V(12 * (4 / 10)), V(12 * (6 / 12)), V(12 * (4 / 6))],
      e: "$V_{keluar} = V_{in} \\cdot R_2/(R_1+R_2) = 12 \\times 6\\text{k}/10\\text{k} = 7.2$ V.",
    },
    {
      tags: ["pembagi-tegangan", "rangkaian-seri"],
      q: "Pembagi tegangan dengan $R_1 = 1\\ \\text{k}\\Omega$ dan $R_2 = 2\\ \\text{k}\\Omega$ diberi masukan $9$ V. Berapa tegangan keluaran pada $R_2$?",
      c: V(9 * (2 / 3)),
      w: [V(9 * (1 / 3)), V(4.5), V(9)],
      e: "$V_{keluar} = 9 \\times 2\\text{k}/(1\\text{k}+2\\text{k}) = 9 \\times 2/3 = 6$ V.",
    },
    {
      tags: ["pembagi-tegangan", "rangkaian-seri"],
      q: "Pembagi tegangan menggunakan $R_1 = 2.2\\ \\text{k}\\Omega$ dan $R_2 = 3.3\\ \\text{k}\\Omega$ dengan masukan $5$ V. Berapa tegangan pada $R_2$?",
      c: V(5 * (3.3 / 5.5)),
      w: [V(5 * (2.2 / 5.5)), V(2.5), V(5 * (3.3 / 2.2))],
      e: "Total hambatan $= 5.5\\ \\text{k}\\Omega$. $V_{keluar} = 5 \\times 3.3/5.5 = 3$ V.",
    },
    {
      tags: ["pembagi-tegangan", "rangkaian-seri"],
      q: "Pembagi tegangan dengan $R_1 = 6\\ \\text{k}\\Omega$ dan $R_2 = 4\\ \\text{k}\\Omega$ diberi tegangan $15$ V. Berapa tegangan pada $R_2$?",
      c: V(15 * (4 / 10)),
      w: [V(15 * (6 / 10)), V(5), V(7.5)],
      e: "$V_{keluar} = 15 \\times 4\\text{k}/(6\\text{k}+4\\text{k}) = 15 \\times 0.4 = 6$ V.",
    },
    {
      tags: ["pembagi-arus", "rangkaian-paralel"],
      q: "Arus total $6$ mA masuk ke dua cabang paralel $R_1 = 1\\ \\text{k}\\Omega$ dan $R_2 = 2\\ \\text{k}\\Omega$. Berapa arus yang melewati $R_1$?",
      c: mA(6 * (2 / 3)),
      w: [mA(6 * (1 / 3)), mA(3), mA(6)],
      e: "Arus terbagi berbanding terbalik dengan hambatan: $I_1 = I_{total} \\cdot R_2/(R_1+R_2) = 6 \\times 2/(1+2) = 4$ mA. Cabang $R_2$ mendapat $2$ mA.",
    },
    {
      tags: ["pembagi-arus", "rangkaian-paralel"],
      q: "Arus total $0.5$ A mengalir ke cabang paralel $R_1 = 10\\ \\Omega$ dan $R_2 = 40\\ \\Omega$. Berapa arus pada $R_1$?",
      c: A(0.5 * (40 / 50)),
      w: [A(0.5 * (10 / 50)), A(0.25), A(0.5)],
      e: "$I_1 = 0.5 \\times 40/(10+40) = 0.5 \\times 0.8 = 0.4$ A. Hambatan kecil dilewati arus yang lebih besar.",
    },
    {
      tags: ["pembagi-tegangan", "pembebanan"],
      q: "Pembagi tegangan $R_1 = 2\\ \\text{k}\\Omega$ (dari sumber $12$ V ke keluaran) dan $R_2 = 4\\ \\text{k}\\Omega$ (keluaran ke ground) diberi beban $4\\ \\text{k}\\Omega$ paralel dengan $R_2$. Berapa tegangan keluaran berbeban?",
      c: V(12 * (2 / 4)),
      w: [V(12 * (4 / 6)), V(12 * (2 / 6)), V(12)],
      e: "Beban $4\\ \\text{k}\\Omega$ paralel dengan $R_2 = 4\\ \\text{k}\\Omega$ menghasilkan $R_2' = 2\\ \\text{k}\\Omega$. Maka $V_{keluar} = 12 \\times 2\\text{k}/(2\\text{k}+2\\text{k}) = 6$ V. Tanpa beban tegangannya $8$ V.",
    },
    {
      tags: ["pembagi-arus", "rangkaian-paralel"],
      q: "Dua cabang paralel $R_1 = 4\\ \\Omega$ dan $R_2 = 6\\ \\Omega$ dilalui arus total $1.2$ A. Berapa arus yang melalui $R_1$?",
      c: A(1.2 * (6 / 10)),
      w: [A(1.2 * (4 / 10)), A(0.6), A(0.8)],
      e: "$I_1 = I_{total} \\cdot R_2/(R_1+R_2) = 1.2 \\times 6/10 = 0.72$ A. Arus cabang $R_2$ adalah $1.2 - 0.72 = 0.48$ A.",
    },
    {
      tags: ["pembagi-arus", "rangkaian-paralel"],
      q: "Arus total $300$ mA memasuki dua cabang paralel dengan $R_1 = 100\\ \\Omega$ dan $R_2 = 200\\ \\Omega$. Berapa arus pada cabang $R_2$?",
      c: mA(300 * (100 / 300)),
      w: [mA(300 * (200 / 300)), mA(150), mA(50)],
      e: "Cabang dengan hambatan lebih besar dilewati arus lebih kecil: $I_2 = 300 \\times 100/(100+200) = 100$ mA. Cabang $R_1$ mendapat $200$ mA.",
    },
  ]),
);

// 4. Hukum Kirchhoff Loop dan Simpul
problems.push(
  ...template("soal-elektronika-hukum-kirchhoff", "hukum-kirchhoff", "Hukum Kirchhoff Loop dan Simpul", [
    {
      tags: ["hukum-kirchhoff", "kvl", "rangkaian-seri"],
      q: "Sebuah rangkaian loop seri diberi sumber $12$ V. Tegangan jatuh pada $R_1$ terukur $4$ V. Berapa tegangan jatuh pada resistor $R_2$ yang tersusun seri dalam loop yang sama?",
      c: V(12 - 4),
      w: [V(12 + 4), V(4), V(12 / 4)],
      e: "Menurut KVL, jumlah tegangan jatuh pada resistor sama dengan tegangan sumber: $V_{R2} = 12 - 4 = 8$ V.",
    },
    {
      tags: ["hukum-kirchhoff", "kvl"],
      q: "Dalam satu loop tertutup terdapat sumber $9$ V dan tiga resistor seri. Tegangan pada resistor pertama $2.5$ V dan pada resistor kedua $3$ V. Berapa tegangan pada resistor ketiga?",
      c: V(9 - 2.5 - 3),
      w: [V(2.5), V(9 - 2.5), V(9 + 2.5 + 3)],
      e: "KVL: $V_{sumber} = V_1 + V_2 + V_3$. Maka $V_3 = 9 - 2.5 - 3 = 3.5$ V.",
    },
    {
      tags: ["hukum-kirchhoff", "kcl", "simpul"],
      q: "Pada suatu simpul, arus $5$ A masuk dan dua cabang keluar masing-masing $2$ A dan $1$ A. Berapa arus pada cabang ketiga yang keluar dari simpul?",
      c: A(5 - 2 - 1),
      w: [A(5 - 2 + 1), A(5 + 2 + 1), A(2 + 1)],
      e: "KCL menyatakan jumlah arus masuk sama dengan jumlah arus keluar: $I_{masuk} = I_1 + I_2 + I_3$, sehingga $5 = 2 + 1 + I_3$ dan $I_3 = 2$ A.",
    },
    {
      tags: ["hukum-kirchhoff", "kvl", "sumber-tegangan"],
      q: "Dua sumber tegangan $12$ V dan $5$ V dipasang berlawanan arah dalam satu loop seri dengan sebuah resistor. Berapa tegangan jatuh pada resistor tersebut?",
      c: V(12 - 5),
      w: [V(12 + 5), V(5), V(12)],
      e: "Sumber yang berlawanan arah saling mengurangi. KVL: $V_R = 12 - 5 = 7$ V.",
    },
    {
      tags: ["hukum-kirchhoff", "kvl"],
      q: "Loop seri memiliki sumber $18$ V dan tiga resistor. Tegangan jatuh pada dua resistor pertama masing-masing $6$ V dan $4$ V. Berapa tegangan jatuh pada resistor ketiga?",
      c: V(18 - 6 - 4),
      w: [V(6 + 4), V(6), V(18 + 6 + 4)],
      e: "Dengan KVL: $V_3 = V_{sumber} - (V_1 + V_2) = 18 - (6 + 4) = 8$ V.",
    },
    {
      tags: ["hukum-kirchhoff", "kcl"],
      q: "Suatu simpul menerima arus $3$ A dan $2$ A dari dua cabang. Satu cabang keluar membawa $1.5$ A. Berapa arus pada cabang keluar yang lain?",
      c: A(3 + 2 - 1.5),
      w: [A(1.5), A(3 + 2 + 1.5), A(3 + 2)],
      e: "Total arus masuk $= 3 + 2 = 5$ A. Karena total arus keluar harus $5$ A dan satu cabang keluar $1.5$ A, cabang lainnya $5 - 1.5 = 3.5$ A.",
    },
    {
      tags: ["hukum-kirchhoff", "kcl"],
      q: "Sebuah simpul dialiri arus masuk $10$ mA dan $3$ mA. Satu cabang keluar membawa $4$ mA. Berapa arus yang harus keluar melalui cabang terakhir?",
      c: mA(10 + 3 - 4),
      w: [mA(4), mA(10 + 3 + 4), mA(10 - 3 - 4)],
      e: "Total arus masuk $= 10 + 3 = 13$ mA. Arus keluar yang tersisa $= 13 - 4 = 9$ mA.",
    },
    {
      tags: ["hukum-kirchhoff", "kvl", "hukum-ohm"],
      q: "Dua sumber $20$ V dan $8$ V dipasang seri searah dalam satu loop bersama resistor $R_1 = 4\\ \\Omega$ dan $R_2 = 3\\ \\Omega$. Berapa arus yang mengalir dalam loop?",
      c: A((20 + 8) / (4 + 3)),
      w: [A((20 - 8) / 7), A(28 / 4), A(28 / 7 + 0.75)],
      e: "Sumber searah dijumlahkan: $V_{total} = 28$ V. Hambatan total $= 4 + 3 = 7\\ \\Omega$. Arus $I = 28/7 = 4$ A.",
    },
    {
      tags: ["hukum-kirchhoff", "kcl", "simpul"],
      q: "Pada sebuah simpul tercatat arus masuk $12$ mA, sedangkan dua cabang keluar masing-masing $3.5$ mA dan $4.5$ mA. Berapa besar dan arah arus pada cabang keempat?",
      c: "4 mA keluar node",
      w: ["4 mA masuk node", "20 mA keluar node", "5 mA masuk node"],
      e: "Total arus keluar yang sudah ada $= 3.5 + 4.5 = 8$ mA, sedangkan arus masuk $12$ mA. Agar seimbang, selisih $12 - 8 = 4$ mA harus keluar dari node.",
    },
    {
      tags: ["hukum-kirchhoff", "kvl", "hukum-ohm"],
      q: "Tiga resistor $1\\ \\Omega$, $2\\ \\Omega$, dan $3\\ \\Omega$ dirangkai seri pada sumber $12$ V. Berapa tegangan jatuh pada resistor $3\\ \\Omega$?",
      c: V((12 / 6) * 3),
      w: [V((12 / 6) * 2), V((12 / 6) * 1), V(12)],
      e: "Hambatan total $= 1 + 2 + 3 = 6\\ \\Omega$, sehingga arus $I = 12/6 = 2$ A. Tegangan pada $3\\ \\Omega$: $V = I \\cdot R = 2 \\times 3 = 6$ V.",
    },
  ]),
);

// 5. Teorema Thevenin dan Norton
problems.push(
  ...template("soal-elektronika-thevenin-norton", "teorema-thevenin-norton", "Teorema Thevenin dan Norton", [
    {
      tags: ["teorema-thevenin", "pembagi-tegangan"],
      q: "Sumber $12$ V terhubung ke pembagi tegangan $R_1 = 6\\ \\Omega$ dan $R_2 = 6\\ \\Omega$ seri, dengan terminal keluaran diambil paralel pada $R_2$. Berapa tegangan Thevenin $V_{th}$ pada terminal tersebut?",
      c: V(12 * (6 / 12)),
      w: [V(12), V(12 * (6 / 18)), V(9)],
      e: "Tegangan Thevenin adalah tegangan rangkaian terbuka pada terminal, yaitu tegangan pada $R_2$: $V_{th} = 12 \\times 6/(6+6) = 6$ V.",
    },
    {
      tags: ["teorema-thevenin", "hambatan-pengganti"],
      q: "Rangkaian Thevenin terdiri atas sumber $12$ V dengan pembagi $R_1 = 6\\ \\Omega$ dan $R_2 = 6\\ \\Omega$, terminal diambil paralel pada $R_2$. Jika sumber tegangan dimatikan (diganti kawat), berapa hambatan Thevenin $R_{th}$?",
      c: ohm(Rpar([6, 6])),
      w: [ohm(12), ohm(6), ohm(1.5)],
      e: "Saat sumber tegangan dimatikan, sumber menjadi hubung singkat sehingga $R_1$ dan $R_2$ terlihat paralel dari terminal: $R_{th} = 6 \\parallel 6 = 3\\ \\Omega$.",
    },
    {
      tags: ["teorema-norton", "arus-hubung-singkat"],
      q: "Sumber tegangan $12$ V dipasang seri dengan resistor $4\\ \\Omega$, lalu terminal keluar dihubung singkat. Berapa arus Norton $I_N$ (arus hubung singkat) rangkaian tersebut?",
      c: A(12 / 4),
      w: [A(12 * 4), A(4 / 12), A(3 + 1)],
      e: "Arus Norton adalah arus hubung singkat pada terminal: $I_N = V/R = 12/4 = 3$ A.",
    },
    {
      tags: ["teorema-thevenin", "pembagi-tegangan"],
      q: "Pembagi tegangan dengan $R_1 = 2\\ \\text{k}\\Omega$ dan $R_2 = 3\\ \\text{k}\\Omega$ dicatu sumber $10$ V. Terminal keluaran berada paralel pada $R_2$. Berapa tegangan Thevenin-nya?",
      c: V(10 * (3 / 5)),
      w: [V(10 * (2 / 5)), V(5), V(10)],
      e: "$V_{th}$ adalah tegangan rangkaian terbuka pada $R_2$: $V_{th} = 10 \\times 3\\text{k}/(2\\text{k}+3\\text{k}) = 6$ V.",
    },
    {
      tags: ["teorema-thevenin", "hambatan-pengganti"],
      q: "Rangkaian yang sama memiliki sumber $10$ V dengan $R_1 = 2\\ \\text{k}\\Omega$ dan $R_2 = 3\\ \\text{k}\\Omega$, terminal paralel pada $R_2$. Berapa hambatan Thevenin $R_{th}$?",
      c: "1.2 kΩ",
      w: ["5 kΩ", "2 kΩ", "1.5 kΩ"],
      e: "Matikan sumber tegangan (hubung singkat), maka dari terminal $R_1$ dan $R_2$ terlihat paralel: $R_{th} = (2\\text{k} \\times 3\\text{k})/(2\\text{k}+3\\text{k}) = 6/5\\ \\text{k}\\Omega = 1.2\\ \\text{k}\\Omega$.",
    },
    {
      tags: ["teorema-norton", "arus-hubung-singkat"],
      q: "Sebuah sumber $10$ V memiliki resistor seri $2\\ \\Omega$. Terminal keluar dihubungkan singkat. Berapa arus hubung singkat yang mengalir?",
      c: A(10 / 2),
      w: [A(10 / 5), A(2 / 10), A(10)],
      e: "Hubung singkat membuat seluruh tegangan sumber jatuh pada resistor seri. $I_{sc} = 10/2 = 5$ A. Arus inilah $I_N$ rangkaian.",
    },
    {
      tags: ["teorema-thevenin", "beban"],
      q: "Rangkaian ekuivalen Thevenin memiliki $V_{th} = 9$ V dan $R_{th} = 3\\ \\Omega$. Jika dihubungkan beban $R_L = 6\\ \\Omega$, berapa arus yang mengalir pada beban?",
      c: A(9 / (3 + 6)),
      w: [A(9 / 3), A(9 / 6), A(0.5)],
      e: "Arus beban $I_L = V_{th}/(R_{th} + R_L) = 9/(3+6) = 1$ A.",
    },
    {
      tags: ["teorema-thevenin", "beban", "pembagi-tegangan"],
      q: "Sumber $24$ V dengan $R_1 = 4\\ \\Omega$ dan $R_2 = 12\\ \\Omega$ membentuk pembagi tegangan; terminal diambil paralel pada $R_2$. Bila terminal diberi beban $6\\ \\Omega$, berapa arus pada beban?",
      c: A(((24 * 12) / 16) / (Rpar([4, 12]) + 6)),
      w: [A(1.5), A(4), A(1.2)],
      e: "$V_{th} = 24 \\times 12/(4+12) = 18$ V dan $R_{th} = 4 \\parallel 12 = 3\\ \\Omega$. Arus beban $= 18/(3+6) = 2$ A.",
    },
    {
      tags: ["teorema-norton", "beban"],
      q: "Rangkaian ekuivalen Norton memiliki $I_N = 6$ A dan $R_N = 2\\ \\Omega$. Bila dipasang beban $R_L = 4\\ \\Omega$, berapa tegangan pada beban tersebut?",
      c: V(6 * Rpar([2, 4])),
      w: [V(6 * 4), V(6 * 2), V(6)],
      e: "Ubah ke bentuk tegangan: $V_{th} = I_N R_N = 6 \\times 2 = 12$ V. Tegangan beban $= V_{th} \\cdot R_L/(R_N + R_L) = 12 \\times 4/6 = 8$ V. Cara lain: $V = I_N (R_N \\parallel R_L) = 6 \\times (8/6) = 8$ V.",
    },
    {
      tags: ["teorema-thevenin", "daya-maksimum"],
      q: "Rangkaian Thevenin memiliki $V_{th} = 6$ V dan $R_{th} = 2\\ \\Omega$. Berapa hambatan beban $R_L$ agar daya yang diserap beban mencapai maksimum?",
      c: ohm(2),
      w: [ohm(3), ohm(4), ohm(6)],
      e: "Teorema transfer daya maksimum menyatakan beban menyerap daya maksimum saat $R_L = R_{th}$. Jadi $R_L = 2\\ \\Omega$, dan daya maksimumnya $P_{max} = V_{th}^2/(4R_{th}) = 36/8 = 4.5$ W.",
    },
  ]),
);

// 6. Teorema Superposisi
problems.push(
  ...template("soal-elektronika-superposisi", "superposisi", "Teorema Superposisi", [
    {
      tags: ["superposisi", "sumber-tegangan"],
      q: "Sumber $12$ V saja menghasilkan arus $3$ A pada sebuah resistor. Sumber $6$ V saja menghasilkan arus $1.5$ A searah dengan arus pertama. Berapa arus total saat kedua sumber bekerja bersama?",
      c: A(3 + 1.5),
      w: [A(1.5), A(3), A(9)],
      e: "Superposisi menjumlahkan kontribusi tiap sumber secara aljabar. Karena searah, $I_{total} = 3 + 1.5 = 4.5$ A.",
    },
    {
      tags: ["superposisi", "sumber-tegangan"],
      q: "Dua sumber bekerja pada rangkaian linear. Sumber pertama saja menghasilkan arus $4$ A ke kanan pada cabang, sedangkan sumber kedua saja menghasilkan $1.5$ A ke kiri pada cabang yang sama. Berapa arus total pada cabang?",
      c: A(4 - 1.5),
      w: [A(4 + 1.5), A(1.5), A(4)],
      e: "Kontribusi berlawanan arah sehingga dikurangkan: $I_{total} = 4 - 1.5 = 2.5$ A ke kanan.",
    },
    {
      tags: ["superposisi", "hukum-ohm"],
      q: "Resistor $3\\ \\Omega$ dipengaruhi dua sumber seri searah. Sumber $12$ V saja menghasilkan arus $4$ A; sumber $6$ V saja menghasilkan arus $2$ A. Berapa arus total pada resistor?",
      c: A(4 + 2),
      w: [A(2), A(4), A(9)],
      e: "Dengan superposisi, tiap sumber dihitung sendiri lalu dijumlahkan bila searah: $I_{total} = 12/3 + 6/3 = 4 + 2 = 6$ A.",
    },
    {
      tags: ["superposisi", "sumber-tegangan"],
      q: "Sumber $9$ V saja memberikan tegangan $+3$ V pada sebuah resistor. Sumber $6$ V saja memberikan tegangan $-2$ V (berlawanan polaritas) pada resistor yang sama. Berapa tegangan totalnya?",
      c: V(3 - 2),
      w: [V(3 + 2), V(3), V(2)],
      e: "Superposisi tegangan: $V_{total} = V_1 + V_2 = 3 + (-2) = 1$ V.",
    },
    {
      tags: ["superposisi", "sumber-arus"],
      q: "Sumber arus $6$ A saja menyumbang arus $2$ A pada sebuah cabang. Sumber tegangan $12$ V saja menyumbang $1$ A searah pada cabang tersebut. Berapa total arus cabang?",
      c: A(2 + 1),
      w: [A(2 + 1 + 6), A(2 - 1), A(2)],
      e: "Gunakan superposisi: kontribusi sumber arus $2$ A dan sumber tegangan $1$ A searah, sehingga $I_{total} = 2 + 1 = 3$ A.",
    },
    {
      tags: ["superposisi", "sumber-arus"],
      q: "Pada satu cabang, sumber pertama menyumbang arus $3$ A ke kanan dan sumber kedua menyumbang $5$ A ke kiri. Berapa besar arus resultan dan arahnya?",
      c: "2 A ke kiri",
      w: ["2 A ke kanan", "8 A ke kiri", "3 A ke kiri"],
      e: "Kontribusi berlawanan arah: $5 - 3 = 2$ A searah kontribusi yang lebih besar, yaitu ke kiri.",
    },
    {
      tags: ["superposisi", "sumber-tegangan", "analisis-node"],
      q: "Dua sumber terhubung ke satu node beban: $V_1 = 12$ V melalui $R_1 = 2\\ \\Omega$ dan $V_2 = 6$ V melalui $R_2 = 2\\ \\Omega$. Dari node ke ground terpasang $R_3 = 4\\ \\Omega$. Dengan superposisi, berapa tegangan node tersebut?",
      c: V(12 * (Rpar([2, 4]) / (2 + Rpar([2, 4]))) + 6 * (Rpar([2, 4]) / (2 + Rpar([2, 4])))),
      w: [V(9), V(6), V(4.8)],
      e: "Matikan $V_2$: $R_2 \\parallel R_3 = 2 \\parallel 4 = 4/3\\ \\Omega$, kontribusi $V_1 = 12 \\times (4/3)/(2 + 4/3) = 4.8$ V. Matikan $V_1$: kontribusi $V_2 = 6 \\times (4/3)/(2 + 4/3) = 2.4$ V. Total $= 4.8 + 2.4 = 7.2$ V.",
    },
    {
      tags: ["superposisi", "sumber-tegangan"],
      q: "Node beban dicatu $V_1 = 10$ V melalui $R_1 = 1\\ \\Omega$ dan $V_2 = 5$ V melalui $R_2 = 4\\ \\Omega$, dengan $R_3 = 4\\ \\Omega$ dari node ke ground. Berapa tegangan node hasil superposisi?",
      c: V(10 * (2 / 3) + 5 * (0.8 / 4.8)),
      w: [V(10 * (2 / 3)), V(5 * (0.8 / 4.8)), V(5)],
      e: "Kontribusi $V_1$: $R_2 \\parallel R_3 = 2\\ \\Omega$, sehingga $V_1' = 10 \\times 2/(1+2) = 6.667$ V. Kontribusi $V_2$: $R_1 \\parallel R_3 = 0.8\\ \\Omega$, sehingga $V_2' = 5 \\times 0.8/(4+0.8) = 0.833$ V. Total $= 7.5$ V.",
    },
    {
      tags: ["superposisi", "sumber-tegangan"],
      q: "Dua sumber dicampur pada satu node: $V_1 = 15$ V melalui $R_1 = 3\\ \\Omega$ dan $V_2 = 10$ V melalui $R_2 = 2\\ \\Omega$. Resistor $R_3 = 6\\ \\Omega$ menghubungkan node ke ground. Berapa tegangan node?",
      c: V(15 * (1.5 / 4.5) + 10 * (2 / 4)),
      w: [V(15 * (1.5 / 4.5)), V(2.5), V(7.5)],
      e: "Kontribusi $V_1$: $R_2 \\parallel R_3 = 2 \\parallel 6 = 1.5\\ \\Omega$, maka $V_1' = 15 \\times 1.5/(3+1.5) = 5$ V. Kontribusi $V_2$: $R_1 \\parallel R_3 = 2\\ \\Omega$, maka $V_2' = 10 \\times 2/(2+2) = 5$ V. Total $= 10$ V.",
    },
    {
      tags: ["superposisi", "sumber-tegangan"],
      q: "Dua sumber identik $12$ V masing-masing terhubung melalui $R_1 = R_2 = 6\\ \\Omega$ ke satu node, dan $R_3 = 3\\ \\Omega$ terpasang dari node ke ground. Berapa tegangan node tersebut?",
      c: V(12 * (Rpar([6, 3]) / (6 + Rpar([6, 3]))) * 2),
      w: [V(3), V(12), V(4.5)],
      e: "Karena simetris, tiap sumber menyumbang sama besar. Untuk satu sumber: $6 \\parallel 3 = 2\\ \\Omega$, kontribusi $= 12 \\times 2/(6+2) = 3$ V. Dua sumber searah: $V_{node} = 3 + 3 = 6$ V.",
    },
  ]),
);

// 7. Rangkaian RC
const tauRC = (R: number, C: number) => R * C;
const ms = (seconds: number, digits = 2) => `${fmt(seconds * 1000, digits)} ms`;

problems.push(
  ...template("soal-elektronika-rangkaian-rc", "rangkaian-rc", "Rangkaian RC dan Konstanta Waktu", [
    {
      tags: ["rangkaian-rc", "konstanta-waktu", "kapasitor"],
      q: "Rangkaian RC seri terdiri atas resistor $10\\ \\text{k}\\Omega$ dan kapasitor $100\\ \\mu\\text{F}$. Berapa konstanta waktu rangkaian tersebut?",
      c: "1 s",
      w: ["0.1 s", "10 s", "1 ms"],
      e: "Konstanta waktu $\\tau = RC = (10 \\times 10^3)(100 \\times 10^{-6}) = 1$ s.",
    },
    {
      tags: ["rangkaian-rc", "konstanta-waktu"],
      q: "Resistor $4.7\\ \\text{k}\\Omega$ dirangkai seri dengan kapasitor $10\\ \\mu\\text{F}$. Berapa konstanta waktu rangkaian RC tersebut?",
      c: ms(tauRC(4700, 10e-6), 1),
      w: ["4.7 ms", "470 ms", "47 µs"],
      e: "$\\tau = RC = 4700 \\times 10 \\times 10^{-6} = 0.047$ s $= 47$ ms.",
    },
    {
      tags: ["rangkaian-rc", "konstanta-waktu"],
      q: "Kapasitor $1\\ \\mu\\text{F}$ dihubungkan seri dengan resistor $1\\ \\text{k}\\Omega$. Berapa konstanta waktu rangkaian?",
      c: "1 ms",
      w: ["1 s", "0.1 ms", "10 ms"],
      e: "$\\tau = RC = (10^3)(10^{-6}) = 10^{-3}$ s $= 1$ ms.",
    },
    {
      tags: ["rangkaian-rc", "konstanta-waktu"],
      q: "Rangkaian pengisian kapasitor memakai resistor $100\\ \\text{k}\\Omega$ dan kapasitor $2.2\\ \\mu\\text{F}$. Berapa konstanta waktunya?",
      c: ms(tauRC(100000, 2.2e-6), 0),
      w: ["22 ms", "2.2 s", "220 µs"],
      e: "$\\tau = RC = 10^5 \\times 2.2 \\times 10^{-6} = 0.22$ s $= 220$ ms.",
    },
    {
      tags: ["rangkaian-rc", "pengisian-kapasitor"],
      q: "Kapasitor dalam rangkaian RC seri diisi dari sumber $10$ V. Setelah tepat satu konstanta waktu ($t = \\tau$), berapa tegangan pada kapasitor?",
      c: V(10 * (1 - Math.exp(-1))),
      w: [V(10 * Math.exp(-1)), V(5), V(10)],
      e: "Tegangan pengisian $V_C(t) = V_s(1 - e^{-t/\\tau})$. Pada $t = \\tau$: $V_C = 10(1 - e^{-1}) = 10 \\times 0.6321 = 6.32$ V.",
    },
    {
      tags: ["rangkaian-rc", "pengisian-kapasitor"],
      q: "Kapasitor $100\\ \\mu\\text{F}$ diisi melalui resistor $5\\ \\text{k}\\Omega$ dari sumber $12$ V. Berapa tegangan kapasitor setelah $1$ s?",
      c: V(12 * (1 - Math.exp(-1 / tauRC(5000, 100e-6)))),
      w: [V(12 * (1 - Math.exp(-1))), V(12 * (1 - Math.exp(-3))), V(6)],
      e: "$\\tau = 5000 \\times 100\\ \\mu\\text{F} = 0.5$ s, sehingga $t = 1$ s $= 2\\tau$. $V_C = 12(1 - e^{-2}) = 12 \\times 0.8647 = 10.38$ V.",
    },
    {
      tags: ["rangkaian-rc", "pengisian-kapasitor"],
      q: "Sebuah rangkaian RC memiliki konstanta waktu $0.5$ s. Berapa lama waktu yang diperlukan agar kapasitor terisi hingga sekitar $95\\%$ dari tegangan sumber (pendekatan $3\\tau$)?",
      c: "1.5 s",
      w: ["0.5 s", "1 s", "5 s"],
      e: "Setelah $3\\tau$, kapasitor terisi $1 - e^{-3} = 0.9502$, yaitu sekitar $95\\%$. Maka $t = 3 \\times 0.5 = 1.5$ s.",
    },
    {
      tags: ["rangkaian-rc", "arus-pengisian"],
      q: "Kapasitor $50\\ \\mu\\text{F}$ yang mula-mula kosong diisi melalui resistor $2\\ \\text{k}\\Omega$ dari sumber $10$ V. Berapa arus pengisian pada saat saklar baru ditutup ($t = 0$)?",
      c: mA((10 / 2000) * 1000),
      w: [mA(0), mA((10 / 4000) * 1000), mA((10 / 200) * 1000)],
      e: "Pada $t = 0$, kapasitor belum bermuatan sehingga tegangannya $0$ V dan berperilaku seperti hubung singkat. Arus awal $I_0 = V/R = 10/2000 = 5$ mA.",
    },
    {
      tags: ["rangkaian-rc", "pengisian-kapasitor"],
      q: "Resistor $100\\ \\text{k}\\Omega$ dan kapasitor $10\\ \\mu\\text{F}$ diseri pada sumber $20$ V. Berapa tegangan kapasitor setelah saklar ditutup selama $1$ s?",
      c: V(20 * (1 - Math.exp(-1 / tauRC(100000, 10e-6)))),
      w: [V(20 * Math.exp(-1)), V(10), V(20)],
      e: "$\\tau = 10^5 \\times 10^{-5} = 1$ s. Maka $t = 1$ s $= \\tau$ dan $V_C = 20(1 - e^{-1}) = 20 \\times 0.6321 = 12.64$ V.",
    },
    {
      tags: ["rangkaian-rc", "energi-kapasitor"],
      q: "Kapasitor $100\\ \\mu\\text{F}$ telah terisi penuh hingga tegangan $12$ V. Berapa energi yang tersimpan dalam kapasitor tersebut?",
      c: "7.2 mJ",
      w: ["14.4 mJ", "0.72 mJ", "72 mJ"],
      e: "Energi kapasitor $E = \\tfrac{1}{2}CV^2 = 0.5 \\times 100 \\times 10^{-6} \\times 12^2 = 0.5 \\times 10^{-4} \\times 144 = 7.2 \\times 10^{-3}$ J $= 7.2$ mJ.",
    },
  ]),
);

// 8. Rangkaian RL
const tauRL = (L: number, R: number) => L / R;

problems.push(
  ...template("soal-elektronika-rangkaian-rl", "rangkaian-rl", "Rangkaian RL dan Konstanta Waktu", [
    {
      tags: ["rangkaian-rl", "konstanta-waktu", "induktor"],
      q: "Induktor $100\\ \\text{mH}$ dirangkai seri dengan resistor $10\\ \\Omega$. Berapa konstanta waktu rangkaian RL tersebut?",
      c: ms(tauRL(0.1, 10), 1),
      w: ["1 ms", "100 ms", "10 s"],
      e: "$\\tau = L/R = 0.1/10 = 0.01$ s $= 10$ ms.",
    },
    {
      tags: ["rangkaian-rl", "konstanta-waktu"],
      q: "Induktor $4\\ \\text{H}$ dihubungkan seri dengan resistor $200\\ \\Omega$. Berapa konstanta waktu rangkaian?",
      c: ms(tauRL(4, 200), 1),
      w: ["2 ms", "200 ms", "40 ms"],
      e: "$\\tau = L/R = 4/200 = 0.02$ s $= 20$ ms.",
    },
    {
      tags: ["rangkaian-rl", "konstanta-waktu"],
      q: "Resistor $25\\ \\Omega$ dan induktor $50\\ \\text{mH}$ disusun seri. Berapa konstanta waktu rangkaian RL?",
      c: ms(tauRL(0.05, 25), 1),
      w: ["20 ms", "0.5 ms", "5 ms"],
      e: "$\\tau = L/R = 0.05/25 = 0.002$ s $= 2$ ms.",
    },
    {
      tags: ["rangkaian-rl", "konstanta-waktu"],
      q: "Induktor $470\\ \\mu\\text{H}$ dirangkai seri dengan resistor $47\\ \\Omega$. Berapa konstanta waktu rangkaian?",
      c: "10 µs",
      w: ["1 µs", "100 µs", "10 ms"],
      e: "$\\tau = L/R = 470 \\times 10^{-6}/47 = 10 \\times 10^{-6}$ s $= 10\\ \\mu$s.",
    },
    {
      tags: ["rangkaian-rl", "konstanta-waktu"],
      q: "Induktor $0.5\\ \\text{H}$ dan resistor $2\\ \\Omega$ disusun seri. Berapa konstanta waktu rangkaian RL?",
      c: ms(tauRL(0.5, 2), 0),
      w: ["0.5 s", "4 s", "125 ms"],
      e: "$\\tau = L/R = 0.5/2 = 0.25$ s $= 250$ ms.",
    },
    {
      tags: ["rangkaian-rl", "arus-tunak"],
      q: "Rangkaian RL seri dengan resistor $10\\ \\Omega$ dan induktor $20\\ \\text{mH}$ dihubungkan ke sumber DC $12$ V. Setelah lama (kondisi tunak), berapa arus yang mengalir?",
      c: A(12 / 10),
      w: [A(0), A(12 / 2), A(0.6)],
      e: "Pada kondisi tunak induktor berperilaku seperti kawat (tegangan nol), sehingga arus hanya ditentukan resistor: $I = V/R = 12/10 = 1.2$ A.",
    },
    {
      tags: ["rangkaian-rl", "transien", "induktor"],
      q: "Rangkaian RL seri dengan $L = 200\\ \\text{mH}$ dan $R = 40\\ \\Omega$ dihubungkan ke sumber $20$ V. Berapa arus rangkaian tepat setelah $5$ ms (satu konstanta waktu)?",
      c: A((20 / 40) * (1 - Math.exp(-1))),
      w: [A(20 / 40), A((20 / 40) * (1 - Math.exp(-2))), A((20 / 40) * Math.exp(-1))],
      e: "$\\tau = L/R = 0.2/40 = 5$ ms dan arus tunak $I_{ss} = 20/40 = 0.5$ A. Pada $t = \\tau$: $I = I_{ss}(1 - e^{-1}) = 0.5 \\times 0.6321 = 0.316$ A.",
    },
    {
      tags: ["rangkaian-rl", "transien"],
      q: "Sebuah rangkaian RL memiliki konstanta waktu $4$ ms. Berapa waktu yang diperlukan agar arus mendekati nilai tunak (pendekatan $5\\tau$)?",
      c: "20 ms",
      w: ["4 ms", "8 ms", "40 ms"],
      e: "Setelah $5\\tau$, arus mencapai $1 - e^{-5} = 99.3\\%$ dari nilai tunak. Waktu $= 5 \\times 4 = 20$ ms.",
    },
    {
      tags: ["rangkaian-rl", "konstanta-waktu"],
      q: "Induktor $1.5\\ \\text{H}$ dipasang seri dengan resistor $30\\ \\Omega$. Berapa konstanta waktu rangkaian?",
      c: ms(tauRL(1.5, 30), 0),
      w: ["5 ms", "500 ms", "45 ms"],
      e: "$\\tau = L/R = 1.5/30 = 0.05$ s $= 50$ ms.",
    },
    {
      tags: ["rangkaian-rl", "laju-arus", "induktor"],
      q: "Rangkaian seri induktor $100\\ \\text{mH}$ dan resistor $5\\ \\Omega$ dihubungkan ke sumber $10$ V. Berapa laju perubahan arus $dI/dt$ tepat setelah saklar ditutup?",
      c: "100 A/s",
      w: ["10 A/s", "2 A/s", "200 A/s"],
      e: "Pada saat awal arus masih nol sehingga tegangan resistor nol; seluruh tegangan sumber jatuh pada induktor: $V = L\\,dI/dt$, maka $dI/dt = 10/0.1 = 100$ A/s.",
    },
  ]),
);

// 9. Resonansi RLC
const resonateHz = (L: number, C: number) => 1 / (2 * Math.PI * Math.sqrt(L * C));

problems.push(
  ...template("soal-elektronika-resonansi-rlc", "resonansi-rlc", "Resonansi RLC dan Frekuensi Resonansi", [
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Rangkaian RLC seri memiliki induktor $10\\ \\text{mH}$ dan kapasitor $10\\ \\mu\\text{F}$. Berapa frekuensi resonansinya?",
      c: Hz(resonateHz(10e-3, 10e-6), 1),
      w: ["3.183 kHz", "159.2 Hz", "1.007 kHz"],
      e: "$f_0 = \\frac{1}{2\\pi\\sqrt{LC}} = \\frac{1}{2\\pi\\sqrt{10^{-4} \\times 10^{-5}}} = \\frac{1}{2\\pi \\times 3.162 \\times 10^{-4}} = 503.3$ Hz.",
    },
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Induktor $100\\ \\text{mH}$ dan kapasitor $10\\ \\mu\\text{F}$ membentuk rangkaian resonansi seri. Berapa frekuensi resonansinya?",
      c: Hz(resonateHz(0.1, 10e-6), 2),
      w: ["31.83 Hz", "1.000 kHz", "79.58 Hz"],
      e: "$LC = 0.1 \\times 10^{-5} = 10^{-6}$, sehingga $\\sqrt{LC} = 10^{-3}$. $f_0 = 1/(2\\pi \\times 10^{-3}) = 159.15$ Hz.",
    },
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Rangkaian resonansi menggunakan induktor $1\\ \\text{H}$ dan kapasitor $4\\ \\mu\\text{F}$. Berapa frekuensi resonansinya?",
      c: Hz(resonateHz(1, 4e-6), 2),
      w: ["159.2 Hz", "39.79 Hz", "318.3 Hz"],
      e: "$LC = 1 \\times 4 \\times 10^{-6} = 4 \\times 10^{-6}$ dan $\\sqrt{LC} = 2 \\times 10^{-3}$. Maka $f_0 = 1/(2\\pi \\times 0.002) = 79.58$ Hz.",
    },
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Induktor $10\\ \\text{mH}$ dirangkai seri dengan kapasitor $1\\ \\mu\\text{F}$. Berapa frekuensi resonansi rangkaian tersebut?",
      c: kHz(resonateHz(10e-3, 1e-6) / 1000, 3),
      w: ["3.183 kHz", "796 Hz", "15.92 kHz"],
      e: "$LC = 0.01 \\times 10^{-6} = 10^{-8}$, $\\sqrt{LC} = 10^{-4}$. $f_0 = 1/(2\\pi \\times 10^{-4}) = 1591.5$ Hz $= 1.592$ kHz.",
    },
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Rangkaian RLC seri memakai induktor $2\\ \\text{mH}$ dan kapasitor $0.2\\ \\mu\\text{F}$. Berapa frekuensi resonansinya?",
      c: kHz(resonateHz(2e-3, 0.2e-6) / 1000, 3),
      w: ["3.979 kHz", "15.92 kHz", "1.592 kHz"],
      e: "$LC = 2 \\times 10^{-3} \\times 2 \\times 10^{-7} = 4 \\times 10^{-10}$ dan $\\sqrt{LC} = 2 \\times 10^{-5}$. $f_0 = 1/(2\\pi \\times 2 \\times 10^{-5}) = 7957.7$ Hz $= 7.958$ kHz.",
    },
    {
      tags: ["resonansi-rlc", "kapasitor"],
      q: "Frekuensi resonansi rangkaian RLC seri dikehendaki $1000$ Hz dengan induktor $10\\ \\text{mH}$. Berapa nilai kapasitor yang diperlukan?",
      c: "2.533 µF",
      w: ["25.33 µF", "0.2533 µF", "1.592 µF"],
      e: "Pada resonansi $\\omega_0 = 2\\pi f_0 = 6283.2$ rad/s dan $C = 1/(\\omega_0^2 L) = 1/((6283.2)^2 \\times 0.01) = 2.533 \\times 10^{-6}$ F $= 2.533\\ \\mu$F.",
    },
    {
      tags: ["resonansi-rlc", "faktor-kualitas"],
      q: "Rangkaian RLC seri memiliki $R = 10\\ \\Omega$, $L = 10\\ \\text{mH}$, dan $C = 1\\ \\mu\\text{F}$. Berapa faktor kualitas $Q$ rangkaian tersebut?",
      c: "10",
      w: ["100", "1", "0.1"],
      e: "Untuk RLC seri, $Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}} = \\frac{1}{10}\\sqrt{\\frac{0.01}{10^{-6}}} = \\frac{1}{10} \\times 100 = 10$.",
    },
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Induktor $8\\ \\text{mH}$ dan kapasitor $2\\ \\mu\\text{F}$ disusun seri dalam rangkaian resonansi. Berapa frekuensi resonansinya?",
      c: kHz(resonateHz(8e-3, 2e-6) / 1000, 3),
      w: ["2.516 kHz", "629.1 Hz", "7.906 kHz"],
      e: "$LC = 8 \\times 10^{-3} \\times 2 \\times 10^{-6} = 1.6 \\times 10^{-8}$, $\\sqrt{LC} = 1.2649 \\times 10^{-4}$. $f_0 = 1/(2\\pi \\times 1.2649 \\times 10^{-4}) = 1258.3$ Hz $= 1.258$ kHz.",
    },
    {
      tags: ["resonansi-rlc", "induktor"],
      q: "Rangkaian RLC seri harus beresonansi pada $500$ Hz dengan kapasitor $1\\ \\mu\\text{F}$. Berapa induktansi yang diperlukan?",
      c: "101.3 mH",
      w: ["10.13 mH", "1.013 H", "50.66 mH"],
      e: "$\\omega_0 = 2\\pi \\times 500 = 3141.6$ rad/s. Dari $\\omega_0^2 = 1/(LC)$ diperoleh $L = 1/(\\omega_0^2 C) = 1/((3141.6)^2 \\times 10^{-6}) = 0.1013$ H $= 101.3$ mH.",
    },
    {
      tags: ["resonansi-rlc", "frekuensi-resonansi"],
      q: "Rangkaian resonansi dengan $L = 10\\ \\text{mH}$ dan $C = 10\\ \\mu\\text{F}$ beresonansi pada $f_0$. Jika kapasitor diganti menjadi $1\\ \\mu\\text{F}$ tanpa mengubah induktor, berapa frekuensi resonansi barunya?",
      c: kHz(resonateHz(10e-3, 1e-6) / 1000, 3),
      w: [Hz(resonateHz(10e-3, 10e-6), 1), "5.033 kHz", "159.2 Hz"],
      e: "Kapasitansi turun menjadi $1/10$, maka $f_0$ naik menjadi $\\sqrt{10}$ kali semula: $f_0' = 503.3 \\times \\sqrt{10} = 1591.5$ Hz $= 1.592$ kHz.",
    },
  ]),
);

// 10. Impedansi AC dan Fasor
problems.push(
  ...template("soal-elektronika-impedansi-ac", "impedansi-ac", "Impedansi AC dan Fasor", [
    {
      tags: ["impedansi-ac", "reaktansi-induktif"],
      q: "Rangkaian seri terdiri atas resistor $100\\ \\Omega$ dan reaktansi induktif $100\\ \\Omega$. Berapa besar impedansi rangkaian tersebut?",
      c: ohm(Math.hypot(100, 100), 1),
      w: [ohm(200), ohm(100), ohm(70.7)],
      e: "Impedansi R dan $X_L$ seri: $|Z| = \\sqrt{R^2 + X_L^2} = \\sqrt{100^2 + 100^2} = 141.4\\ \\Omega$. Nilai $200\\ \\Omega$ keliru karena menjumlahkan langsung seperti hambatan seri DC.",
    },
    {
      tags: ["impedansi-ac", "reaktansi-induktif"],
      q: "Induktor $0.1\\ \\text{H}$ dipasang pada sumber AC berfrekuensi $50$ Hz. Berapa reaktansi induktifnya?",
      c: ohm(2 * Math.PI * 50 * 0.1),
      w: [ohm(Math.PI * 50 * 0.1), ohm(2 * Math.PI * 50 * 0.1 / 10), ohm(2 * Math.PI * 50 * 0.1 * 10)],
      e: "$X_L = 2\\pi f L = 2\\pi \\times 50 \\times 0.1 = 31.42\\ \\Omega$.",
    },
    {
      tags: ["impedansi-ac", "reaktansi-kapasitif"],
      q: "Kapasitor $10\\ \\mu\\text{F}$ dirangkai pada sumber AC berfrekuensi $50$ Hz. Berapa reaktansi kapasitifnya?",
      c: ohm(1 / (2 * Math.PI * 50 * 10e-6)),
      w: [ohm(1 / (2 * Math.PI * 50 * 10e-6) / 2, 1), ohm(1 / (2 * Math.PI * 50 * 10e-6) / 10, 2), ohm(1 / (2 * Math.PI * 50 * 10e-6) * 10, 0)],
      e: "$X_C = \\frac{1}{2\\pi f C} = \\frac{1}{2\\pi \\times 50 \\times 10 \\times 10^{-6}} = 318.3\\ \\Omega$.",
    },
    {
      tags: ["impedansi-ac", "segitiga-impedansi"],
      q: "Resistor $30\\ \\Omega$ diseri dengan reaktansi induktif $40\\ \\Omega$. Berapa besar impedansi rangkaian?",
      c: ohm(Math.hypot(30, 40)),
      w: [ohm(70), ohm(10), ohm(35)],
      e: "$|Z| = \\sqrt{R^2 + X_L^2} = \\sqrt{30^2 + 40^2} = \\sqrt{900 + 1600} = 50\\ \\Omega$.",
    },
    {
      tags: ["impedansi-ac", "reaktansi-kapasitif"],
      q: "Rangkaian seri berisi resistor $60\\ \\Omega$ dan reaktansi kapasitif $80\\ \\Omega$. Berapa besar impedansinya?",
      c: ohm(Math.hypot(60, 80)),
      w: [ohm(140), ohm(20), ohm(70)],
      e: "Karena reaktansi kapasitif berfase $-90^\\circ$, besar impedansi $|Z| = \\sqrt{R^2 + X_C^2} = \\sqrt{60^2 + 80^2} = 100\\ \\Omega$.",
    },
    {
      tags: ["impedansi-ac", "reaktansi-induktif"],
      q: "Induktor $50\\ \\text{mH}$ digunakan pada sumber AC $60$ Hz. Berapa reaktansi induktifnya?",
      c: ohm(2 * Math.PI * 60 * 0.05),
      w: [ohm(2 * Math.PI * 60 * 0.05 / 2), ohm(2 * Math.PI * 60 * 0.05 / 10), ohm(2 * Math.PI * 60 * 0.05 * 10)],
      e: "$X_L = 2\\pi f L = 2\\pi \\times 60 \\times 0.05 = 18.85\\ \\Omega$.",
    },
    {
      tags: ["impedansi-ac", "arus-ac", "fasor"],
      q: "Rangkaian seri $R = 100\\ \\Omega$ dan $X_L = 100\\ \\Omega$ dihubungkan ke sumber AC $10$ V rms. Berapa arus rms yang mengalir?",
      c: mA(10 / Math.hypot(100, 100) * 1000, 1),
      w: [mA(10 / 100 * 1000), mA(10 / 200 * 1000), mA(10 / 70.71 * 1000, 1)],
      e: "$|Z| = \\sqrt{100^2 + 100^2} = 141.4\\ \\Omega$. Arus rms $I = V/|Z| = 10/141.4 = 0.0707$ A $= 70.7$ mA.",
    },
    {
      tags: ["impedansi-ac", "sudut-fase"],
      q: "Rangkaian seri memiliki $R = 40\\ \\Omega$ dan $X_L = 30\\ \\Omega$. Berapa sudut fase impedansi terhadap arus?",
      c: `${fmt((Math.atan2(30, 40) * 180) / Math.PI, 2)}°`,
      w: [`${fmt((Math.atan2(40, 30) * 180) / Math.PI, 2)}°`, "45°", "30°"],
      e: "$\\tan\\theta = X_L/R = 30/40 = 0.75$, sehingga $\\theta = \\arctan(0.75) = 36.87^\\circ$ (tegangan mendahului arus).",
    },
    {
      tags: ["impedansi-ac", "tegangan-ac"],
      q: "Rangkaian seri $R = 80\\ \\Omega$ dan $X_C = 60\\ \\Omega$ dicatu sumber AC $20$ V rms. Berapa tegangan rms pada resistor?",
      c: V((20 / Math.hypot(80, 60)) * 80),
      w: [V((20 / Math.hypot(80, 60)) * 60), V(20), V(10)],
      e: "$|Z| = \\sqrt{80^2 + 60^2} = 100\\ \\Omega$, sehingga $I = 20/100 = 0.2$ A. Tegangan pada resistor $V_R = I R = 0.2 \\times 80 = 16$ V. Tegangan pada kapasitor $12$ V.",
    },
    {
      tags: ["impedansi-ac", "reaktansi", "seri"],
      q: "Rangkaian seri AC terdiri atas $R = 30\\ \\Omega$, $X_L = 40\\ \\Omega$, dan $X_C = 80\\ \\Omega$. Berapa besar impedansi totalnya?",
      c: ohm(Math.hypot(30, 40 - 80)),
      w: [ohm(30 + 40 + 80), ohm(30 + 40 + 80 - 30), ohm(30)],
      e: "Reaktansi induktif dan kapasitif berlawanan fase: $X = X_L - X_C = 40 - 80 = -40\\ \\Omega$. Maka $|Z| = \\sqrt{30^2 + (-40)^2} = 50\\ \\Omega$.",
    },
  ]),
);

// 11. Daya AC dan Faktor Daya
problems.push(
  ...template("soal-elektronika-daya-ac", "daya-ac", "Daya AC dan Faktor Daya", [
    {
      tags: ["daya-ac", "faktor-daya"],
      q: "Sebuah beban AC menyerap arus rms $2$ A dari sumber $220$ V rms dengan faktor daya $0.8$. Berapa daya aktif yang diserap beban?",
      c: W(220 * 2 * 0.8),
      w: [W(220 * 2), W(220 * 2 * 0.8 * 0.8), W(220 * 2 * 2)],
      e: "Daya aktif $P = V_{rms} I_{rms} \\cos\\varphi = 220 \\times 2 \\times 0.8 = 352$ W. Nilai $440$ W adalah daya semu, bukan daya aktif.",
    },
    {
      tags: ["daya-ac", "faktor-daya"],
      q: "Beban AC pada $100$ V rms menarik arus $5$ A rms dengan faktor daya $0.6$. Berapa daya aktifnya?",
      c: W(100 * 5 * 0.6),
      w: [W(100 * 5), W(100 * 5 * 0.8), W(100 * 5 * 0.3)],
      e: "$P = VI\\cos\\varphi = 100 \\times 5 \\times 0.6 = 300$ W. Daya semunya $S = 500$ VA.",
    },
    {
      tags: ["daya-ac", "daya-semua"],
      q: "Suatu peralatan listrik memiliki daya semu $500$ VA dan faktor daya $0.8$. Berapa daya aktif yang dikonsumsinya?",
      c: W(500 * 0.8),
      w: [W(500 * 0.6), W(500), W(500 * 0.64)],
      e: "Daya aktif $P = S \\cos\\varphi = 500 \\times 0.8 = 400$ W. Daya reaktifnya $Q = S \\sin\\varphi = 500 \\times 0.6 = 300$ VAR.",
    },
    {
      tags: ["daya-ac", "faktor-daya"],
      q: "Beban $220$ V rms menarik arus $5$ A rms dan mengonsumsi daya aktif $880$ W. Berapa faktor dayanya?",
      c: "0.8",
      w: ["0.6", "0.4", "0.9"],
      e: "Daya semu $S = VI = 220 \\times 5 = 1100$ VA. Faktor daya $= P/S = 880/1100 = 0.8$.",
    },
    {
      tags: ["daya-ac", "daya-reaktif"],
      q: "Sebuah beban memiliki daya aktif $400$ W dan daya reaktif $300$ VAR. Berapa daya semu yang diserap beban?",
      c: "500 VA",
      w: ["700 VA", "500 VAR", "100 VA"],
      e: "Daya semu $S = \\sqrt{P^2 + Q^2} = \\sqrt{400^2 + 300^2} = \\sqrt{160000 + 90000} = 500$ VA. Daya aktif dan reaktif tidak dijumlahkan langsung.",
    },
    {
      tags: ["daya-ac", "faktor-daya"],
      q: "Pemanas listrik menarik arus rms $10$ A dari sumber $120$ V rms dengan faktor daya $0.75$. Berapa daya aktif yang diserap?",
      c: W(120 * 10 * 0.75),
      w: [W(120 * 10), W(120 * 10 * 0.6), W(120 * 10 * 0.5)],
      e: "$P = V I \\cos\\varphi = 120 \\times 10 \\times 0.75 = 900$ W. Daya semunya $1200$ VA.",
    },
    {
      tags: ["daya-ac", "daya-reaktif", "motor"],
      q: "Sebuah motor bekerja pada $220$ V rms, menarik arus $10$ A rms, dengan faktor daya $0.8$. Berapa daya reaktif yang diserap motor?",
      c: "1320 VAR",
      w: ["1760 VAR", "2200 VAR", "880 VAR"],
      e: "Daya semu $S = 220 \\times 10 = 2200$ VA. Karena $\\cos\\varphi = 0.8$, maka $\\sin\\varphi = 0.6$. Daya reaktif $Q = S \\sin\\varphi = 2200 \\times 0.6 = 1320$ VAR. Daya aktif $P = 2200 \\times 0.8 = 1760$ W.",
    },
    {
      tags: ["daya-ac", "faktor-daya", "arus-ac"],
      q: "Beban satu fasa menarik daya aktif $1$ kW dari sumber $220$ V rms dengan faktor daya $0.8$. Berapa arus rms yang ditarik beban?",
      c: A(1000 / (220 * 0.8)),
      w: [A(1000 / 220), A(1000 / (220 * 0.8 * 0.8)), A(1000 / (220 * 0.5))],
      e: "Dari $P = VI\\cos\\varphi$, $I = P/(V\\cos\\varphi) = 1000/(220 \\times 0.8) = 5.68$ A. Nilai $1000/220 = 4.55$ A keliru karena mengabaikan faktor daya.",
    },
    {
      tags: ["daya-ac", "nilai-puncak"],
      q: "Tegangan dan arus AC sefase memiliki nilai puncak $V_p = 240\\sqrt{2}$ V dan $I_p = 10\\sqrt{2}$ A. Berapa daya rata-rata yang diserap beban?",
      c: W(((240 * Math.SQRT2) * (10 * Math.SQRT2)) / 2, 0),
      w: [W(240 * Math.SQRT2 * 10 * Math.SQRT2, 0), W((240 * 10) / 2, 0), W(240 * 10 * Math.SQRT2, 0)],
      e: "$V_{rms} = V_p/\\sqrt{2} = 240$ V dan $I_{rms} = I_p/\\sqrt{2} = 10$ A. Daya rata-rata $P = V_{rms}I_{rms}\\cos\\varphi = 240 \\times 10 \\times 1 = 2400$ W. Ekuivalen dengan $V_pI_p/2$.",
    },
    {
      tags: ["daya-ac", "daya-reaktif"],
      q: "Beban AC memiliki daya semu $1000$ VA dan daya aktif $800$ W. Berapa daya reaktifnya?",
      c: "600 VAR",
      w: ["800 VAR", "1000 VAR", "200 VAR"],
      e: "$Q = \\sqrt{S^2 - P^2} = \\sqrt{1000^2 - 800^2} = \\sqrt{1000000 - 640000} = \\sqrt{360000} = 600$ VAR.",
    },
  ]),
);

// 12. Dioda dan Penyearah
problems.push(
  ...template("soal-elektronika-dioda-penyearah", "dioda-penyearah", "Dioda dan Penyearah", [
    {
      tags: ["dioda", "penyearah-setengah-gelombang"],
      q: "Penyearah setengah gelombang ideal diberi tegangan sinus dengan nilai puncak $10$ V. Berapa tegangan DC rata-rata keluarannya?",
      c: V(10 / Math.PI),
      w: [V((2 * 10) / Math.PI), V(10 / Math.SQRT2), V(10)],
      e: "Untuk penyearah setengah gelombang ideal, $V_{dc} = V_m/\\pi = 10/\\pi = 3.18$ V. Nilai $2V_m/\\pi$ berlaku untuk penyearah gelombang penuh.",
    },
    {
      tags: ["dioda", "penyearah-gelombang-penuh"],
      q: "Penyearah gelombang penuh ideal memiliki tegangan puncak masukan $12$ V. Berapa tegangan DC rata-rata keluarannya?",
      c: V((2 * 12) / Math.PI),
      w: [V(12 / Math.PI), V(12 / Math.SQRT2), V(12)],
      e: "Penyearah gelombang penuh ideal: $V_{dc} = 2V_m/\\pi = 2 \\times 12/\\pi = 7.64$ V.",
    },
    {
      tags: ["dioda", "penyearah-setengah-gelombang"],
      q: "Sumber AC $10$ V rms disearahkan oleh penyearah setengah gelombang ideal. Berapa tegangan DC rata-rata keluarannya?",
      c: V((10 * Math.SQRT2) / Math.PI),
      w: [V((2 * 10 * Math.SQRT2) / Math.PI), V(10), V((10 * Math.SQRT2) / 2)],
      e: "Tegangan puncak $V_m = 10\\sqrt{2} = 14.14$ V. Untuk setengah gelombang: $V_{dc} = V_m/\\pi = 14.14/\\pi = 4.50$ V.",
    },
    {
      tags: ["dioda", "penyearah-gelombang-penuh"],
      q: "Sumber AC $12$ V rms disearahkan dengan penyearah gelombang penuh ideal. Berapa tegangan DC rata-rata yang dihasilkan?",
      c: V((2 * 12 * Math.SQRT2) / Math.PI),
      w: [V((12 * Math.SQRT2) / Math.PI), V((2 * 12) / Math.PI), V(12)],
      e: "$V_m = 12\\sqrt{2} = 16.97$ V. Gelombang penuh: $V_{dc} = 2V_m/\\pi = 2 \\times 16.97/\\pi = 10.80$ V.",
    },
    {
      tags: ["dioda", "penyearah-setengah-gelombang", "dioda-silikon"],
      q: "Penyearah setengah gelombang memakai dioda silikon dengan tegangan maju $0.7$ V. Tegangan puncak sumber $10$ V. Berapa tegangan DC rata-rata keluaran?",
      c: V((10 - 0.7) / Math.PI),
      w: [V(10 / Math.PI), V((2 * 10) / Math.PI), V((10 - 0.7) / (2 * Math.PI))],
      e: "Dioda mengurangi puncak sebesar $0.7$ V: $V_{m,out} = 10 - 0.7 = 9.3$ V. Maka $V_{dc} = 9.3/\\pi = 2.96$ V. Tanpa memperhitungkan drop dioda hasilnya $3.18$ V.",
    },
    {
      tags: ["dioda", "tegangan-balik-puncak"],
      q: "Penyearah setengah gelombang ideal diberi sumber dengan tegangan puncak $24$ V. Berapa tegangan balik puncak (PIV) maksimum yang harus ditahan dioda?",
      c: V(24),
      w: [V(48), V(12), V(24 / Math.SQRT2)],
      e: "Pada setengah siklus balik, dioda menahan seluruh tegangan puncak sumber. Maka PIV $= V_m = 24$ V.",
    },
    {
      tags: ["dioda", "penyearah-jembatan"],
      q: "Penyearah jembatan ideal diberi sumber AC $18$ V rms. Berapa tegangan DC rata-rata keluarannya?",
      c: V((2 * 18 * Math.SQRT2) / Math.PI),
      w: [V((18 * Math.SQRT2) / Math.PI), V((2 * 18) / Math.PI), V(18 * Math.SQRT2)],
      e: "$V_m = 18\\sqrt{2} = 25.46$ V. Penyearah jembatan adalah gelombang penuh: $V_{dc} = 2V_m/\\pi = 2 \\times 25.46/\\pi = 16.21$ V.",
    },
    {
      tags: ["dioda", "frekuensi-ripple"],
      q: "Penyearah gelombang penuh dicatu sumber AC $50$ Hz. Berapa frekuensi tegangan ripple pada keluarannya?",
      c: Hz(100),
      w: [Hz(50), Hz(25), Hz(200)],
      e: "Penyearah gelombang penuh menghasilkan dua pulsa per periode sumber, sehingga frekuensi ripple $= 2f = 2 \\times 50 = 100$ Hz.",
    },
    {
      tags: ["dioda", "filter-kapasitor", "ripple"],
      q: "Penyearah setengah gelombang $50$ Hz memakai kapasitor filter $1000\\ \\mu\\text{F}$ dan memberi arus beban $100$ mA. Dengan pendekatan $V_r \\approx I/(fC)$, berapa tegangan ripple puncak-ke-puncak?",
      c: V((0.1 / (50 * 1000e-6))),
      w: [V(0.1 / (100 * 1000e-6)), V((2 * 0.1) / (50 * 1000e-6)), V(0.1 / (50 * 1000e-3))],
      e: "Untuk setengah gelombang, frekuensi ripple sama dengan frekuensi sumber $f = 50$ Hz. $V_r \\approx I/(fC) = 0.1/(50 \\times 1000 \\times 10^{-6}) = 0.1/0.05 = 2$ V.",
    },
    {
      tags: ["dioda", "penyearah-jembatan", "dioda-silikon"],
      q: "Penyearah jembatan dengan 4 dioda silikon (drop maju $0.7$ V per dioda) diberi sumber $15$ V puncak. Dua dioda selalu konduksi seri setiap saat. Berapa tegangan DC rata-rata keluaran?",
      c: V((2 * (15 - 1.4)) / Math.PI),
      w: [V((2 * 15) / Math.PI), V((2 * (15 - 0.7)) / Math.PI), V(((15 - 1.4)) / Math.PI)],
      e: "Dua dioda seri mengurangi puncak sebesar $2 \\times 0.7 = 1.4$ V, sehingga $V_{m,out} = 13.6$ V. Gelombang penuh: $V_{dc} = 2V_{m,out}/\\pi = 2 \\times 13.6/\\pi = 8.66$ V.",
    },
  ]),
);

// 13. Transistor BJT
problems.push(
  ...template("soal-elektronika-transistor-bjt", "transistor-bjt", "Transistor BJT", [
    {
      tags: ["transistor-bjt", "penguatan-arus"],
      q: "Transistor BJT memiliki penguatan arus $\\beta = 100$ dan arus basis $I_B = 20\\ \\mu\\text{A}$ pada daerah aktif. Berapa arus kolektornya?",
      c: mA(100 * 20e-6 * 1000),
      w: [mA(100 * 20e-6 * 100), mA(100 * 20e-6 * 1000 / 100), mA(20e-6 * 1000 / 2)],
      e: "Pada daerah aktif, $I_C = \\beta I_B = 100 \\times 20\\ \\mu\\text{A} = 2000\\ \\mu\\text{A} = 2$ mA.",
    },
    {
      tags: ["transistor-bjt", "arus-emitor"],
      q: "Transistor dengan $\\beta = 120$ diberi arus basis $50\\ \\mu\\text{A}$. Berapa arus emitornya $I_E$?",
      c: mA(6 + 0.05, 2),
      w: ["6 mA", "5.95 mA", "7.2 mA"],
      e: "$I_C = \\beta I_B = 120 \\times 50\\ \\mu\\text{A} = 6$ mA. Karena $I_E = I_C + I_B$, maka $I_E = 6 + 0.05 = 6.05$ mA.",
    },
    {
      tags: ["transistor-bjt", "penguatan-arus"],
      q: "Pengukuran pada transistor menunjukkan arus emitor $I_E = 5.05$ mA dan arus basis $I_B = 50\\ \\mu\\text{A}$. Berapa penguatan arus $\\beta$ transistor tersebut?",
      c: fmt((5.05 - 0.05) / 0.05, 2),
      w: ["101", "99", "50"],
      e: "Arus kolektor $I_C = I_E - I_B = 5.05 - 0.05 = 5.00$ mA. Maka $\\beta = I_C/I_B = 5.00/0.05 = 100$.",
    },
    {
      tags: ["transistor-bjt", "arus-basis"],
      q: "Transistor dengan $\\beta = 200$ bekerja pada daerah aktif dengan arus kolektor $10$ mA. Berapa arus basis yang diperlukan?",
      c: "50 µA",
      w: ["500 µA", "20 µA", "0.05 µA"],
      e: "$I_B = I_C/\\beta = 10\\ \\text{mA}/200 = 0.05$ mA $= 50\\ \\mu$A.",
    },
    {
      tags: ["transistor-bjt", "titik-kerja"],
      q: "Transistor disusun common-emitter dengan $V_{CC} = 12$ V dan $R_C = 1\\ \\text{k}\\Omega$. Jika arus kolektor $I_C = 4$ mA, berapa tegangan $V_{CE}$?",
      c: V(12 - 0.004 * 1000),
      w: [V(0.004 * 1000), V(12), V(12 + 0.004 * 1000)],
      e: "Tegangan jatuh pada $R_C$: $V_{RC} = I_C R_C = 4\\text{mA} \\times 1\\text{k}\\Omega = 4$ V. Maka $V_{CE} = V_{CC} - V_{RC} = 12 - 4 = 8$ V.",
    },
    {
      tags: ["transistor-bjt", "titik-kerja"],
      q: "Rangkaian common-emitter memakai $V_{CC} = 15$ V dan $R_C = 2.2\\ \\text{k}\\Omega$. Pada titik kerja, arus kolektor $3$ mA. Berapa tegangan $V_{CE}$?",
      c: V(15 - 0.003 * 2200),
      w: [V(0.003 * 2200), V(15), V(15 - 0.003 * 1000)],
      e: "$V_{RC} = 3\\text{mA} \\times 2.2\\text{k}\\Omega = 6.6$ V. Maka $V_{CE} = 15 - 6.6 = 8.4$ V.",
    },
    {
      tags: ["transistor-bjt", "penguatan-tegangan", "common-emitter"],
      q: "Penguat common-emitter tanpa degenerasi emitor memakai transistor $\\beta = 150$ dan $R_C = 1.2\\ \\text{k}\\Omega$. Sinyal basis dengan amplitudo $20\\ \\mu\\text{A}$ menghasilkan perubahan tegangan masukan $10$ mV. Berapa besar penguatan tegangan $|A_v| = |\\Delta V_{out}/\\Delta V_{in}|$?",
      c: fmt((150 * 20e-6 * 1200) / 0.01, 0),
      w: ["3.6", "36", "180"],
      e: "$\\Delta I_C = \\beta \\Delta I_B = 150 \\times 20\\ \\mu\\text{A} = 3$ mA. $\\Delta V_{out} = \\Delta I_C R_C = 3\\text{mA} \\times 1.2\\text{k}\\Omega = 3.6$ V. Penguatan $|A_v| = 3.6\\ \\text{V}/0.01\\ \\text{V} = 360$.",
    },
    {
      tags: ["transistor-bjt", "saturasi"],
      q: "Transistor sebagai saklar memiliki $V_{CC} = 10$ V, $R_C = 1\\ \\text{k}\\Omega$, dan $\\beta = 100$. Agar transistor jenuh (anggap $V_{CE(sat)} \\approx 0$), berapa arus basis minimum yang diperlukan?",
      c: "100 µA",
      w: ["10 µA", "1 mA", "10 mA"],
      e: "Arus kolektor jenuh $I_{C(sat)} \\approx V_{CC}/R_C = 10/1\\text{k}\\Omega = 10$ mA. Arus basis minimum $I_B = I_{C(sat)}/\\beta = 10\\ \\text{mA}/100 = 0.1$ mA $= 100\\ \\mu$A.",
    },
    {
      tags: ["transistor-bjt", "titik-kerja", "bias-basis"],
      q: "Transistor common-emitter dibias dengan $V_{CC} = 12$ V, $R_B = 600\\ \\text{k}\\Omega$, $R_C = 3\\ \\text{k}\\Omega$, $V_{BE} = 0.7$ V, dan $\\beta = 100$. Berapa tegangan $V_{CE}$ pada titik kerja?",
      c: V(12 - 100 * ((12 - 0.7) / 600000) * 3000),
      w: [V(5.65), V(7.05), V(12)],
      e: "$I_B = (V_{CC} - V_{BE})/R_B = (12 - 0.7)/600\\text{k} = 18.83\\ \\mu$A. $I_C = \\beta I_B = 1.883$ mA. $V_{CE} = V_{CC} - I_C R_C = 12 - 1.883\\text{mA} \\times 3\\text{k}\\Omega = 12 - 5.65 = 6.35$ V.",
    },
    {
      tags: ["transistor-bjt", "alpha"],
      q: "Transistor BJT memiliki penguatan arus emitor bersama $\\beta = 99$. Berapa penguatan arus basis bersama $\\alpha = I_C/I_E$?",
      c: fmt(99 / 100, 2),
      w: ["1.00", "0.9", "0.099"],
      e: "$\\alpha = \\beta/(\\beta + 1) = 99/100 = 0.99$. Nilai $\\alpha$ selalu sedikit lebih kecil dari 1.",
    },
  ]),
);

// 14. Transistor MOSFET
problems.push(
  ...template("soal-elektronika-transistor-mosfet", "transistor-mosfet", "Transistor MOSFET", [
    {
      tags: ["transistor-mosfet", "daerah-saturasi"],
      q: "MOSFET NMOS memiliki $V_{TH} = 2$ V dan parameter $k = 2\\ \\text{mA/V}^2$ bekerja di daerah saturasi dengan $V_{GS} = 5$ V. Gunakan $I_D = \\tfrac{1}{2}k(V_{GS}-V_{TH})^2$. Berapa arus drainnya?",
      c: mA(0.5 * 2 * (5 - 2) ** 2),
      w: [mA(2 * (5 - 2) ** 2), mA(0.5 * 2 * (5 - 2)), mA(0.5 * 2 * (5 - 2) ** 2 * 2 / 3)],
      e: "Tegangan kelebihan $V_{GS} - V_{TH} = 3$ V. Maka $I_D = 0.5 \\times 2 \\times 3^2 = 9$ mA.",
    },
    {
      tags: ["transistor-mosfet", "daerah-saturasi"],
      q: "MOSFET NMOS dengan $V_{TH} = 1$ V dan $k = 4\\ \\text{mA/V}^2$ diberi $V_{GS} = 4$ V sehingga bekerja di daerah saturasi. Berapa arus drain $I_D = \\tfrac{1}{2}k(V_{GS}-V_{TH})^2$?",
      c: mA(0.5 * 4 * (4 - 1) ** 2),
      w: [mA(4 * (4 - 1) ** 2), mA(0.5 * 4 * (4 - 1)), mA(0.5 * 4 * (4 - 1) ** 2 / 2)],
      e: "$V_{GS} - V_{TH} = 4 - 1 = 3$ V. $I_D = 0.5 \\times 4 \\times 3^2 = 18$ mA.",
    },
    {
      tags: ["transistor-mosfet", "daerah-saturasi"],
      q: "MOSFET NMOS memiliki $V_{TH} = 2$ V, $k = 1\\ \\text{mA/V}^2$, dan $V_{GS} = 3$ V pada daerah saturasi. Berapa arus drain $I_D = \\tfrac{1}{2}k(V_{GS}-V_{TH})^2$?",
      c: mA(0.5 * 1 * (3 - 2) ** 2),
      w: [mA(1 * (3 - 2) ** 2), mA(0.5 * 1 * (3 - 2) ** 2 / 2), mA(2)],
      e: "$V_{GS} - V_{TH} = 1$ V, sehingga $I_D = 0.5 \\times 1 \\times 1^2 = 0.5$ mA.",
    },
    {
      tags: ["transistor-mosfet", "daerah-cutoff"],
      q: "MOSFET NMOS memiliki tegangan ambang $V_{TH} = 2$ V. Jika tegangan $V_{GS} = 1.5$ V diberikan pada gate, berapa arus drain idealnya?",
      c: "0 mA",
      w: ["0.5 mA", "2 mA", "1.5 mA"],
      e: "Karena $V_{GS} = 1.5\\ \\text{V} < V_{TH} = 2\\ \\text{V}$, MOSFET berada di daerah cutoff (mati) sehingga $I_D = 0$.",
    },
    {
      tags: ["transistor-mosfet", "daerah-saturasi"],
      q: "MOSFET NMOS memiliki $V_{TH} = 3$ V dan $k = 2\\ \\text{mA/V}^2$. Jika $V_{GS} = 4$ V, berapa arus drain pada daerah saturasi ($I_D = \\tfrac{1}{2}k(V_{GS}-V_{TH})^2$)?",
      c: mA(0.5 * 2 * (4 - 3) ** 2),
      w: [mA(2 * (4 - 3) ** 2), mA(0.5 * 2 * (4 - 3) ** 2 / 2), mA(4)],
      e: "$V_{GS} - V_{TH} = 4 - 3 = 1$ V. $I_D = 0.5 \\times 2 \\times 1^2 = 1$ mA.",
    },
    {
      tags: ["transistor-mosfet", "transkonduktansi"],
      q: "MOSFET NMOS di daerah saturasi memiliki $k = 2\\ \\text{mA/V}^2$, $V_{TH} = 2$ V, dan $V_{GS} = 4$ V. Dengan $g_m = k(V_{GS}-V_{TH})$, berapa transkonduktansinya?",
      c: "4 mS",
      w: ["2 mS", "8 mS", "1 mS"],
      e: "$g_m = k(V_{GS} - V_{TH}) = 2\\ \\text{mA/V}^2 \\times (4 - 2)\\ \\text{V} = 4\\ \\text{mA/V} = 4\\ \\text{mS}$.",
    },
    {
      tags: ["transistor-mosfet", "pmos"],
      q: "MOSFET PMOS memiliki $V_{TH} = -2$ V dan $k = 1\\ \\text{mA/V}^2$. Bila $V_{GS} = -5$ V, berapa besar arus drain pada daerah saturasi ($I_D = \\tfrac{1}{2}k(V_{GS}-V_{TH})^2$)?",
      c: mA(0.5 * 1 * (-5 - -2) ** 2),
      w: [mA(1 * (-5 - -2) ** 2), mA(0.5 * 1 * (-5 - -2)), mA(0.5 * 1 * (-5 - -2) ** 2 / 2)],
      e: "$V_{GS} - V_{TH} = -5 - (-2) = -3$ V. Maka $I_D = 0.5 \\times 1 \\times (-3)^2 = 4.5$ mA.",
    },
    {
      tags: ["transistor-mosfet", "saklar", "daya"],
      q: "MOSFET NMOS dipakai sebagai saklar dengan hambatan $R_{DS(on)} = 2\\ \\Omega$ dan mengalirkan arus $3$ A. Berapa daya yang disipasi MOSFET?",
      c: W(3 ** 2 * 2),
      w: [W(3 * 2), W(3 ** 2 * 2 * 2), W(3 * 2 / 2)],
      e: "Pada saklar yang tertutup, MOSFET berperilaku sebagai resistor: $P = I^2 R_{DS(on)} = 3^2 \\times 2 = 18$ W.",
    },
    {
      tags: ["transistor-mosfet", "saklar", "disipasi"],
      q: "Sebuah beban $12$ V menarik arus $2$ A dan dikendalikan oleh MOSFET low-side dengan $R_{DS(on)} = 0.5\\ \\Omega$. Berapa daya yang terdisipasi pada MOSFET?",
      c: W(2 ** 2 * 0.5),
      w: [W(2 * 0.5), W(2 ** 2 * 0.5 * 2), W(12 * 2)],
      e: "Arus beban mengalir melalui MOSFET, sehingga disipasinya $P = I^2 R_{DS(on)} = 2^2 \\times 0.5 = 2$ W. Tegangan jatuh pada MOSFET $= 2 \\times 0.5 = 1$ V.",
    },
    {
      tags: ["transistor-mosfet", "daerah-saturasi"],
      q: "MOSFET NMOS memiliki $V_{TH} = 2$ V dan $k = 1.5\\ \\text{mA/V}^2$. Jika $V_{GS} = 5$ V, berapa arus drain pada daerah saturasi ($I_D = \\tfrac{1}{2}k(V_{GS}-V_{TH})^2$) ?",
      c: mA(0.5 * 1.5 * (5 - 2) ** 2),
      w: [mA(1.5 * (5 - 2) ** 2), mA(0.5 * 1.5 * (5 - 2)), mA(0.5 * 1.5 * (5 - 2) ** 2 / 2)],
      e: "$V_{GS} - V_{TH} = 3$ V, sehingga $I_D = 0.5 \\times 1.5 \\times 9 = 6.75$ mA.",
    },
  ]),
);

// 15. Penguat Operasional (Op-Amp)
problems.push(
  ...template("soal-elektronika-op-amp", "op-amp", "Penguat Operasional (Op-Amp)", [
    {
      tags: ["op-amp", "penguat-inverting"],
      q: "Penguat op-amp inverting memiliki $R_1 = 1\\ \\text{k}\\Omega$ pada masukan dan $R_f = 10\\ \\text{k}\\Omega$ pada jalur umpan balik. Jika $V_{in} = 1$ V, berapa tegangan keluarannya?",
      c: V(-(10 / 1) * 1),
      w: [V(-(1 / 10) * 1), V((10 / 1) * 1), V(-1)],
      e: "Penguatan inverting $A_v = -R_f/R_1 = -10/1 = -10$. Maka $V_{out} = A_v V_{in} = -10 \\times 1 = -10$ V.",
    },
    {
      tags: ["op-amp", "penguat-non-inverting"],
      q: "Penguat non-inverting dengan $R_f = 10\\ \\text{k}\\Omega$ dan $R_g = 1\\ \\text{k}\\Omega$ diberi masukan $1$ V. Berapa tegangan keluarannya?",
      c: V((1 + 10 / 1) * 1),
      w: [V((10 / 1) * 1), V((1 + 10 / 1) * 0.9), V(1.1)],
      e: "Penguatan non-inverting $A_v = 1 + R_f/R_g = 1 + 10/1 = 11$. Maka $V_{out} = 11 \\times 1 = 11$ V.",
    },
    {
      tags: ["op-amp", "buffer"],
      q: "Op-amp disusun sebagai pengikut tegangan (buffer) dengan masukan $2.5$ V. Berapa tegangan keluaran idealnya?",
      c: V(2.5),
      w: [V(0), V(-2.5), V(5)],
      e: "Buffer memiliki penguatan $1$ ($V_{out} = V_{in}$) sehingga keluarannya $2.5$ V, tetapi dengan impedansi masukan tinggi dan impedansi keluaran rendah.",
    },
    {
      tags: ["op-amp", "penguat-inverting"],
      q: "Penguat inverting memakai $R_1 = 2\\ \\text{k}\\Omega$ dan $R_f = 20\\ \\text{k}\\Omega$. Jika tegangan masukan $0.5$ V, berapa tegangan keluaran?",
      c: V(-(20 / 2) * 0.5),
      w: [V((20 / 2) * 0.5), V(-(20 / 2) * 0.5 * 2), V(-0.5)],
      e: "$A_v = -R_f/R_1 = -20/2 = -10$. Maka $V_{out} = -10 \\times 0.5 = -5$ V.",
    },
    {
      tags: ["op-amp", "penguat-non-inverting"],
      q: "Penguat non-inverting memiliki $R_f = 8\\ \\text{k}\\Omega$ dan $R_g = 2\\ \\text{k}\\Omega$ dengan masukan $0.2$ V. Berapa tegangan keluarannya?",
      c: V((1 + 8 / 2) * 0.2),
      w: [V((8 / 2) * 0.2), V((1 + 8 / 2) * 0.1), V((1 + 8 / 2) * 0.2 * 4)],
      e: "$A_v = 1 + R_f/R_g = 1 + 8/2 = 5$. Maka $V_{out} = 5 \\times 0.2 = 1$ V.",
    },
    {
      tags: ["op-amp", "penguat-diferensial"],
      q: "Penguat diferensial op-amp memakai empat resistor bernilai sama besar. Masukan $V_1 = 5$ V dihubungkan ke sisi inverting dan $V_2 = 3$ V ke sisi non-inverting. Berapa tegangan keluarannya?",
      c: V(3 - 5),
      w: [V(5 - 3), V(-(5 + 3)), V(5 + 3)],
      e: "Untuk penguat diferensial dengan rasio resistor serasi sebesar 1, $V_{out} = V_2 - V_1 = 3 - 5 = -2$ V.",
    },
    {
      tags: ["op-amp", "penguat-inverting"],
      q: "Penguat inverting dengan $R_1 = 10\\ \\text{k}\\Omega$ dan $R_f = 100\\ \\text{k}\\Omega$ diberi masukan $V_{in} = -0.1$ V. Berapa tegangan keluarannya?",
      c: V(-(100 / 10) * -0.1),
      w: [V((100 / 10) * -0.1), V((100 / 10) * 0.1 * 10), V(-(100 / 10) * 0.1 * 10)],
      e: "$A_v = -R_f/R_1 = -100/10 = -10$. Dengan $V_{in} = -0.1$ V, $V_{out} = -10 \\times (-0.1) = +1$ V.",
    },
    {
      tags: ["op-amp", "penguat-non-inverting"],
      q: "Penguat non-inverting memakai $R_f = 18\\ \\text{k}\\Omega$ dan $R_g = 2\\ \\text{k}\\Omega$. Bila sinyal masukan $50$ mV, berapa tegangan keluarannya?",
      c: V((1 + 18 / 2) * 0.05),
      w: [V((18 / 2) * 0.05), V((1 + 18 / 2) * 0.05 + 0.05), V((1 + 18 / 2) * 0.05 * 10)],
      e: "$A_v = 1 + 18/2 = 10$. Maka $V_{out} = 10 \\times 50\\ \\text{mV} = 500\\ \\text{mV} = 0.5$ V.",
    },
    {
      tags: ["op-amp", "penguat-inverting"],
      q: "Penguat inverting diinginkan memiliki $V_{out} = -6$ V untuk masukan $V_{in} = 1.5$ V dengan $R_f = 30\\ \\text{k}\\Omega$. Berapa nilai $R_1$ yang diperlukan?",
      c: `${fmt(30 / (6 / 1.5), 1)} kΩ`,
      w: ["3.75 kΩ", "15 kΩ", "30 kΩ"],
      e: "Penguatan $A_v = V_{out}/V_{in} = -6/1.5 = -4$. Dari $A_v = -R_f/R_1$ diperoleh $R_1 = R_f/4 = 30\\text{k}/4 = 7.5\\ \\text{k}\\Omega$.",
    },
    {
      tags: ["op-amp", "penguat-penjumlah"],
      q: "Penguat penjumlah inverting memakai $R_f = 20\\ \\text{k}\\Omega$ dengan dua masukan masing-masing melalui $R_1 = R_2 = 10\\ \\text{k}\\Omega$. Jika $V_1 = 1$ V dan $V_2 = 2$ V, berapa tegangan keluarannya?",
      c: V(-(20 / 10) * (1 + 2)),
      w: [V((20 / 10) * (1 + 2)), V(-(20 / 10) * 1), V(-(20 / 10) * (1 + 2) * 2)],
      e: "Penguat penjumlah inverting: $V_{out} = -R_f\\left(\\frac{V_1}{R_1} + \\frac{V_2}{R_2}\\right) = -20\\left(\\frac{1}{10} + \\frac{2}{10}\\right) = -2 \\times 3 = -6$ V.",
    },
  ]),
);

// 16. Filter RC
const fcRC = (R: number, C: number) => 1 / (2 * Math.PI * R * C);

problems.push(
  ...template("soal-elektronika-filter-rc", "filter-rc", "Filter RC Low-Pass dan High-Pass", [
    {
      tags: ["filter-rc", "low-pass", "frekuensi-cutoff"],
      q: "Filter low-pass RC pasif memakai resistor $10\\ \\text{k}\\Omega$ dan kapasitor $10\\ \\text{nF}$. Berapa frekuensi cutoff $-3$ dB nya?",
      c: kHz(fcRC(10e3, 10e-9) / 1000, 3),
      w: ["15.92 kHz", "159.2 Hz", "796 Hz"],
      e: "$f_c = \\frac{1}{2\\pi RC} = \\frac{1}{2\\pi \\times 10^4 \\times 10^{-8}} = \\frac{1}{2\\pi \\times 10^{-4}} = 1591.5$ Hz $= 1.592$ kHz.",
    },
    {
      tags: ["filter-rc", "low-pass", "frekuensi-cutoff"],
      q: "Filter low-pass RC menggunakan $R = 1\\ \\text{k}\\Omega$ dan $C = 1\\ \\mu\\text{F}$. Berapa frekuensi cutoff-nya?",
      c: Hz(fcRC(1000, 1e-6), 2),
      w: ["15.92 Hz", "1.592 kHz", "79.58 Hz"],
      e: "$\\tau = RC = 1000 \\times 10^{-6} = 10^{-3}$ s, sehingga $f_c = 1/(2\\pi \\times 10^{-3}) = 159.15$ Hz.",
    },
    {
      tags: ["filter-rc", "low-pass", "frekuensi-cutoff"],
      q: "Filter low-pass RC memiliki $R = 100\\ \\text{k}\\Omega$ dan $C = 100\\ \\text{pF}$. Berapa frekuensi cutoff-nya?",
      c: kHz(fcRC(100e3, 100e-12) / 1000, 1),
      w: ["1.592 kHz", "159.2 kHz", "7.96 kHz"],
      e: "$RC = 10^5 \\times 10^{-10} = 10^{-5}$ s. $f_c = 1/(2\\pi \\times 10^{-5}) = 15915$ Hz $= 15.9$ kHz.",
    },
    {
      tags: ["filter-rc", "low-pass", "frekuensi-cutoff"],
      q: "Filter low-pass orde satu memakai resistor $4.7\\ \\text{k}\\Omega$ dan kapasitor $100\\ \\text{nF}$. Berapa frekuensi cutoff-nya?",
      c: Hz(fcRC(4700, 100e-9), 1),
      w: ["169.3 Hz", "677.3 Hz", "3.386 kHz"],
      e: "$RC = 4700 \\times 100 \\times 10^{-9} = 4.7 \\times 10^{-4}$ s. $f_c = 1/(2\\pi \\times 4.7 \\times 10^{-4}) = 338.6$ Hz.",
    },
    {
      tags: ["filter-rc", "high-pass", "frekuensi-cutoff"],
      q: "Filter high-pass RC pasif tersusun dari kapasitor $10\\ \\text{nF}$ dan resistor $2.2\\ \\text{k}\\Omega$. Berapa frekuensi cutoff-nya?",
      c: kHz(fcRC(2200, 10e-9) / 1000, 3),
      w: ["3.617 kHz", "14.47 kHz", "1.447 kHz"],
      e: "$RC = 2200 \\times 10^{-8} = 2.2 \\times 10^{-5}$ s. $f_c = 1/(2\\pi \\times 2.2 \\times 10^{-5}) = 7234.3$ Hz $= 7.234$ kHz.",
    },
    {
      tags: ["filter-rc", "low-pass", "kapasitor"],
      q: "Filter low-pass RC harus memiliki frekuensi cutoff $1000$ Hz dengan resistor $10\\ \\text{k}\\Omega$. Berapa nilai kapasitor yang diperlukan?",
      c: "15.9 nF",
      w: ["159 nF", "1.59 nF", "15.9 µF"],
      e: "Dari $f_c = 1/(2\\pi RC)$ diperoleh $C = 1/(2\\pi f_c R) = 1/(2\\pi \\times 1000 \\times 10^4) = 1.5915 \\times 10^{-8}$ F $= 15.9$ nF.",
    },
    {
      tags: ["filter-rc", "low-pass", "respons-frekuensi"],
      q: "Filter low-pass RC orde satu dengan $R = 1\\ \\text{k}\\Omega$ dan $C = 100\\ \\text{nF}$ diuji pada frekuensi cutoff-nya. Berapa besar penguatan tegangan relatif terhadap masukan?",
      c: "0.707 kali",
      w: ["0.5 kali", "1 kali", "0.1 kali"],
      e: "Frekuensi cutoff $f_c = 1/(2\\pi RC) = 1591.5$ Hz. Pada $f = f_c$, $|H| = 1/\\sqrt{1 + (f/f_c)^2} = 1/\\sqrt{2} = 0.707$ kali (turun 3 dB dari 1 kali).",
    },
    {
      tags: ["filter-rc", "high-pass", "frekuensi-cutoff"],
      q: "Filter high-pass RC memakai $R = 10\\ \\text{k}\\Omega$ dan $C = 1\\ \\text{nF}$. Sinyal $1\\ \\text{kHz}$ diberikan pada masukan. Bagaimana nasib sinyal tersebut?",
      c: "Diredam karena berada di bawah frekuensi cutoff",
      w: [
        "Dilewatkan karena berada di atas frekuensi cutoff",
        "Dilewatkan tanpa redaman karena 1 kHz rendah",
        "Diperkuat dua kali karena di bawah cutoff",
      ],
      e: "$f_c = 1/(2\\pi \\times 10^4 \\times 10^{-9}) = 15.92$ kHz. Sinyal $1$ kHz jauh di bawah $f_c$, sehingga filter high-pass meredamnya (penguatan $\\approx (f/f_c)/\\sqrt{1+(f/f_c)^2} \\approx 0.063$ kali).",
    },
    {
      tags: ["filter-rc", "low-pass", "frekuensi-cutoff"],
      q: "Filter low-pass RC terdiri atas resistor $3.3\\ \\text{k}\\Omega$ dan kapasitor $47\\ \\text{nF}$. Berapa frekuensi cutoff-nya?",
      c: kHz(fcRC(3300, 47e-9) / 1000, 3),
      w: ["513 Hz", "2.052 kHz", "10.26 kHz"],
      e: "$RC = 3300 \\times 47 \\times 10^{-9} = 1.551 \\times 10^{-4}$ s. $f_c = 1/(2\\pi \\times 1.551 \\times 10^{-4}) = 1026$ Hz $= 1.026$ kHz.",
    },
    {
      tags: ["filter-rc", "high-pass", "frekuensi-cutoff"],
      q: "Filter high-pass RC tersusun dari $R = 8.2\\ \\text{k}\\Omega$ dan $C = 22\\ \\text{nF}$. Berapa frekuensi cutoff-nya?",
      c: Hz(fcRC(8200, 22e-9), 1),
      w: ["441.1 Hz", "1.764 kHz", "88.22 Hz"],
      e: "$RC = 8200 \\times 22 \\times 10^{-9} = 1.804 \\times 10^{-4}$ s. $f_c = 1/(2\\pi \\times 1.804 \\times 10^{-4}) = 882.2$ Hz.",
    },
  ]),
);

// 17. Gerbang Logika dan Aljabar Boolean
problems.push(
  ...template("soal-elektronika-gerbang-logika", "gerbang-logika", "Gerbang Logika dan Aljabar Boolean", [
    {
      tags: ["gerbang-logika", "and", "tabel-kebenaran"],
      q: "Gerbang AND memiliki tiga masukan ($A$, $B$, $C$). Dari $8$ kemungkinan kombinasi masukan, berapa banyak kombinasi yang membuat keluaran bernilai $1$?",
      c: "1",
      w: ["2", "3", "8"],
      e: "Keluaran AND bernilai 1 hanya jika semua masukan bernilai 1, yaitu kombinasi 111. Jadi hanya 1 dari 8 kombinasi.",
    },
    {
      tags: ["gerbang-logika", "or", "tabel-kebenaran"],
      q: "Gerbang OR memiliki tiga masukan. Dari $8$ kemungkinan kombinasi masukan, berapa banyak kombinasi yang membuat keluaran bernilai $1$?",
      c: "7",
      w: ["1", "3", "8"],
      e: "Keluaran OR bernilai 0 hanya jika semua masukan 0 (000). Maka ada $8 - 1 = 7$ kombinasi yang menghasilkan keluaran 1.",
    },
    {
      tags: ["aljabar-boolean", "penyederhanaan"],
      q: "Sederhanakan ekspresi Boolean $Y = A + A \\cdot B$.",
      c: "$A$",
      w: ["$B$", "$A + B$", "$A \\cdot B$"],
      e: "Hukum absorpsi: $A + AB = A(1 + B) = A \\cdot 1 = A$. Ekspresi $A+B$ berlaku jika bentuknya $A + \\bar{A}B$.",
    },
    {
      tags: ["aljabar-boolean", "penyederhanaan"],
      q: "Sederhanakan ekspresi Boolean $Y = A + \\overline{A} \\cdot B$.",
      c: "$A + B$",
      w: ["$A$", "$B$", "$\\overline{A} \\cdot B$"],
      e: "Gunakan identitas $A + \\bar{A}B = (A + \\bar{A})(A + B) = 1 \\cdot (A + B) = A + B$.",
    },
    {
      tags: ["aljabar-boolean", "de-morgan"],
      q: "Menurut teorema De Morgan, bentuk ekuivalen dari $\\overline{A \\cdot B}$ adalah ...",
      c: "$\\overline{A} + \\overline{B}$",
      w: ["$A + B$", "$\\overline{A} \\cdot \\overline{B}$", "$A \\cdot B$"],
      e: "Teorema De Morgan: komplemen hasil AND sama dengan OR dari komplemen masing-masing variabel, $\\overline{AB} = \\overline{A} + \\overline{B}$.",
    },
    {
      tags: ["gerbang-logika", "xor", "tabel-kebenaran"],
      q: "Gerbang XOR dengan dua masukan ($A$, $B$). Berapa banyak kombinasi masukan yang membuat keluarannya bernilai $1$?",
      c: "2",
      w: ["1", "3", "4"],
      e: "XOR bernilai 1 saat kedua masukan berbeda, yaitu (0,1) dan (1,0). Jadi ada 2 kombinasi.",
    },
    {
      tags: ["aljabar-boolean", "penyederhanaan"],
      q: "Sederhanakan ekspresi Boolean $Y = A \\cdot \\overline{B} + A \\cdot B$.",
      c: "$A$",
      w: ["$B$", "$A \\cdot B$", "$A + B$"],
      e: "Faktorkan $A$: $A(\\bar{B} + B) = A \\cdot 1 = A$.",
    },
    {
      tags: ["gerbang-logika", "nand", "tabel-kebenaran"],
      q: "Gerbang NAND tiga masukan bernilai $0$ hanya untuk satu kombinasi masukan. Kombinasi manakah itu?",
      c: "1 kombinasi, yaitu 111",
      w: ["3 kombinasi", "7 kombinasi", "8 kombinasi"],
      e: "NAND adalah komplemen AND. AND bernilai 1 hanya pada 111, sehingga NAND bernilai 0 hanya pada kombinasi 111 (1 kombinasi).",
    },
    {
      tags: ["aljabar-boolean", "penyederhanaan", "minterm"],
      q: "Sederhanakan ekspresi Boolean $Y = A \\cdot B + \\overline{A} \\cdot B + A \\cdot \\overline{B}$.",
      c: "$A + B$",
      w: ["$A \\cdot B$", "$A \\oplus B$", "$1$"],
      e: "Kelompokkan: $A B + \\bar{A} B = B$ dan $A B + A \\bar{B} = A$. Dengan hukum absorpsi, $AB + \\bar{A}B + A\\bar{B} = B(A + \\bar{A}) + A\\bar{B} = B + A\\bar{B} = A + B$. Tabel kebenaran juga menunjukkan keluaran 1 untuk semua kombinasi kecuali 00.",
    },
    {
      tags: ["gerbang-logika", "paritas", "tabel-kebenaran"],
      q: "Sebuah rangkaian logika tiga masukan ($A$, $B$, $C$) menghasilkan $Y = 1$ jika jumlah masukan yang bernilai $1$ ganjil. Berapa banyak kombinasi masukan yang membuat $Y = 1$?",
      c: "4",
      w: ["3", "2", "8"],
      e: "Jumlah masukan 1 yang ganjil adalah 1 atau 3. Banyak kombinasi: $\\binom{3}{1} + \\binom{3}{3} = 3 + 1 = 4$ (yaitu 001, 010, 100, dan 111).",
    },
  ]),
);

// 18. Catu Daya dan Regulator Tegangan
problems.push(
  ...template("soal-elektronika-regulator-tegangan", "regulator-tegangan", "Catu Daya dan Regulator Tegangan", [
    {
      tags: ["regulator-tegangan", "disipasi", "catu-daya"],
      q: "Regulator tegangan linear menerima masukan $12$ V dan mengeluarkan $5$ V pada arus beban $200$ mA. Berapa daya yang didisipasi regulator?",
      c: W((12 - 5) * 0.2),
      w: [W(12 * 0.2), W(5 * 0.2), W((12 - 5) * 0.1)],
      e: "Tegangan jatuh pada regulator $= 12 - 5 = 7$ V. Daya disipasi $P = (V_{in} - V_{out}) I = 7 \\times 0.2 = 1.4$ W.",
    },
    {
      tags: ["regulator-tegangan", "disipasi"],
      q: "Regulator linear menurunkan tegangan $9$ V menjadi $5$ V dengan arus beban $100$ mA. Berapa daya yang hilang menjadi panas pada regulator?",
      c: W((9 - 5) * 0.1),
      w: [W(9 * 0.1), W(5 * 0.1), W((9 - 5) * 1)],
      e: "Selisih tegangan $= 4$ V, arus $= 0.1$ A. Daya disipasi $P = 4 \\times 0.1 = 0.4$ W.",
    },
    {
      tags: ["regulator-tegangan", "ic-7805", "disipasi"],
      q: "IC regulator 7805 (keluaran $5$ V) dicatu dari $15$ V dan memberi arus $500$ mA ke beban. Berapa daya yang didisipasi IC tersebut?",
      c: W((15 - 5) * 0.5),
      w: [W(15 * 0.5), W(5 * 0.5), W((15 - 5) * 1)],
      e: "$P = (V_{in} - V_{out}) I = (15 - 5) \\times 0.5 = 5$ W. Daya sebesar ini memerlukan pendingin (heatsink) yang memadai.",
    },
    {
      tags: ["regulator-zener", "dioda-zener"],
      q: "Regulator zener memakai $V_{in} = 12$ V, $V_Z = 5.1$ V, dan resistor seri $R_S = 220\\ \\Omega$ tanpa beban. Berapa arus yang mengalir melalui zener?",
      c: mA(((12 - 5.1) / 220) * 1000, 1),
      w: [mA((5.1 / 220) * 1000, 1), mA((12 / 220) * 1000, 1), mA(5.1, 1)],
      e: "Tanpa beban, seluruh arus resistor mengalir melalui zener: $I_Z = (V_{in} - V_Z)/R_S = (12 - 5.1)/220 = 6.9/220 = 31.36$ mA $\\approx 31.4$ mA.",
    },
    {
      tags: ["regulator-zener", "beban"],
      q: "Regulator zener $V_{in} = 12$ V, $V_Z = 5.1$ V, dan $R_S = 220\\ \\Omega$ menyalurkan arus beban $20$ mA. Berapa arus yang mengalir melalui dioda zener?",
      c: mA(((12 - 5.1) / 220) * 1000 - 20, 1),
      w: [mA(((12 - 5.1) / 220) * 1000, 1), mA(20), mA(((12 - 5.1) / 220) * 1000 + 20, 1)],
      e: "Arus resistor seri $I_S = (12 - 5.1)/220 = 31.36$ mA. Arus zener $= I_S - I_L = 31.36 - 20 = 11.36$ mA $\\approx 11.4$ mA.",
    },
    {
      tags: ["regulator-tegangan", "disipasi"],
      q: "Regulator linear mengubah tegangan $18$ V menjadi $12$ V sambil mengalirkan arus $1$ A. Berapa daya yang didisipasi regulator?",
      c: W((18 - 12) * 1),
      w: [W(18 * 1), W(12 * 1), W((18 - 12) / 2)],
      e: "Daya disipasi regulator linear $P = (V_{in} - V_{out}) I = (18 - 12) \\times 1 = 6$ W.",
    },
    {
      tags: ["regulator-tegangan", "efisiensi"],
      q: "Regulator linear menurunkan $12$ V menjadi $5$ V dan mengalirkan arus $0.5$ A ke beban. Berapa efisiensi regulator tersebut?",
      c: "41.7%",
      w: ["58.3%", "100%", "25%"],
      e: "Daya keluaran $P_{out} = 5 \\times 0.5 = 2.5$ W; daya masukan $P_{in} = 12 \\times 0.5 = 6$ W. Efisiensi $= 2.5/6 \\times 100\\% = 41.7\\%$. Sisanya $3.5$ W menjadi panas.",
    },
    {
      tags: ["regulator-zener", "daya-maksimum"],
      q: "Dioda zener memiliki tegangan zener $6.2$ V dan disipasi daya maksimum $0.5$ W. Berapa arus zener maksimum yang diizinkan?",
      c: mA((0.5 / 6.2) * 1000, 1),
      w: [mA((6.2 / 0.5) * 1000, 1), mA((0.5 / 6.2) * 1000 * 10, 1), mA((0.5 / 6.2) * 1000 / 10, 2)],
      e: "$P_Z = V_Z I_Z$, sehingga $I_{Z(max)} = P_{Z(max)}/V_Z = 0.5/6.2 = 0.08065$ A $= 80.65$ mA $\\approx 80.6$ mA.",
    },
    {
      tags: ["regulator-zener", "resistor-seri"],
      q: "Regulator zener $V_Z = 10$ V dicatu dari $20$ V. Arus beban $50$ mA dan arus zener minimum agar tetap meregulasi adalah $5$ mA. Berapa nilai maksimum resistor seri $R_S$?",
      c: ohm((20 - 10) / 0.055, 1),
      w: [ohm((20 - 10) / 0.05, 1), ohm(10 / 0.1, 1), ohm((20 - 10) / 0.55, 1)],
      e: "Arus resistor seri harus sama dengan $I_L + I_Z = 50 + 5 = 55$ mA. Tegangan pada $R_S = 20 - 10 = 10$ V. Maka $R_S = 10/0.055 = 181.8\\ \\Omega$; nilai lebih besar membuat arus zener turun di bawah 5 mA.",
    },
    {
      tags: ["regulator-zener", "daya"],
      q: "Dioda zener $5.1$ V dialiri arus $30$ mA pada kondisi regulasi. Berapa daya yang didisipasi zener?",
      c: "153 mW",
      w: ["15.3 mW", "1.53 W", "51 mW"],
      e: "$P_Z = V_Z I_Z = 5.1 \\times 0.030 = 0.153$ W $= 153$ mW.",
    },
  ]),
);

// 19. Transformator
problems.push(
  ...template("soal-elektronika-transformator", "transformator", "Transformator dan Rasio Lilitan", [
    {
      tags: ["transformator", "rasio-lilitan"],
      q: "Transformator ideal memiliki $1000$ lilitan primer dan $200$ lilitan sekunder. Jika tegangan primer $220$ V, berapa tegangan sekundernya?",
      c: V(220 * (200 / 1000)),
      w: [V(220 * (1000 / 200)), V(220), V(220 * (200 / 1000) / 2)],
      e: "Rasio tegangan sama dengan rasio lilitan: $V_s/V_p = N_s/N_p$. Maka $V_s = 220 \\times 200/1000 = 44$ V.",
    },
    {
      tags: ["transformator", "step-up"],
      q: "Transformator step-up memiliki $500$ lilitan primer dan $1000$ lilitan sekunder. Sumber primer $120$ V. Berapa tegangan sekunder idealnya?",
      c: V(120 * (1000 / 500)),
      w: [V(120 * (500 / 1000)), V(120), V(120 * (1000 / 500) * 2)],
      e: "$V_s = V_p \\cdot N_s/N_p = 120 \\times 1000/500 = 240$ V.",
    },
    {
      tags: ["transformator", "step-up"],
      q: "Transformator memiliki $N_p = 400$ lilitan dan $N_s = 2000$ lilitan. Jika primer dicatu $120$ V, berapa tegangan sekunder?",
      c: V(120 * (2000 / 400)),
      w: [V(120 * (400 / 2000)), V(120 * (2000 / 400) / 2.5), V(120 * (2000 / 400) * 2)],
      e: "$V_s = 120 \\times 2000/400 = 120 \\times 5 = 600$ V.",
    },
    {
      tags: ["transformator", "rasio-lilitan"],
      q: "Transformator step-down memiliki $1100$ lilitan primer dan $100$ lilitan sekunder. Tegangan sekunder terukur $12$ V. Berapa tegangan primernya?",
      c: V(12 * (1100 / 100)),
      w: [V(12 * (100 / 1100), 3), V(12 * 10), V(12 * (1100 / 100) / 10)],
      e: "$V_p = V_s \\cdot N_p/N_s = 12 \\times 1100/100 = 132$ V.",
    },
    {
      tags: ["transformator", "arus-primer", "step-down"],
      q: "Transformator ideal $N_p = 1000$ lilitan dan $N_s = 500$ lilitan dicatu $220$ V pada primer. Sekunder dibebani resistor $55\\ \\Omega$. Berapa arus primer?",
      c: A((110 / 55) * (500 / 1000)),
      w: [A(110 / 55), A((110 / 55) * (500 / 1000) / 2), A((110 / 55) * (1000 / 500))],
      e: "$V_s = 220 \\times 500/1000 = 110$ V, sehingga $I_s = 110/55 = 2$ A. Untuk trafo ideal $I_p = I_s N_s/N_p = 2 \\times 500/1000 = 1$ A.",
    },
    {
      tags: ["transformator", "arus-sekunder", "step-down"],
      q: "Transformator ideal dengan $N_p = 600$ lilitan dan $N_s = 60$ lilitan menarik arus primer $0.1$ A. Berapa arus sekundernya?",
      c: A(0.1 * (600 / 60)),
      w: [A(0.1 * (60 / 600), 3), A(0.1 * (600 / 60) * 10), A(0.1)],
      e: "Untuk trafo ideal, $I_p N_p = I_s N_s$, sehingga $I_s = I_p N_p/N_s = 0.1 \\times 600/60 = 1$ A.",
    },
    {
      tags: ["transformator", "daya", "arus-primer"],
      q: "Transformator ideal mencatu beban $100$ W pada sekunder. Jika tegangan primer $220$ V, berapa arus primer yang ditarik?",
      c: A(100 / 220),
      w: [A(220 / 100), A(100 / 220 * 0.5), A(100 / 220 * 4)],
      e: "Trafo ideal tidak kehilangan daya, sehingga $P_p = P_s = 100$ W. Maka $I_p = P_p/V_p = 100/220 = 0.455$ A.",
    },
    {
      tags: ["transformator", "arus-primer", "rasio-lilitan"],
      q: "Transformator step-down memiliki perbandingan $N_p : N_s = 10 : 1$ dan dicatu $230$ V pada primer. Arus sekunder yang mengalir $2$ A. Berapa arus primernya?",
      c: A(2 * (1 / 10)),
      w: [A(2), A(2 * 10), A(2 * (1 / 10) / 10)],
      e: "$I_p N_p = I_s N_s$, sehingga $I_p = I_s \\cdot N_s/N_p = 2 \\times 1/10 = 0.2$ A. Tegangan sekunder $23$ V dan daya $\\approx 46$ W.",
    },
    {
      tags: ["transformator", "efisiensi"],
      q: "Transformator nyata menerima daya $500$ W pada primer dan mengirimkan $450$ W ke sekunder. Berapa efisiensi transformator tersebut?",
      c: "90%",
      w: ["95%", "80%", "11%"],
      e: "$\\eta = P_{out}/P_{in} \\times 100\\% = 450/500 \\times 100\\% = 90\\%$. Daya yang hilang $50$ W menjadi panas pada inti dan kumparan.",
    },
    {
      tags: ["transformator", "step-down"],
      q: "Transformator step-down memiliki $2000$ lilitan primer dan $250$ lilitan sekunder. Jika primer dihubungkan ke $220$ V, berapa tegangan sekunder idealnya?",
      c: V(220 * (250 / 2000)),
      w: [V(220 * (2000 / 250) / 16), V(220 * (2000 / 250) / 2), V(220 * (250 / 2000) * 2)],
      e: "$V_s = 220 \\times 250/2000 = 220 \\times 1/8 = 27.5$ V.",
    },
  ]),
);

// 20. Motor Listrik Dasar
const nsRpm = (f: number, p: number) => (120 * f) / p;
const omegaRpm = (rpm: number) => (2 * Math.PI * rpm) / 60;

problems.push(
  ...template("soal-elektronika-motor-listrik", "motor-listrik", "Motor Listrik Dasar", [
    {
      tags: ["motor-listrik", "motor-induksi", "kecepatan-sinkron"],
      q: "Motor induksi memiliki $4$ kutub dan dicatu sumber $50$ Hz. Berapa kecepatan sinkron medan putarnya?",
      c: `${fmt(nsRpm(50, 4), 0)} rpm`,
      w: ["3000 rpm", "750 rpm", "600 rpm"],
      e: "Kecepatan sinkron $n_s = 120f/p = 120 \\times 50/4 = 1500$ rpm, dengan $p$ adalah jumlah kutub.",
    },
    {
      tags: ["motor-listrik", "motor-induksi", "kecepatan-sinkron"],
      q: "Motor induksi dua kutub bekerja pada sumber $60$ Hz. Berapa kecepatan sinkronnya?",
      c: `${fmt(nsRpm(60, 2), 0)} rpm`,
      w: ["1800 rpm", "7200 rpm", "3000 rpm"],
      e: "$n_s = 120f/p = 120 \\times 60/2 = 3600$ rpm.",
    },
    {
      tags: ["motor-listrik", "motor-induksi", "kecepatan-sinkron"],
      q: "Motor induksi enam kutub dicatu sumber $50$ Hz. Berapa kecepatan medan putar sinkronnya?",
      c: `${fmt(nsRpm(50, 6), 0)} rpm`,
      w: ["1500 rpm", "500 rpm", "3000 rpm"],
      e: "$n_s = 120f/p = 120 \\times 50/6 = 1000$ rpm.",
    },
    {
      tags: ["motor-listrik", "slip"],
      q: "Motor induksi memiliki kecepatan sinkron $1500$ rpm dan kecepatan rotor terukur $1440$ rpm. Berapa persen slip motor tersebut?",
      c: `${fmt(((1500 - 1440) / 1500) * 100, 2)}%`,
      w: ["4.17%", "60%", "96%"],
      e: "Slip $s = (n_s - n_r)/n_s \\times 100\\% = (1500 - 1440)/1500 \\times 100\\% = 60/1500 \\times 100\\% = 4\\%$.",
    },
    {
      tags: ["motor-listrik", "torsi", "daya-mekanik"],
      q: "Motor listrik berputar pada $1500$ rpm dan menghasilkan daya mekanik $1.5$ kW. Berapa torsi yang dihasilkan pada porosnya?",
      c: `${fmt((1500 / omegaRpm(1500)), 2)} N·m`,
      w: ["1.59 N·m", "15.9 N·m", "95.5 N·m"],
      e: "Kecepatan sudut $\\omega = 2\\pi n/60 = 2\\pi \\times 1500/60 = 157.08$ rad/s. Torsi $\\tau = P/\\omega = 1500/157.08 = 9.55$ N·m.",
    },
    {
      tags: ["motor-listrik", "torsi", "daya-mekanik"],
      q: "Sebuah motor menghasilkan torsi $20$ N·m pada putaran $1000$ rpm. Berapa daya mekanik yang dihasilkan motor?",
      c: `${fmt((20 * omegaRpm(1000)) / 1000, 2)} kW`,
      w: ["20.9 kW", "0.21 kW", "20 kW"],
      e: "$\\omega = 2\\pi \\times 1000/60 = 104.72$ rad/s. Daya $P = \\tau \\omega = 20 \\times 104.72 = 2094.4$ W $= 2.09$ kW.",
    },
    {
      tags: ["motor-listrik", "slip", "kecepatan-rotor"],
      q: "Motor induksi dengan kecepatan sinkron $3000$ rpm bekerja dengan slip $3\\%$. Berapa kecepatan rotor aktualnya?",
      c: `${fmt(3000 * (1 - 0.03), 0)} rpm`,
      w: ["3000 rpm", "90 rpm", "2700 rpm"],
      e: "$n_r = n_s(1 - s) = 3000 \\times (1 - 0.03) = 3000 \\times 0.97 = 2910$ rpm.",
    },
    {
      tags: ["motor-listrik", "motor-dc", "ggl-balik"],
      q: "Motor DC shunt diberi tegangan terminal $220$ V, menarik arus jangkar $10$ A, dan memiliki hambatan jangkar $1\\ \\Omega$. Berapa gaya gerak listrik balik (back EMF) motor?",
      c: V(220 - 10 * 1),
      w: [V(220 + 10 * 1), V(220), V(10 * 1)],
      e: "Pada motor DC, $V = E_b + I_a R_a$, sehingga $E_b = V - I_a R_a = 220 - 10 \\times 1 = 210$ V.",
    },
    {
      tags: ["motor-listrik", "motor-dc", "daya-elektromagnetik"],
      q: "Motor DC memiliki tegangan terminal $240$ V, arus jangkar $20$ A, dan $R_a = 0.5\\ \\Omega$. Berapa daya elektromagnetik (daya yang diubah menjadi daya mekanik) $E_b I_a$?",
      c: `${fmt(((240 - 20 * 0.5) * 20) / 1000, 2)} kW`,
      w: ["4.8 kW", "230 W", "4.7 kW"],
      e: "$E_b = V - I_a R_a = 240 - 20 \\times 0.5 = 230$ V. Daya elektromagnetik $P_{em} = E_b I_a = 230 \\times 20 = 4600$ W $= 4.6$ kW.",
    },
    {
      tags: ["motor-listrik", "slip", "kecepatan-rotor"],
      q: "Motor induksi empat kutub dicatu $50$ Hz dan bekerja pada slip $5\\%$. Berapa kecepatan rotor motor tersebut?",
      c: `${fmt(nsRpm(50, 4) * (1 - 0.05), 0)} rpm`,
      w: ["1500 rpm", "1575 rpm", "75 rpm"],
      e: "Kecepatan sinkron $n_s = 120 \\times 50/4 = 1500$ rpm. Kecepatan rotor $n_r = n_s(1 - s) = 1500 \\times 0.95 = 1425$ rpm.",
    },
  ]),
);

// 21. Pengukuran Listrik
problems.push(
  ...template("soal-elektronika-pengukuran-listrik", "pengukuran-listrik", "Pengukuran Listrik dan Alat Ukur", [
    {
      tags: ["pengukuran-listrik", "voltmeter", "akurasi"],
      q: "Voltmeter dengan batas ukur $0$–$10$ V memiliki ketelitian $\\pm 1\\%$ dari skala penuh. Berapa ketidakpastian absolut pengukuran pada batas ukur tersebut?",
      c: V(0.01 * 10),
      w: [V(0.001 * 10), V(0.05 * 10), V(1)],
      e: "Ketelitian $1\\%$ skala penuh $= 0.01 \\times 10\\ \\text{V} = 0.1$ V. Kesalahan ini berlaku sebagai batas maksimum di sepanjang skala.",
    },
    {
      tags: ["pengukuran-listrik", "amperemeter", "akurasi"],
      q: "Amperemeter batas ukur $0$–$5$ A memiliki ketelitian $\\pm 0.5\\%$ skala penuh. Berapa ketidakpastian absolutnya dalam mA?",
      c: mA(0.005 * 5 * 1000, 0),
      w: [mA(0.0005 * 5 * 1000, 1), mA(0.005 * 5 * 1000 * 10, 0), mA(5, 0)],
      e: "$\\pm 0.5\\% \\times 5\\ \\text{A} = \\pm 0.025$ A $= 25$ mA.",
    },
    {
      tags: ["pengukuran-listrik", "amperemeter", "shunt"],
      q: "Galvanometer dengan arus skala penuh $1$ mA dan hambatan dalam $100\\ \\Omega$ akan diubah menjadi amperemeter berbatas ukur $100$ mA. Berapa hambatan shunt yang harus dipasang paralel?",
      c: ohm((100 * 1) / (100 - 1)),
      w: [ohm(1), ohm(100), ohm(0.1)],
      e: "Arus yang lewat shunt $= 100 - 1 = 99$ mA. Tegangan skala penuh meter $= 1\\text{mA} \\times 100\\Omega = 0.1$ V. Maka $R_{sh} = 0.1/0.099 = 1.01\\ \\Omega$.",
    },
    {
      tags: ["pengukuran-listrik", "voltmeter", "pengali"],
      q: "Galvanometer dengan arus skala penuh $1$ mA dan hambatan dalam $100\\ \\Omega$ akan dipakai sebagai voltmeter berbatas ukur $10$ V. Berapa resistor seri pengali yang diperlukan?",
      c: "9.9 kΩ",
      w: ["10 kΩ", "100 Ω", "1 kΩ"],
      e: "Hambatan total voltmeter $= V/I_m = 10/0.001 = 10\\ \\text{k}\\Omega$. Resistor seri $= 10\\ \\text{k}\\Omega - 100\\ \\Omega = 9.9\\ \\text{k}\\Omega$.",
    },
    {
      tags: ["pengukuran-listrik", "kesalahan-ukur"],
      q: "Nilai hambatan sebenarnya $100\\ \\Omega$, tetapi hasil pengukuran menunjukkan $98\\ \\Omega$. Berapa persen kesalahan pengukuran tersebut (relatif terhadap nilai sebenarnya)?",
      c: `${fmt(((98 - 100) / 100) * 100, 2)}%`,
      w: ["2%", "-2.04%", "0.2%"],
      e: "Kesalahan relatif $= (x_{ukur} - x_{benar})/x_{benar} \\times 100\\% = (98 - 100)/100 \\times 100\\% = -2\\%$ (pembacaan lebih rendah 2%).",
    },
    {
      tags: ["pengukuran-listrik", "pembebanan-voltmeter"],
      q: "Pembagi $R_1 = R_2 = 100\\ \\text{k}\\Omega$ dicatu $12$ V. Voltmeter dengan hambatan dalam $1\\ \\text{M}\\Omega$ dipasang paralel pada $R_2$. Berapa tegangan yang terbaca voltmeter?",
      c: V(12 * (Rpar([100e3, 1e6]) / (100e3 + Rpar([100e3, 1e6]))), 2),
      w: ["6 V", "5.5 V", "6.3 V"],
      e: "Voltmeter membebani $R_2$: $100\\text{k} \\parallel 1\\text{M} = 90.91\\text{k}\\Omega$. Tegangan terbaca $= 12 \\times 90.91/(100 + 90.91) = 5.71$ V, lebih kecil dari nilai tanpa beban $6$ V.",
    },
    {
      tags: ["pengukuran-listrik", "sensitivitas-voltmeter"],
      q: "Voltmeter memiliki sensitivitas $20\\ \\text{k}\\Omega/\\text{V}$ dan digunakan pada batas ukur $10$ V. Berapa hambatan dalam voltmeter tersebut?",
      c: "200 kΩ",
      w: ["20 kΩ", "2 MΩ", "10 kΩ"],
      e: "$R_{dalam} = \\text{sensitivitas} \\times \\text{batas ukur} = 20\\ \\text{k}\\Omega/\\text{V} \\times 10\\ \\text{V} = 200\\ \\text{k}\\Omega$.",
    },
    {
      tags: ["pengukuran-listrik", "ketidakpastian"],
      q: "Amperemeter digital membaca $2.00$ A dengan ketelitian $\\pm 2\\%$ dari pembacaan. Berapa ketidakpastian absolut hasil pengukuran tersebut?",
      c: A(0.02 * 2),
      w: [A(0.02 * 2 * 10), A(0.01 * 2), A(2 + 0.02)],
      e: "Ketidakpastian $= 2\\% \\times 2.00\\ \\text{A} = 0.04$ A. Hasil pengukuran ditulis $(2.00 \\pm 0.04)$ A.",
    },
    {
      tags: ["pengukuran-listrik", "amperemeter", "shunt"],
      q: "Meter dengan arus skala penuh $1$ mA dan hambatan dalam $50\\ \\Omega$ diubah menjadi amperemeter berbatas ukur $10$ mA. Berapa hambatan shunt yang diperlukan?",
      c: ohm((50 * 1) / (10 - 1)),
      w: [ohm(5), ohm(45), ohm(0.556, 3)],
      e: "Arus shunt $= 10 - 1 = 9$ mA. Tegangan meter pada skala penuh $= 1\\text{mA} \\times 50\\Omega = 50$ mV. Maka $R_{sh} = 50\\text{mV}/9\\text{mA} = 5.56\\ \\Omega$.",
    },
    {
      tags: ["pengukuran-listrik", "kalibrasi", "kesalahan-ukur"],
      q: "Sebuah voltmeter menunjukkan angka $105$ V ketika tegangan sebenarnya $100$ V. Berapa persen kesalahan (error) alat ukur tersebut terhadap nilai sebenarnya?",
      c: "+5%",
      w: ["-5%", "+1.05%", "+0.05%"],
      e: "Error relatif $= (x_{ukur} - x_{benar})/x_{benar} \\times 100\\% = (105 - 100)/100 \\times 100\\% = +5\\%$ (pembacaan terlalu tinggi 5%).",
    },
  ]),
);

// 22. Kode Warna Resistor
problems.push(
  ...template("soal-elektronika-kode-warna-resistor", "kode-warna-resistor", "Kode Warna Resistor", [
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Resistor empat gelang memiliki urutan warna coklat - hitam - merah - emas. Berapa nilai hambatan dan toleransinya?",
      c: "1 kΩ ±5%",
      w: ["100 Ω ±5%", "10 kΩ ±5%", "1 kΩ ±10%"],
      e: "Coklat $= 1$, hitam $= 0$, merah $= \\times 10^2$, emas $= \\pm 5\\%$. Nilai $= 10 \\times 100 = 1000\\ \\Omega = 1\\ \\text{k}\\Omega$ dengan toleransi $\\pm 5\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Gelang warna resistor adalah merah - merah - coklat - emas. Berapa nilai hambatannya?",
      c: "220 Ω ±5%",
      w: ["22 Ω ±5%", "2.2 kΩ ±5%", "220 Ω ±10%"],
      e: "Merah $= 2$, merah $= 2$, coklat $= \\times 10^1$, emas $= \\pm 5\\%$. Nilai $= 22 \\times 10 = 220\\ \\Omega \\pm 5\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Resistor bergelang kuning - ungu - oranye - perak. Berapa nilai hambatan dan toleransinya?",
      c: "47 kΩ ±10%",
      w: ["4.7 kΩ ±10%", "470 kΩ ±10%", "47 kΩ ±5%"],
      e: "Kuning $= 4$, ungu $= 7$, oranye $= \\times 10^3$, perak $= \\pm 10\\%$. Nilai $= 47 \\times 1000 = 47\\ \\text{k}\\Omega \\pm 10\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Gelang resistor berurutan oranye - oranye - coklat - coklat. Berapa nilai hambatan dan toleransinya?",
      c: "330 Ω ±1%",
      w: ["33 Ω ±1%", "3.3 kΩ ±1%", "330 Ω ±5%"],
      e: "Oranye $= 3$, oranye $= 3$, coklat $= \\times 10^1$, coklat (toleransi) $= \\pm 1\\%$. Nilai $= 33 \\times 10 = 330\\ \\Omega \\pm 1\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Resistor memiliki gelang coklat - hijau - biru - emas. Berapa nilai hambatannya?",
      c: "15 MΩ ±5%",
      w: ["1.5 MΩ ±5%", "150 MΩ ±5%", "15 MΩ ±10%"],
      e: "Coklat $= 1$, hijau $= 5$, biru $= \\times 10^6$, emas $= \\pm 5\\%$. Nilai $= 15 \\times 10^6\\ \\Omega = 15\\ \\text{M}\\Omega \\pm 5\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "toleransi"],
      q: "Gelang keempat sebuah resistor berwarna emas. Berapa persen toleransi resistor tersebut?",
      c: "±5%",
      w: ["±10%", "±1%", "±20%"],
      e: "Kode toleransi gelang keempat: emas $= \\pm 5\\%$, perak $= \\pm 10\\%$, coklat $= \\pm 1\\%$, tanpa gelang $= \\pm 20\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Sebuah resistor bernilai $4.7\\ \\text{k}\\Omega$ dengan toleransi $\\pm 5\\%$ (empat gelang). Urutan warna gelangnya adalah ...",
      c: "kuning - ungu - merah - emas",
      w: [
        "kuning - ungu - oranye - emas",
        "hijau - ungu - merah - emas",
        "kuning - ungu - coklat - emas",
      ],
      e: "$4.7\\ \\text{k}\\Omega = 47 \\times 10^2\\ \\Omega$. Digit 4 $=$ kuning, 7 $=$ ungu, pengali $10^2 =$ merah, toleransi $\\pm 5\\% =$ emas.",
    },
    {
      tags: ["kode-warna-resistor", "toleransi", "rentang-nilai"],
      q: "Resistor bernilai $100\\ \\Omega$ memiliki toleransi $\\pm 5\\%$. Berapa rentang nilai hambatan aktual yang masih dianggap memenuhi spesifikasi?",
      c: "95 Ω sampai 105 Ω",
      w: ["90 Ω sampai 110 Ω", "99 Ω sampai 101 Ω", "95 Ω sampai 100 Ω"],
      e: "Batas toleransi $= 5\\% \\times 100\\ \\Omega = 5\\ \\Omega$. Rentang yang diizinkan $= 100 - 5$ sampai $100 + 5$, yaitu $95\\ \\Omega$ sampai $105\\ \\Omega$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor-lima-gelang"],
      q: "Resistor lima gelang memiliki warna coklat - hitam - hitam - coklat - coklat. Berapa nilai hambatan dan toleransinya?",
      c: "1 kΩ ±1%",
      w: ["100 Ω ±1%", "10 kΩ ±1%", "1 kΩ ±5%"],
      e: "Lima gelang: digit 1, 0, 0 lalu pengali coklat $\\times 10^1$, dan toleransi coklat $\\pm 1\\%$. Nilai $= 100 \\times 10 = 1000\\ \\Omega = 1\\ \\text{k}\\Omega \\pm 1\\%$.",
    },
    {
      tags: ["kode-warna-resistor", "resistor"],
      q: "Resistor $2.2\\ \\text{k}\\Omega$ memiliki toleransi $\\pm 10\\%$ (empat gelang). Urutan warnanya adalah ...",
      c: "merah - merah - merah - perak",
      w: [
        "merah - merah - coklat - perak",
        "merah - merah - oranye - perak",
        "merah - merah - merah - emas",
      ],
      e: "$2.2\\ \\text{k}\\Omega = 22 \\times 10^2\\ \\Omega$. Merah $= 2$, merah $= 2$, merah $= \\times 10^2$, perak $= \\pm 10\\%$.",
    },
  ]),
);

export function generate(): ProblemSeed[] {
  if (problems.length !== 220) {
    throw new Error(`Generator elektronika harus menghasilkan 220 soal, namun ${problems.length}.`);
  }
  return problems;
}
