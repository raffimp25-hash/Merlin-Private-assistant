/**
 * Bank soal kategori "komputer" — 20 topik x 10 varian parameter = 200 soal.
 *
 * Setiap varian menghitung jawaban dari parameter yang dibangkitkan secara
 * deterministik melalui rngFor(), sehingga hasil generate selalu identik.
 */
import { buildProblem, randInt, pick, rngFor, fmt, fmtInt } from "./problem-kit";
import type { ProblemDifficulty, ProblemSeed } from "./problem-kit";

interface VariantResult {
  question: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

type Variant = (r: () => number) => VariantResult;

interface TopicDef {
  topic: string;
  titleTopic: string;
  prefix: string;
  tags: string[];
  variants: Variant[];
}

const pct = (x: number, digits = 2) => `${fmt(x, digits)}%`;

function bitsNeeded(n: number): number {
  return Math.ceil(Math.log2(n));
}

function countOnes(n: number): number {
  let c = 0;
  let v = n;
  while (v > 0) {
    c += v & 1;
    v >>= 1;
  }
  return c;
}

function padBin(n: number, width: number): string {
  return n.toString(2).padStart(width, "0");
}

function padHex(n: number, width: number): string {
  return n.toString(16).toUpperCase().padStart(width, "0");
}

const TOPICS: TopicDef[] = [
  {
    topic: "sistem-bilangan",
    titleTopic: "Konversi sistem bilangan",
    prefix: "soal-komputer-sistem-bilangan",
    tags: ["biner", "heksadesimal", "oktal"],
    variants: [
      (r) => {
        const n = randInt(r, 45, 250);
        const bin = n.toString(2);
        return {
          question: `Bilangan desimal ${n} dikonversi ke basis 2. Hasil konversinya adalah ...`,
          correct: bin,
          distractors: [(n + 1).toString(2), (n - 1).toString(2), (n * 2).toString(2), n.toString(8)],
          explanation: `Bagi ${n} dengan 2 secara berulang, catat sisa setiap pembagian, lalu baca sisa dari yang terakhir sampai yang pertama. Rangkaian bit yang diperoleh adalah ${bin}. Uji balik: bobot bit pada ${bin} dijumlahkan tepat ${n}.`,
        };
      },
      (r) => {
        const n = randInt(r, 100, 255);
        const bin = n.toString(2);
        return {
          question: `Nilai desimal dari bilangan biner ${bin} adalah ...`,
          correct: String(n),
          distractors: [String(n + 1), String(n - 1), String(n + 2), String(n * 2)],
          explanation: `Kalikan setiap bit dengan bobot posisinya (1, 2, 4, 8, ... dari kanan), lalu jumlahkan. Untuk ${bin} hasil penjumlahan bobotnya adalah ${n}.`,
        };
      },
      (r) => {
        const n = randInt(r, 200, 4095);
        const hex = n.toString(16).toUpperCase();
        return {
          question: `Bilangan desimal ${n} jika ditulis dalam heksadesimal (basis 16) adalah ...`,
          correct: hex,
          distractors: [(n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), n.toString(2), n.toString(8)],
          explanation: `Bagi ${n} dengan 16 berulang kali, sisa 10 sampai 15 ditulis A sampai F. Sisa terakhir dibaca dari bawah ke atas menghasilkan ${hex}.`,
        };
      },
      (r) => {
        const n = randInt(r, 26, 4095);
        const hex = n.toString(16).toUpperCase();
        return {
          question: `Bilangan heksadesimal ${hex} memiliki nilai desimal ...`,
          correct: String(n),
          distractors: [String(n + 16), String(n - 16), String(n + 1), String(n * 16)],
          explanation: `Hitung ${hex} sebagai jumlah digit dikali pangkat 16: digit paling kanan berbobot 16^0, berikutnya 16^1, dan seterusnya. Hasil akhirnya ${n}.`,
        };
      },
      (r) => {
        const n = randInt(r, 64, 511);
        const oct = n.toString(8);
        return {
          question: `Bilangan desimal ${n} dinyatakan dalam basis 8 (oktal) menjadi ...`,
          correct: oct,
          distractors: [(n + 1).toString(8), (n - 1).toString(8), n.toString(2), n.toString(16).toUpperCase()],
          explanation: `Bagi ${n} dengan 8 berulang kali dan catat sisanya (0 sampai 7). Membaca sisa dari bawah ke atas memberi ${oct}.`,
        };
      },
      (r) => {
        const n = randInt(r, 64, 511);
        const oct = n.toString(8);
        return {
          question: `Nilai desimal dari bilangan oktal ${oct} adalah ...`,
          correct: String(n),
          distractors: [String(Number.parseInt(oct, 10)), String(n + 8), String(n - 8), String(n + 1)],
          explanation: `Setiap digit ${oct} dikalikan pangkat 8 sesuai posisinya lalu dijumlahkan. Hasilnya ${n}. Membaca digit oktal seolah desimal (${Number.parseInt(oct, 10)}) adalah kekeliruan yang sering terjadi.`,
        };
      },
      (r) => {
        const n = randInt(r, 128, 255);
        const bin = padBin(n, 8);
        const hex = padHex(n, 2);
        return {
          question: `Bilangan biner 8 bit ${bin} jika dikonversi ke heksadesimal adalah ...`,
          correct: hex,
          distractors: [n.toString(8), (n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), n.toString(10)],
          explanation: `Kelompokkan ${bin} menjadi dua kelompok 4 bit: ${bin.slice(0, 4)} dan ${bin.slice(4)}. Setiap kelompok 4 bit setara satu digit heksadesimal, sehingga hasilnya ${hex}.`,
        };
      },
      (r) => {
        const n = randInt(r, 16, 127);
        const hex = padHex(n, 2);
        const bin = padBin(n, 8);
        return {
          question: `Bilangan heksadesimal ${hex} jika ditulis dalam biner 8 bit adalah ...`,
          correct: bin,
          distractors: [n.toString(2), padBin(n + 1, 8), n.toString(8), padBin(n - 1, 8)],
          explanation: `Ubah tiap digit ${hex} menjadi 4 bit: digit pertama dan kedua masing-masing dipetakan ke pola 4 bit. Gabungan keduanya adalah ${bin}.`,
        };
      },
      (r) => {
        const n = randInt(r, 8, 31);
        const oct = n.toString(8);
        const bin = padBin(n, 6);
        return {
          question: `Bilangan oktal ${oct} dinyatakan dalam biner 6 bit menjadi ...`,
          correct: bin,
          distractors: [n.toString(2), padBin(n + 1, 6), n.toString(16).toUpperCase(), oct],
          explanation: `Setiap digit oktal mewakili tepat 3 bit. Digit ${oct[0]} menjadi ${padBin(Number(oct[0]), 3)} dan digit ${oct[1]} menjadi ${padBin(Number(oct[1]), 3)}, sehingga gabungannya ${bin}.`,
        };
      },
      (r) => {
        const n = randInt(r, 256, 4095);
        const bin = padBin(n, 12);
        const hex = padHex(n, 3);
        return {
          question: `Bilangan biner 12 bit ${bin} sama dengan heksadesimal ...`,
          correct: hex,
          distractors: [(n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), n.toString(8), n.toString(10)],
          explanation: `Pecah ${bin} menjadi tiga kelompok 4 bit: ${bin.slice(0, 4)}, ${bin.slice(4, 8)}, dan ${bin.slice(8)}. Tiap kelompok menjadi satu digit heksadesimal, hasilnya ${hex}.`,
        };
      },
    ],
  },
  {
    topic: "aritmetika-biner",
    titleTopic: "Aritmetika biner dan two's complement",
    prefix: "soal-komputer-aritmetika-biner",
    tags: ["biner", "twos-complement", "overflow"],
    variants: [
      (r) => {
        const a = randInt(r, 5, 40);
        const b = randInt(r, 5, 40);
        const sum = a + b;
        return {
          question: `Hasil penjumlahan biner ${a.toString(2)} + ${b.toString(2)} dalam basis 2 adalah ...`,
          correct: sum.toString(2),
          distractors: [sum.toString(10), (sum + 1).toString(2), (sum - 1).toString(2), a.toString(2) + b.toString(2)],
          explanation: `Jumlahkan nilai desimalnya lebih dulu: ${a} + ${b} = ${sum}. Kemudian ubah ${sum} ke biner sehingga diperoleh ${sum.toString(2)}. Menempelkan kedua pola bit tanpa menjumlahkan bukan operasi penjumlahan.`,
        };
      },
      (r) => {
        const a = randInt(r, 20, 63);
        const b = randInt(r, 5, a - 1);
        const diff = a - b;
        return {
          question: `Hasil pengurangan biner ${a.toString(2)} - ${b.toString(2)} adalah ...`,
          correct: diff.toString(2),
          distractors: [diff.toString(10), (diff + 1).toString(2), (diff - 1).toString(2), (a + b).toString(2)],
          explanation: `Kurangkan dalam desimal: ${a} - ${b} = ${diff}. Konversi ${diff} ke basis 2 menghasilkan ${diff.toString(2)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 1, 127);
        const val = (256 - n) & 0xff;
        return {
          question: `Representasi two's complement 8 bit dari bilangan -${n} adalah ...`,
          correct: padBin(val, 8),
          distractors: [padBin(n, 8), padBin(255 - n, 8), padBin((val + 1) & 0xff, 8), padBin((val - 1) & 0xff, 8)],
          explanation: `Tulis ${n} dalam 8 bit, balik semua bitnya (menjadi ${padBin(255 - n, 8)}), lalu tambahkan 1. Hasilnya ${padBin(val, 8)}, yang memang bernilai -${n} dalam two's complement.`,
        };
      },
      (r) => {
        const n = randInt(r, 1, 128);
        const val = (256 - n) & 0xff;
        return {
          question: `Pola bit ${padBin(val, 8)} dibaca sebagai bilangan bertanda two's complement 8 bit. Nilai desimalnya adalah ...`,
          correct: String(-n),
          distractors: [String(256 - n), String(n), String(-(n + 1)), String(-(n - 1))],
          explanation: `Bit paling kiri bernilai 1, sehingga bilangan negatif. Kurangkan 2^8 dengan nilai unsigned-nya: ${val} - 256 = ${-n}. Membaca pola itu sebagai unsigned memberi ${256 - n}, bukan nilai bertanda.`,
        };
      },
      (r) => {
        const a = randInt(r, -40, -5);
        const b = randInt(r, 5, 30);
        const sum = a + b;
        return {
          question: `Dalam aritmetika two's complement 8 bit, ${padBin(a & 0xff, 8)} + ${padBin(b & 0xff, 8)} menghasilkan pola bit ...`,
          correct: padBin(sum & 0xff, 8),
          distractors: [padBin((sum + 1) & 0xff, 8), padBin((sum - 1) & 0xff, 8), padBin((b - a) & 0xff, 8), padBin(a & 0xff, 8)],
          explanation: `Pola ${padBin(a & 0xff, 8)} mewakili ${a} dan ${padBin(b & 0xff, 8)} mewakili ${b}. Jumlahnya ${sum}, yang dalam 8 bit ditulis ${padBin(sum & 0xff, 8)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 100, 255);
        const ones = countOnes(n);
        return {
          question: `Berapa banyak bit bernilai 1 pada representasi biner 8 bit dari bilangan ${n}?`,
          correct: String(ones),
          distractors: [String(ones + 1), String(ones - 1), "8", String(n.toString(2).length)],
          explanation: `Representasi 8 bit dari ${n} adalah ${padBin(n, 8)}. Menghitung bit yang bernilai 1 menghasilkan ${ones} bit.`,
        };
      },
      (r) => {
        const n = randInt(r, 3, 60);
        const k = randInt(r, 2, 4);
        const res = n << k;
        return {
          question: `Hasil operasi bitwise shift left ${n} << ${k} adalah ...`,
          correct: String(res),
          distractors: [String(n * k), String(n + 2 ** k), String(res + 1), String(n * 2 ** (k + 1))],
          explanation: `Shift left sebanyak ${k} posisi sama dengan mengalikan dengan 2^${k} = ${2 ** k}. Jadi ${n} x ${2 ** k} = ${res}.`,
        };
      },
      (r) => {
        const width = pick(r, [4, 8, 16]);
        const min = -(2 ** (width - 1));
        return {
          question: `Bilangan terkecil (paling negatif) yang dapat direpresentasikan dalam format two's complement ${width} bit adalah ...`,
          correct: String(min),
          distractors: [String(2 ** (width - 1)), String(min + 1), String(-(2 ** width)), String(-(2 ** (width - 1) - 1))],
          explanation: `Rentang two's complement ${width} bit adalah -2^${width - 1} sampai 2^${width - 1} - 1. Batas bawahnya ${min}, sedangkan batas atasnya ${2 ** (width - 1) - 1}.`,
        };
      },
      (r) => {
        const a = randInt(r, 150, 250);
        let b = randInt(r, 20, 100);
        if (a + b <= 255) b = 256 - a + randInt(r, 1, 40);
        const sum = a + b;
        const low = sum & 0xff;
        return {
          question: `Dua bilangan 8 bit unsigned ${a} dan ${b} dijumlahkan pada register 8 bit. Nilai yang tersimpan di register (carry diabaikan) adalah ...`,
          correct: String(low),
          distractors: [String(sum), String(sum - 255), String(255 - low), String(sum & 0x7f)],
          explanation: `Jumlah sebenarnya ${a} + ${b} = ${sum}. Karena melebihi 255, terjadi carry out. Nilai 8 bit yang tersisa adalah ${sum} - 256 = ${low}.`,
        };
      },
      (r) => {
        const n = randInt(r, 1, 7);
        const val = (16 - n) & 0xf;
        return {
          question: `Representasi two's complement 4 bit dari bilangan -${n} adalah ...`,
          correct: padBin(val, 4),
          distractors: [padBin(n, 4), padBin((15 - n) & 0xf, 4), padBin((val + 1) & 0xf, 4), padBin((n + 8) & 0xf, 4)],
          explanation: `Dengan lebar 4 bit, balik bit dari ${padBin(n, 4)} menjadi ${padBin((15 - n) & 0xf, 4)}, lalu tambah 1 sehingga diperoleh ${padBin(val, 4)}. Pola ini bernilai -${n}.`,
        };
      },
    ],
  },
  {
    topic: "representasi-data",
    titleTopic: "Representasi dan ukuran data",
    prefix: "soal-komputer-representasi-data",
    tags: ["memori", "citra", "audio"],
    variants: [
      (r) => {
        const g = pick(r, [4, 8, 16, 32]);
        const bytes = g * 2 ** 30;
        return {
          question: `Kapasitas RAM sebesar ${g} GB dengan 1 GB = $2^{30}$ byte setara dengan berapa byte?`,
          correct: `${fmtInt(bytes)} byte`,
          distractors: [`${fmtInt(g * 10 ** 9)} byte`, `${fmtInt(g * 2 ** 20)} byte`, `${fmtInt(g * 2 ** 40)} byte`, `${fmtInt(bytes / 8)} byte`],
          explanation: `Kalikan ${g} dengan $2^{30}$ = ${fmtInt(2 ** 30)}. Hasilnya ${fmtInt(bytes)} byte. Angka ${fmtInt(g * 10 ** 9)} muncul bila memakai kelipatan 10^9, bukan pangkat dua.`,
        };
      },
      (r) => {
        const b = pick(r, [16, 20, 24, 32]);
        const addr = 2 ** b;
        return {
          question: `Sebuah prosesor memiliki bus alamat ${b} bit. Berapa banyak alamat memori berbeda yang dapat dialamatkan?`,
          correct: fmtInt(addr),
          distractors: [fmtInt(addr - 1), fmtInt(addr / 2), fmtInt(addr * 2), fmtInt(b * 1024)],
          explanation: `Setiap bit alamat menggandakan jumlah alamat, sehingga kapasitas ruang alamat adalah 2^${b} = ${fmtInt(addr)} alamat.`,
        };
      },
      (r) => {
        const w = pick(r, [640, 800, 1024, 1280]);
        const h = pick(r, [480, 600, 768, 1024]);
        const bpp = pick(r, [8, 24, 32]);
        const bytes = (w * h * bpp) / 8;
        return {
          question: `Citra berukuran ${w} x ${h} piksel dengan kedalaman warna ${bpp} bit per piksel disimpan tanpa kompresi. Ukurannya adalah ...`,
          correct: `${fmt(bytes / 1024, 1)} KB`,
          distractors: [`${fmt((w * h) / 1024, 1)} KB`, `${fmt(bytes / 1024 / 8, 1)} KB`, `${fmt(bytes / 1000, 1)} KB`, `${fmt((bytes / 1024) * 8, 1)} KB`],
          explanation: `Jumlah piksel ${w} x ${h} = ${fmtInt(w * h)}. Total bit = ${fmtInt(w * h)} x ${bpp} = ${fmtInt(w * h * bpp)} bit, lalu dibagi 8 menjadi ${fmtInt(bytes)} byte atau ${fmt(bytes / 1024, 1)} KB.`,
        };
      },
      (r) => {
        const sr = pick(r, [8000, 16000, 22050, 44100]);
        const bits = pick(r, [8, 16]);
        const ch = pick(r, [1, 2]);
        const dur = randInt(r, 5, 60);
        const bytes = (sr * bits * ch * dur) / 8;
        return {
          question: `Rekaman audio PCM ${dur} detik dengan sampling rate ${fmtInt(sr)} Hz, resolusi ${bits} bit, dan ${ch} kanal membutuhkan ruang sekitar ...`,
          correct: `${fmt(bytes / 1048576, 2)} MB`,
          distractors: [`${fmt(bytes / 1048576 / ch, 2)} MB`, `${fmt((sr * bits * ch) / 8 / 1048576, 2)} MB`, `${fmt(bytes / 1000000, 2)} MB`, `${fmt((bytes * 8) / 1048576, 2)} MB`],
          explanation: `Byte per detik = ${fmtInt(sr)} x ${bits} x ${ch} / 8 = ${fmtInt((sr * bits * ch) / 8)} byte. Dikalikan ${dur} detik menjadi ${fmtInt(bytes)} byte atau ${fmt(bytes / 1048576, 2)} MB.`,
        };
      },
      (r) => {
        const mem = pick(r, [4, 8, 16]);
        const pageKB = pick(r, [4, 8, 16]);
        const pages = (mem * 1024) / pageKB;
        return {
          question: `Memori fisik sebesar ${mem} GB dibagi menjadi frame berukuran ${pageKB} KB. Berapa jumlah frame yang tersedia?`,
          correct: `${fmtInt(pages)} frame`,
          distractors: [`${fmtInt(pages / 2)} frame`, `${fmtInt(pages * 2)} frame`, `${fmtInt(mem * 1024)} frame`, `${fmtInt(pages + 1)} frame`],
          explanation: `Ubah ${mem} GB menjadi KB: ${mem} x 1024 x 1024 = ${fmtInt(mem * 1048576)} KB. Bagi dengan ${pageKB} KB sehingga diperoleh ${fmtInt(pages)} frame.`,
        };
      },
      (r) => {
        const sizeMB = pick(r, [10, 20, 50, 100]);
        const bw = pick(r, [10, 20, 50, 100]);
        const sec = (sizeMB * 8) / bw;
        return {
          question: `Berkas berukuran ${sizeMB} MB dikirim melalui jaringan berkecepatan ${bw} Mbps. Waktu transfer idealnya adalah ...`,
          correct: `${fmt(sec, 1)} detik`,
          distractors: [`${fmt(sizeMB / bw, 1)} detik`, `${fmt(sec * 8, 1)} detik`, `${fmt(sec / 2, 1)} detik`, `${fmt(sec * 2, 1)} detik`],
          explanation: `Ubah ukuran ke bit: ${sizeMB} x 8 = ${sizeMB * 8} Mbit. Bagi dengan ${bw} Mbps menjadi ${fmt(sec, 1)} detik. Lupa mengalikan 8 akan memberi ${fmt(sizeMB / bw, 1)} detik.`,
        };
      },
      (r) => {
        const w = pick(r, [640, 1280, 1920]);
        const h = pick(r, [480, 720, 1080]);
        const total = w * h;
        return {
          question: `Sebuah layar beresolusi ${w} x ${h} piksel memiliki berapa piksel total?`,
          correct: `${fmtInt(total)} piksel`,
          distractors: [`${fmtInt(total * 3)} piksel`, `${fmtInt(w + h)} piksel`, `${fmtInt(total / 2)} piksel`, `${fmtInt((total * 24) / 8)} piksel`],
          explanation: `Jumlah piksel adalah hasil kali lebar dan tinggi: ${w} x ${h} = ${fmtInt(total)} piksel.`,
        };
      },
      (r) => {
        const chars = pick(r, [1536, 2048, 4096, 8192]);
        return {
          question: `Sebuah dokumen teks berisi ${fmtInt(chars)} karakter ASCII (1 karakter = 1 byte). Ukuran dokumen tersebut adalah ...`,
          correct: `${fmt(chars / 1024, 2)} KB`,
          distractors: [`${fmt(chars / 1000, 2)} KB`, `${fmt((chars * 8) / 1024, 2)} KB`, `${fmt(chars / 1024 / 8, 2)} KB`, `${fmt(chars / 1024 / 2, 2)} KB`],
          explanation: `Total byte = ${fmtInt(chars)} byte. Bagi dengan 1024: ${fmtInt(chars)} / 1024 = ${fmt(chars / 1024, 2)} KB.`,
        };
      },
      (r) => {
        const base = pick(r, [0x1000, 0x2000, 0x4000]);
        const size = pick(r, [2, 4, 8]);
        const idx = randInt(r, 1, 20);
        const addr = base + idx * size;
        return {
          question: `Alamat basis sebuah array adalah 0x${base.toString(16).toUpperCase()} dan setiap elemen berukuran ${size} byte. Alamat elemen dengan indeks ${idx} (0-based) adalah ...`,
          correct: `0x${addr.toString(16).toUpperCase()}`,
          distractors: [`0x${(addr + size).toString(16).toUpperCase()}`, `0x${(base + idx).toString(16).toUpperCase()}`, `0x${(base + idx * size * 2).toString(16).toUpperCase()}`, `0x${(addr - size).toString(16).toUpperCase()}`],
          explanation: `Alamat elemen = basis + indeks x ukuran elemen = 0x${base.toString(16).toUpperCase()} + ${idx} x ${size}. Hasilnya 0x${addr.toString(16).toUpperCase()}.`,
        };
      },
      (r) => {
        const bpp = pick(r, [1, 4, 8, 16, 24]);
        const colors = 2 ** bpp;
        return {
          question: `Citra dengan kedalaman warna ${bpp} bit per piksel dapat merepresentasikan berapa warna berbeda?`,
          correct: `${fmtInt(colors)} warna`,
          distractors: [`${fmtInt(colors - 1)} warna`, `${fmtInt(bpp * 2)} warna`, `${fmtInt(colors / 2)} warna`, `${fmtInt(bpp * 256)} warna`],
          explanation: `Setiap bit menggandakan jumlah kombinasi, sehingga ${bpp} bit memberi 2^${bpp} = ${fmtInt(colors)} warna.`,
        };
      },
    ],
  },
  {
    topic: "arsitektur-cpu",
    titleTopic: "Kinerja dan arsitektur CPU",
    prefix: "soal-komputer-arsitektur-cpu",
    tags: ["cpi", "amdahl", "clock"],
    variants: [
      (r) => {
        const icM = pick(r, [1, 2, 5, 10]);
        const cpi = pick(r, [1.5, 2, 2.5, 3]);
        const fGHz = pick(r, [1, 2, 3, 4]);
        const timeMs = (icM * cpi) / fGHz;
        return {
          question: `Program berisi ${icM} juta instruksi dijalankan pada CPU ${fGHz} GHz dengan CPI ${fmt(cpi, 2)}. Waktu eksekusinya adalah ...`,
          correct: `${fmt(timeMs, 2)} ms`,
          distractors: [`${fmt(timeMs * 1000, 2)} mikrodetik`, `${fmt(timeMs * 2, 2)} ms`, `${fmt(timeMs / 2, 2)} ms`, `${fmt(icM * cpi * fGHz, 2)} ms`],
          explanation: `Waktu = jumlah instruksi x CPI / frekuensi. Jumlah instruksi ${icM} juta = ${fmtInt(icM * 1e6)}, sehingga waktu = (${fmtInt(icM * 1e6)} x ${fmt(cpi, 2)}) / (${fGHz} x 10^9) = ${fmt(timeMs / 1000, 6)} detik atau ${fmt(timeMs, 2)} ms.`,
        };
      },
      (r) => {
        const c1 = randInt(r, 10, 50);
        const c2 = randInt(r, 20, 60);
        const c3 = randInt(r, 10, 40);
        const p1 = pick(r, [1, 2]);
        const p2 = pick(r, [2, 3]);
        const p3 = pick(r, [3, 4]);
        const total = c1 + c2 + c3;
        const avg = (c1 * p1 + c2 * p2 + c3 * p3) / total;
        return {
          question: `Sebuah program terdiri atas tiga kelas instruksi: ${c1} juta instruksi CPI ${p1}, ${c2} juta instruksi CPI ${p2}, dan ${c3} juta instruksi CPI ${p3}. CPI rata-ratanya adalah ...`,
          correct: fmt(avg, 2),
          distractors: [fmt((p1 + p2 + p3) / 3, 2), fmt(p3, 2), fmt(avg + 0.5, 2), fmt(avg * 2, 2)],
          explanation: `CPI rata-rata = total siklus / total instruksi = (${c1} x ${p1} + ${c2} x ${p2} + ${c3} x ${p3}) / ${total} = ${fmt(c1 * p1 + c2 * p2 + c3 * p3, 0)} / ${total} = ${fmt(avg, 2)}. Rata-rata biasa antar-CPI mengabaikan jumlah instruksi tiap kelas.`,
        };
      },
      (r) => {
        const p = pick(r, [0.5, 0.6, 0.75, 0.8, 0.9]);
        const n = pick(r, [2, 4, 8, 16]);
        const speedup = 1 / (1 - p + p / n);
        return {
          question: `Sebanyak ${fmt(p * 100, 0)}% waktu program dapat dipercepat dan sisanya tetap. Jika bagian yang dipercepat dijalankan pada ${n} prosesor, speedup menurut hukum Amdahl adalah ...`,
          correct: `${fmt(speedup, 2)}x`,
          distractors: [`${fmt(n, 2)}x`, `${fmt(1 / (1 - p), 2)}x`, `${fmt(p * n, 2)}x`, `${fmt(1 / (1 - p + p / (n * 2)), 2)}x`],
          explanation: `Amdahl: speedup = 1 / ((1 - p) + p/n) = 1 / (${fmt(1 - p, 2)} + ${fmt(p / n, 3)}) = ${fmt(speedup, 2)}. Speedup tidak pernah melebihi 1/(1-p) = ${fmt(1 / (1 - p), 2)}.`,
        };
      },
      (r) => {
        const fMHz = pick(r, [1000, 2000, 3000, 4000]);
        const cpi = pick(r, [2, 2.5, 4]);
        const mips = fMHz / cpi;
        return {
          question: `Prosesor berfrekuensi ${fmtInt(fMHz)} MHz dengan CPI rata-rata ${fmt(cpi, 2)} memiliki kinerja sekitar ...`,
          correct: `${fmt(mips, 1)} MIPS`,
          distractors: [`${fmt(fMHz * cpi, 1)} MIPS`, `${fmt(mips / 1000, 1)} MIPS`, `${fmt(mips / 2, 1)} MIPS`, `${fmt(fMHz, 1)} MIPS`],
          explanation: `MIPS = frekuensi / (CPI x 10^6) = ${fmtInt(fMHz)} x 10^6 / (${fmt(cpi, 2)} x 10^6) = ${fmt(mips, 1)}.`,
        };
      },
      (r) => {
        const icM = pick(r, [2, 5, 8, 12]);
        const cpi = pick(r, [1.5, 2, 3]);
        const cycles = icM * 1e6 * cpi;
        return {
          question: `Eksekusi ${icM} juta instruksi dengan CPI ${fmt(cpi, 2)} membutuhkan berapa siklus clock?`,
          correct: `${fmtInt(cycles)} siklus`,
          distractors: [`${fmtInt(icM * 1e6)} siklus`, `${fmtInt((icM * 1e6) / cpi)} siklus`, `${fmtInt(cycles * 2)} siklus`, `${fmtInt(icM * cpi)} siklus`],
          explanation: `Jumlah siklus = jumlah instruksi x CPI = ${fmtInt(icM * 1e6)} x ${fmt(cpi, 2)} = ${fmtInt(cycles)} siklus.`,
        };
      },
      (r) => {
        const cpiOld = pick(r, [3, 4, 5, 6]);
        const cpiNew = pick(r, [1.5, 2, 2.5]);
        const sp = cpiOld / cpiNew;
        return {
          question: `Sebuah optimasi menurunkan CPI dari ${fmt(cpiOld, 2)} menjadi ${fmt(cpiNew, 2)} tanpa mengubah jumlah instruksi. Speedup yang diperoleh adalah ...`,
          correct: `${fmt(sp, 2)}x`,
          distractors: [`${fmt(cpiOld - cpiNew, 2)}x`, `${fmt(cpiNew / cpiOld, 2)}x`, `${fmt(sp * 2, 2)}x`, `${fmt(cpiOld, 2)}x`],
          explanation: `Waktu berbanding lurus dengan CPI, sehingga speedup = CPI lama / CPI baru = ${fmt(cpiOld, 2)} / ${fmt(cpiNew, 2)} = ${fmt(sp, 2)}.`,
        };
      },
      (r) => {
        const f = pick(r, [0.1, 0.2, 0.25, 0.4]);
        const maxSp = 1 / f;
        return {
          question: `Jika ${fmt((1 - f) * 100, 0)}% waktu program dapat dipercepat tanpa batas dan ${fmt(f * 100, 0)}% sisanya tidak dapat dipercepat, berapa speedup maksimum teoretis?`,
          correct: `${fmt(maxSp, 2)}x`,
          distractors: [`${fmt(1 / (1 - f), 2)}x`, `${fmt(f * 100, 2)}x`, `${fmt(maxSp * 2, 2)}x`, `${fmt(maxSp / 2, 2)}x`],
          explanation: `Saat bagian yang dipercepat menjadi sangat cepat, speedup dibatasi 1 / fraksi yang tidak dapat dipercepat = 1 / ${fmt(f, 2)} = ${fmt(maxSp, 2)}.`,
        };
      },
      (r) => {
        const fGHz = pick(r, [1, 2, 2.5, 3.2, 4]);
        const ns = 1 / fGHz;
        return {
          question: `CPU berjalan pada frekuensi ${fmt(fGHz, 2)} GHz. Panjang satu periode clock-nya adalah ...`,
          correct: `${fmt(ns, 3)} ns`,
          distractors: [`${fmt(fGHz, 3)} ns`, `${fmt(ns * 1000, 3)} ns`, `${fmt(ns / 2, 3)} ns`, `${fmt(ns * 2, 3)} ns`],
          explanation: `Periode = 1 / frekuensi = 1 / (${fmt(fGHz, 2)} x 10^9) detik = ${fmt(ns, 4)} x 10^-9 detik atau ${fmt(ns, 3)} ns.`,
        };
      },
      (r) => {
        const k = pick(r, [4, 5, 6, 8]);
        const n = pick(r, [100, 200, 500]);
        const nonPipe = k * n;
        const pipe = k + n - 1;
        const sp = nonPipe / pipe;
        return {
          question: `Pipeline ${k} tahap mengeksekusi ${n} instruksi. Dibanding eksekusi non-pipeline yang memakai ${k} siklus per instruksi, speedup idealnya adalah ...`,
          correct: `${fmt(sp, 2)}x`,
          distractors: [`${fmt(k, 2)}x`, `${fmt(n, 2)}x`, `${fmt(sp * 2, 2)}x`, `${fmt(k / 2, 2)}x`],
          explanation: `Non-pipeline: ${k} x ${n} = ${nonPipe} siklus. Pipeline: ${k} + (${n} - 1) = ${pipe} siklus. Speedup = ${nonPipe} / ${pipe} = ${fmt(sp, 2)}.`,
        };
      },
      (r) => {
        const timeMs = pick(r, [2, 4, 5, 10]);
        const fGHz = pick(r, [1, 2, 3]);
        const cpi = pick(r, [1, 2, 4]);
        const icM = (timeMs * fGHz) / cpi;
        return {
          question: `Sebuah program selesai dalam ${timeMs} ms pada CPU ${fGHz} GHz dengan CPI ${cpi}. Jumlah instruksi yang dieksekusi sekitar ...`,
          correct: `${fmt(icM, 2)} juta instruksi`,
          distractors: [`${fmt(icM * 2, 2)} juta instruksi`, `${fmt(timeMs * fGHz, 2)} juta instruksi`, `${fmt(icM / cpi, 2)} juta instruksi`, `${fmt(icM * cpi, 2)} juta instruksi`],
          explanation: `Jumlah instruksi = waktu x frekuensi / CPI = ${timeMs} x 10^-3 x ${fGHz} x 10^9 / ${cpi} = ${fmt(icM * 1e6, 0)} instruksi atau ${fmt(icM, 2)} juta instruksi.`,
        };
      },
    ],
  },
  {
    topic: "penjadwalan-proses",
    titleTopic: "Penjadwalan proses sistem operasi",
    prefix: "soal-komputer-penjadwalan-proses",
    tags: ["fcfs", "sjf", "round-robin"],
    variants: [
      (r) => {
        const b1 = randInt(r, 4, 12);
        const b2 = randInt(r, 4, 12);
        const b3 = randInt(r, 4, 12);
        const avg = (2 * b1 + b2) / 3;
        return {
          question: `Tiga proses datang bersamaan pada waktu 0 dengan burst time P1 = ${b1} ms, P2 = ${b2} ms, dan P3 = ${b3} ms. Dengan penjadwalan FCFS, rata-rata waiting time adalah ...`,
          correct: `${fmt(avg, 2)} ms`,
          distractors: [`${fmt((3 * b1 + 2 * b2 + b3) / 3, 2)} ms`, `${fmt(avg * 2, 2)} ms`, `${fmt((b1 + b2 + b3) / 3, 2)} ms`, `${fmt(avg + 1, 2)} ms`],
          explanation: `FCFS: P1 menunggu 0 ms, P2 menunggu ${b1} ms, P3 menunggu ${b1 + b2} ms. Rata-rata = (0 + ${b1} + ${b1 + b2}) / 3 = ${fmt(avg, 2)} ms. Nilai ${fmt((3 * b1 + 2 * b2 + b3) / 3, 2)} ms adalah rata-rata turnaround, bukan waiting time.`,
        };
      },
      (r) => {
        const b1 = randInt(r, 4, 12);
        const b2 = randInt(r, 4, 12);
        const b3 = randInt(r, 4, 12);
        const avg = (3 * b1 + 2 * b2 + b3) / 3;
        return {
          question: `Tiga proses tiba pada waktu 0 dengan burst time P1 = ${b1} ms, P2 = ${b2} ms, dan P3 = ${b3} ms dijadwalkan FCFS. Rata-rata turnaround time adalah ...`,
          correct: `${fmt(avg, 2)} ms`,
          distractors: [`${fmt((2 * b1 + b2) / 3, 2)} ms`, `${fmt(avg * 2, 2)} ms`, `${fmt((b1 + b2 + b3) / 3, 2)} ms`, `${fmt(avg - 1, 2)} ms`],
          explanation: `Turnaround = waktu selesai - waktu datang. P1 = ${b1}, P2 = ${b1 + b2}, P3 = ${b1 + b2 + b3}. Rata-rata = (${b1} + ${b1 + b2} + ${b1 + b2 + b3}) / 3 = ${fmt(avg, 2)} ms.`,
        };
      },
      (r) => {
        const bursts = [randInt(r, 4, 12), randInt(r, 4, 12), randInt(r, 4, 12)];
        const s = [...bursts].sort((a, b) => a - b);
        const avg = (2 * s[0] + s[1]) / 3;
        const fcfsAvg = (2 * bursts[0] + bursts[1]) / 3;
        return {
          question: `Tiga proses tiba bersamaan dengan burst time ${bursts[0]} ms, ${bursts[1]} ms, dan ${bursts[2]} ms. Dengan SJF non-preemptive, rata-rata waiting time adalah ...`,
          correct: `${fmt(avg, 2)} ms`,
          distractors: [`${fmt(fcfsAvg, 2)} ms`, `${fmt(avg * 2, 2)} ms`, `${fmt((s[0] + s[1] + s[2]) / 3, 2)} ms`, `${fmt(avg + 1, 2)} ms`],
          explanation: `SJF mengurutkan burst terpendek lebih dulu: ${s[0]}, ${s[1]}, ${s[2]}. Waiting time = 0, ${s[0]}, ${s[0] + s[1]}. Rata-rata = ${fmt(avg, 2)} ms.`,
        };
      },
      (r) => {
        const bursts = [randInt(r, 4, 12), randInt(r, 4, 12), randInt(r, 4, 12)];
        const s = [...bursts].sort((a, b) => a - b);
        const avg = (3 * s[0] + 2 * s[1] + s[2]) / 3;
        const fcfsAvg = (3 * bursts[0] + 2 * bursts[1] + bursts[2]) / 3;
        return {
          question: `Tiga proses datang pada waktu 0 dengan burst time ${bursts[0]} ms, ${bursts[1]} ms, dan ${bursts[2]} ms dijadwalkan SJF. Rata-rata turnaround time adalah ...`,
          correct: `${fmt(avg, 2)} ms`,
          distractors: [`${fmt(fcfsAvg, 2)} ms`, `${fmt(avg * 2, 2)} ms`, `${fmt((s[0] + s[1] + s[2]) / 3, 2)} ms`, `${fmt(avg - 1, 2)} ms`],
          explanation: `Urutan SJF: ${s[0]}, ${s[1]}, ${s[2]}. Turnaround = ${s[0]}, ${s[0] + s[1]}, ${s[0] + s[1] + s[2]}. Rata-rata = ${fmt(avg, 2)} ms.`,
        };
      },
      (r) => {
        const b1 = randInt(r, 5, 12);
        const b2 = randInt(r, 5, 12);
        const b3 = randInt(r, 5, 12);
        const wait = b1 - 1 + (b1 + b2 - 2);
        const avg = wait / 3;
        const noArrival = (2 * b1 + b2) / 3;
        return {
          question: `Proses P1, P2, P3 tiba pada waktu 0, 1, dan 2 ms dengan burst time ${b1}, ${b2}, dan ${b3} ms. Dengan FCFS, rata-rata waiting time adalah ...`,
          correct: `${fmt(avg, 2)} ms`,
          distractors: [`${fmt(noArrival, 2)} ms`, `${fmt(avg * 2, 2)} ms`, `${fmt((b1 + b2 + b3) / 3, 2)} ms`, `${fmt(avg + 0.5, 2)} ms`],
          explanation: `FCFS: P1 mulai 0, P2 mulai ${b1}, P3 mulai ${b1 + b2}. Waiting = start - arrival, yaitu 0, ${b1 - 1}, dan ${b1 + b2 - 2}. Rata-rata = ${fmt(wait, 0)} / 3 = ${fmt(avg, 2)} ms.`,
        };
      },
      (r) => {
        let bursts = [randInt(r, 3, 10), randInt(r, 3, 10), randInt(r, 3, 10), randInt(r, 3, 10)];
        if (new Set(bursts).size < 4) bursts = [3, 5, 7, 9];
        let last = 0;
        for (let i = 1; i < bursts.length; i++) if (bursts[i] > bursts[last]) last = i;
        const names = ["P1", "P2", "P3", "P4"];
        return {
          question: `Empat proses tiba bersamaan dengan burst time P1 = ${bursts[0]} ms, P2 = ${bursts[1]} ms, P3 = ${bursts[2]} ms, dan P4 = ${bursts[3]} ms. Pada SJF non-preemptive, proses yang dieksekusi paling akhir adalah ...`,
          correct: names[last],
          distractors: names.filter((_, i) => i !== last),
          explanation: `SJF mengeksekusi burst terpendek lebih dulu. Burst terbesar adalah ${bursts[last]} ms milik ${names[last]}, sehingga proses itu dieksekusi paling akhir.`,
        };
      },
      (r) => {
        const q = pick(r, [2, 3, 4]);
        const b1 = randInt(r, 3, 12);
        const b2 = randInt(r, 3, 12);
        const b3 = randInt(r, 3, 12);
        const total = b1 + b2 + b3;
        const slices = Math.ceil(b1 / q) + Math.ceil(b2 / q) + Math.ceil(b3 / q);
        return {
          question: `Tiga proses dengan burst time ${b1}, ${b2}, dan ${b3} ms dijadwalkan round robin dengan quantum ${q} ms. Berapa banyak potongan waktu (time slice) yang dijalankan sampai semua selesai?`,
          correct: `${slices} potongan`,
          distractors: [`${total} potongan`, `${3 * q} potongan`, `${Math.ceil(total / q)} potongan`, `${slices + 1} potongan`],
          explanation: `Tiap proses membutuhkan ceil(burst / quantum) potongan: ceil(${b1}/${q}) = ${Math.ceil(b1 / q)}, ceil(${b2}/${q}) = ${Math.ceil(b2 / q)}, ceil(${b3}/${q}) = ${Math.ceil(b3 / q)}. Totalnya ${slices} potongan.`,
        };
      },
      (r) => {
        const n = randInt(r, 8, 20);
        const sec = randInt(r, 2, 10);
        const tp = n / sec;
        return {
          question: `Sebuah sistem menyelesaikan ${n} proses dalam ${sec} detik. Throughput sistem tersebut adalah ...`,
          correct: `${fmt(tp, 2)} proses/detik`,
          distractors: [`${fmt(sec / n, 2)} proses/detik`, `${fmt(n * sec, 2)} proses/detik`, `${fmt(tp * 2, 2)} proses/detik`, `${fmt(n, 2)} proses/detik`],
          explanation: `Throughput = jumlah proses / waktu = ${n} / ${sec} = ${fmt(tp, 2)} proses per detik.`,
        };
      },
      (r) => {
        const total = randInt(r, 100, 500);
        const busy = randInt(r, 60, total - 20);
        const util = (busy / total) * 100;
        return {
          question: `Dalam interval ${total} ms, CPU sibuk mengeksekusi proses selama ${busy} ms dan sisanya idle. Utilisasi CPU adalah ...`,
          correct: pct(util, 1),
          distractors: [pct(100 - util, 1), fmt(busy / total, 3), pct(util / 2, 1), pct(util + 5, 1)],
          explanation: `Utilisasi = waktu sibuk / total waktu x 100% = ${busy} / ${total} x 100% = ${pct(util, 1)}.`,
        };
      },
      (r) => {
        const bursts = [randInt(r, 3, 12), randInt(r, 3, 12), randInt(r, 3, 12)];
        const total = bursts[0] + bursts[1] + bursts[2];
        const largest = Math.max(...bursts);
        const waiting = total - largest;
        return {
          question: `Tiga proses tiba bersamaan dengan burst time ${bursts[0]}, ${bursts[1]}, dan ${bursts[2]} ms dijadwalkan SJF. Berapa waiting time proses dengan burst terbesar?`,
          correct: `${waiting} ms`,
          distractors: [`${total} ms`, `${largest} ms`, `${waiting + 2} ms`, `${waiting - 1} ms`],
          explanation: `Pada SJF, proses terbesar dieksekusi terakhir sehingga menunggu total burst dua proses lainnya: ${total} - ${largest} = ${waiting} ms.`,
        };
      },
    ],
  },
  {
    topic: "manajemen-memori",
    titleTopic: "Manajemen memori dan paging",
    prefix: "soal-komputer-manajemen-memori",
    tags: ["paging", "page-fault", "tlb"],
    variants: [
      (r) => {
        const procKB = pick(r, [16, 32, 64, 128, 256]);
        const pageKB = pick(r, [4, 8, 16]);
        const pages = procKB / pageKB;
        return {
          question: `Sebuah proses berukuran ${procKB} KB dijalankan pada sistem dengan ukuran halaman ${pageKB} KB. Berapa halaman yang dialokasikan?`,
          correct: `${fmtInt(pages)} halaman`,
          distractors: [`${fmtInt(pages / 2)} halaman`, `${fmtInt(pages * 2)} halaman`, `${fmtInt(procKB)} halaman`, `${fmtInt(pages + 1)} halaman`],
          explanation: `Jumlah halaman = ukuran proses / ukuran halaman = ${procKB} KB / ${pageKB} KB = ${fmtInt(pages)} halaman.`,
        };
      },
      (r) => {
        const entries = pick(r, [256, 512, 1024, 2048]);
        const entryB = pick(r, [4, 8]);
        const size = entries * entryB;
        return {
          question: `Tabel halaman memiliki ${fmtInt(entries)} entri dan setiap entri berukuran ${entryB} byte. Ukuran tabel halaman tersebut adalah ...`,
          correct: `${fmtInt(size)} byte`,
          distractors: [`${fmtInt(entries)} byte`, `${fmtInt(size / 8)} byte`, `${fmtInt(size * 2)} byte`, `${fmtInt(size / 1024)} byte`],
          explanation: `Ukuran tabel = jumlah entri x ukuran entri = ${fmtInt(entries)} x ${entryB} = ${fmtInt(size)} byte.`,
        };
      },
      (r) => {
        const accesses = pick(r, [1000, 2000, 4000, 8000]);
        const faults = randInt(r, 20, Math.floor(accesses / 10));
        const rate = (faults / accesses) * 100;
        return {
          question: `Dari ${fmtInt(accesses)} akses memori, terjadi ${faults} page fault. Berapa page fault rate-nya?`,
          correct: pct(rate, 2),
          distractors: [fmt(faults / accesses, 3), pct(100 - rate, 2), pct(rate * 2, 2), pct(rate / 2, 2)],
          explanation: `Page fault rate = ${faults} / ${fmtInt(accesses)} = ${fmt(faults / accesses, 4)} atau ${pct(rate, 2)}.`,
        };
      },
      (r) => {
        const hit = pick(r, [0.8, 0.9, 0.95]);
        const tlb = pick(r, [10, 20]);
        const mem = pick(r, [100, 200]);
        const emat = hit * (tlb + mem) + (1 - hit) * (tlb + 2 * mem);
        return {
          question: `Sistem memakai TLB dengan hit ratio ${fmt(hit * 100, 0)}%, waktu akses TLB ${tlb} ns, dan waktu akses memori ${mem} ns. Effective memory access time-nya adalah ...`,
          correct: `${fmt(emat, 1)} ns`,
          distractors: [`${fmt(mem, 1)} ns`, `${fmt(tlb + mem, 1)} ns`, `${fmt(tlb + 2 * mem, 1)} ns`, `${fmt(emat * 2, 1)} ns`],
          explanation: `EMAT = h(t + m) + (1 - h)(t + 2m) = ${fmt(hit, 2)}(${tlb} + ${mem}) + ${fmt(1 - hit, 2)}(${tlb} + ${2 * mem}) = ${fmt(emat, 1)} ns.`,
        };
      },
      (r) => {
        const physMB = pick(r, [64, 128, 256]);
        const frameKB = pick(r, [4, 8]);
        const frames = (physMB * 1024) / frameKB;
        return {
          question: `Memori fisik ${physMB} MB dibagi menjadi frame berukuran ${frameKB} KB. Berapa jumlah frame yang tersedia?`,
          correct: `${fmtInt(frames)} frame`,
          distractors: [`${fmtInt(frames / 2)} frame`, `${fmtInt(frames * 2)} frame`, `${fmtInt(physMB * 1024)} frame`, `${fmtInt(frames + 1)} frame`],
          explanation: `${physMB} MB = ${fmtInt(physMB * 1024)} KB. Jumlah frame = ${fmtInt(physMB * 1024)} / ${frameKB} = ${fmtInt(frames)} frame.`,
        };
      },
      (r) => {
        const pageKB = pick(r, [1, 2, 4, 8, 16]);
        const bits = Math.log2(pageKB * 1024);
        return {
          question: `Ukuran halaman pada sistem paging adalah ${pageKB} KB. Berapa bit yang dibutuhkan untuk field offset?`,
          correct: `${bits} bit`,
          distractors: [`${bits + 1} bit`, `${bits - 1} bit`, `${bits * 2} bit`, `${bits + 10} bit`],
          explanation: `${pageKB} KB = ${fmtInt(pageKB * 1024)} byte = 2^${bits}. Karena ada 2^${bits} posisi byte dalam satu halaman, offset membutuhkan ${bits} bit.`,
        };
      },
      (r) => {
        const vaMB = pick(r, [4, 16, 64, 256]);
        const bits = Math.log2(vaMB * 2 ** 20);
        return {
          question: `Ruang alamat virtual sebuah proses berukuran ${vaMB} MB. Berapa bit yang dibutuhkan untuk mengalamati seluruh ruang tersebut?`,
          correct: `${bits} bit`,
          distractors: [`${bits + 1} bit`, `${bits - 1} bit`, `${bits + 4} bit`, `${bits + 2} bit`],
          explanation: `${vaMB} MB = ${vaMB} x 2^20 byte = 2^${bits} byte. Jumlah bit alamat = log2(2^${bits}) = ${bits} bit.`,
        };
      },
      (r) => {
        let procKB = randInt(r, 20, 200);
        const pageKB = pick(r, [4, 8, 16]);
        if (procKB % pageKB === 0) procKB += 1;
        const waste = pageKB - (procKB % pageKB);
        return {
          question: `Proses berukuran ${procKB} KB ditempatkan pada halaman berukuran ${pageKB} KB. Berapa fragmentasi internal pada halaman terakhir?`,
          correct: `${waste} KB`,
          distractors: [`${procKB % pageKB} KB`, `${pageKB} KB`, `${waste + pageKB} KB`, `${procKB} KB`],
          explanation: `Halaman terakhir terpakai ${procKB % pageKB} KB dari ${pageKB} KB, sehingga sisa yang terbuang = ${pageKB} - ${procKB % pageKB} = ${waste} KB.`,
        };
      },
      (r) => {
        const vaGB = pick(r, [1, 2, 4]);
        const pageKB = pick(r, [4, 8]);
        const entries = (vaGB * 2 ** 30) / (pageKB * 1024);
        return {
          question: `Ruang alamat virtual ${vaGB} GB dipetakan dengan halaman berukuran ${pageKB} KB dalam satu tabel halaman satu tingkat. Berapa entri yang dibutuhkan?`,
          correct: fmtInt(entries),
          distractors: [fmtInt(entries / 2), fmtInt(entries * 2), fmtInt(vaGB * 1024), fmtInt(entries + 1024)],
          explanation: `Jumlah halaman virtual = ${vaGB} GB / ${pageKB} KB = ${vaGB} x 2^30 / (${pageKB} x 1024) = ${fmtInt(entries)} entri.`,
        };
      },
      (r) => {
        const memNs = pick(r, [100, 200]);
        const f = pick(r, [0.001, 0.002, 0.01]);
        const faultMs = pick(r, [10, 20]);
        const emat = (1 - f) * memNs + f * faultMs * 1e6;
        return {
          question: `Waktu akses memori ${memNs} ns, page fault rate ${fmt(f * 100, 1)}%, dan waktu penanganan page fault ${faultMs} ms. Effective access time-nya adalah ...`,
          correct: `${fmt(emat, 0)} ns`,
          distractors: [`${fmt(faultMs * 1e6, 0)} ns`, `${fmt(memNs, 0)} ns`, `${fmt(emat * 2, 0)} ns`, `${fmt(emat / 2, 0)} ns`],
          explanation: `EAT = (1 - p) x mem + p x fault = ${fmt(1 - f, 3)} x ${memNs} + ${fmt(f, 3)} x ${fmtInt(faultMs * 1e6)} = ${fmt(emat, 0)} ns.`,
        };
      },
    ],
  },
  {
    topic: "struktur-data",
    titleTopic: "Operasi struktur data",
    prefix: "soal-komputer-struktur-data",
    tags: ["stack", "queue", "pohon-biner"],
    variants: [
      (r) => {
        const vals = [randInt(r, 10, 40), randInt(r, 41, 70), randInt(r, 71, 99), randInt(r, 100, 140)];
        return {
          question: `Stack kosong dikenai operasi push(${vals[0]}), push(${vals[1]}), push(${vals[2]}), pop(), push(${vals[3]}), pop(). Nilai yang dikeluarkan pada operasi pop terakhir adalah ...`,
          correct: String(vals[3]),
          distractors: [String(vals[0]), String(vals[1]), String(vals[2]), String(vals[0] + vals[1])],
          explanation: `Setelah tiga push, isi stack dari bawah ke atas ${vals[0]}, ${vals[1]}, ${vals[2]}. Pop pertama mengeluarkan ${vals[2]}, lalu push(${vals[3]}) menaruhnya di puncak sehingga pop terakhir mengeluarkan ${vals[3]}.`,
        };
      },
      (r) => {
        const vals = [randInt(r, 10, 40), randInt(r, 41, 70), randInt(r, 71, 99), randInt(r, 100, 140)];
        return {
          question: `Queue kosong dikenai enqueue(${vals[0]}), enqueue(${vals[1]}), enqueue(${vals[2]}), dequeue(), enqueue(${vals[3]}), dequeue(). Nilai yang keluar pada dequeue kedua adalah ...`,
          correct: String(vals[1]),
          distractors: [String(vals[0]), String(vals[2]), String(vals[3]), String(vals[1] + vals[2])],
          explanation: `Queue bersifat FIFO. Dequeue pertama mengeluarkan ${vals[0]}, sehingga urutan depan menjadi ${vals[1]}, ${vals[2]}, ${vals[3]}. Dequeue kedua mengeluarkan ${vals[1]}.`,
        };
      },
      (r) => {
        const base = pick(r, [1000, 2000, 4000, 8000]);
        const size = pick(r, [2, 4, 8]);
        const idx = randInt(r, 1, 30);
        const addr = base + idx * size;
        return {
          question: `Array dimulai pada alamat ${fmtInt(base)} dan setiap elemen berukuran ${size} byte. Alamat elemen indeks ${idx} (0-based) adalah ...`,
          correct: String(addr),
          distractors: [String(base + idx), String(base + (idx + 1) * size), String(base + idx * size * 2), String(base + (idx - 1) * size)],
          explanation: `Alamat elemen = alamat basis + indeks x ukuran elemen = ${fmtInt(base)} + ${idx} x ${size} = ${fmtInt(addr)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 10, 100);
        return {
          question: `Singly linked list berisi ${n} node. Berapa pointer next yang harus diikuti untuk mencapai node terakhir mulai dari head?`,
          correct: String(n - 1),
          distractors: [String(n), String(n + 1), String(Math.floor(n / 2)), String(n - 2)],
          explanation: `Dari node pertama ke node ke-${n} dibutuhkan ${n} - 1 = ${n - 1} perpindahan pointer, karena node pertama sudah merupakan posisi awal.`,
        };
      },
      (r) => {
        let n = randInt(r, 15, 1000);
        if ((n & (n - 1)) === 0) n += 1;
        const h = Math.floor(Math.log2(n));
        return {
          question: `Pohon biner seimbang (setiap level terisi penuh kecuali mungkin level terakhir) memiliki ${n} node. Tinggi minimum pohon tersebut dalam satuan sisi adalah ...`,
          correct: String(h),
          distractors: [String(h + 1), String(Math.ceil(Math.log2(n))), String(h + 2), String(h - 1)],
          explanation: `Pohon biner dengan tinggi h maksimal memuat 2^(h+1) - 1 node. Untuk ${n} node, tinggi minimum = floor(log2 ${n}) = ${h}.`,
        };
      },
      (r) => {
        const h = randInt(r, 2, 10);
        const maxNodes = 2 ** (h + 1) - 1;
        return {
          question: `Berapa jumlah node maksimum pada pohon biner dengan tinggi ${h} (tinggi dihitung dalam satuan sisi dari akar ke daun)?`,
          correct: fmtInt(maxNodes),
          distractors: [fmtInt(2 ** h - 1), fmtInt(2 ** h), fmtInt(2 ** (h + 1)), fmtInt(2 ** h + 1)],
          explanation: `Pohon biner penuh dengan tinggi ${h} sisi memiliki ${h + 1} level yang memuat 1 + 2 + 4 + ... + 2^${h} = 2^(${h} + 1) - 1 = ${fmtInt(maxNodes)} node.`,
        };
      },
      (r) => {
        const h = randInt(r, 2, 10);
        const leaves = 2 ** (h - 1);
        return {
          question: `Pohon biner penuh (full binary tree) memiliki ${h} level. Berapa jumlah node daunnya?`,
          correct: fmtInt(leaves),
          distractors: [fmtInt(leaves - 1), fmtInt(leaves * 2), fmtInt(leaves + 1), fmtInt(h * 2)],
          explanation: `Pada pohon biner penuh setiap node internal punya dua anak, sehingga jumlah daun berlipat dua tiap level. Level terakhir (level ke-${h}) memuat 2^(${h} - 1) = ${fmtInt(leaves)} daun.`,
        };
      },
      (r) => {
        const cap = pick(r, [8, 16, 32, 64]);
        const k = randInt(r, 1, cap - 2);
        const avail = cap - k;
        return {
          question: `Circular queue berkapasitas ${cap} elemen saat ini berisi ${k} elemen. Berapa elemen lagi yang masih dapat ditambahkan?`,
          correct: String(avail),
          distractors: [String(cap), String(k), String(avail + 1), String(cap + k)],
          explanation: `Sisa ruang = kapasitas - isi = ${cap} - ${k} = ${avail} elemen.`,
        };
      },
      (r) => {
        const p1 = randInt(r, 5, 20);
        const d1 = randInt(r, 1, p1);
        const p2 = randInt(r, 1, 10);
        const d2 = randInt(r, 1, p2);
        const final = p1 - d1 + p2 - d2;
        return {
          question: `Stack kosong menerima ${p1} operasi push, lalu ${d1} operasi pop, kemudian ${p2} push dan ${d2} pop. Berapa elemen yang tersisa di stack?`,
          correct: String(final),
          distractors: [String(p1 - d1), String(p1 + p2), String(final + 1), String(p1 - d1 - p2 + d2)],
          explanation: `Hitung selisih bersih: ${p1} - ${d1} + ${p2} - ${d2} = ${final} elemen tersisa.`,
        };
      },
      (r) => {
        const a = randInt(r, 2, 9);
        const b = randInt(r, 2, 9);
        const c = randInt(r, 2, 9);
        const res = (a + b) * c;
        return {
          question: `Ekspresi postfix ${a} ${b} + ${c} * dievaluasi menggunakan stack. Hasil akhirnya adalah ...`,
          correct: String(res),
          distractors: [String(a + b + c), String(a + b * c), String(a * b + c), String((a + b) * (c + 1))],
          explanation: `Baca postfix dari kiri: push ${a} dan ${b}, lalu operator + mengambil keduanya sehingga menghasilkan ${a + b}. Push ${c}, lalu operator * mengalikan ${a + b} dengan ${c} sehingga hasilnya ${res}.`,
        };
      },
    ],
  },
  {
    topic: "sorting",
    titleTopic: "Algoritma pengurutan",
    prefix: "soal-komputer-sorting",
    tags: ["bubble-sort", "selection-sort", "insertion-sort"],
    variants: [
      (r) => {
        const n = randInt(r, 6, 30);
        const comps = (n * (n - 1)) / 2;
        return {
          question: `Bubble sort dijalankan pada array berisi ${n} elemen. Berapa jumlah perbandingan yang dilakukan?`,
          correct: `${fmtInt(comps)} perbandingan`,
          distractors: [`${fmtInt(n * (n - 1))} perbandingan`, `${fmtInt(n * n)} perbandingan`, `${fmtInt(comps - 1)} perbandingan`, `${fmtInt(n)} perbandingan`],
          explanation: `Bubble sort membandingkan pasangan bersebelahan: pass pertama ${n - 1} perbandingan, pass kedua ${n - 2}, dan seterusnya. Totalnya 1 + 2 + ... + ${n - 1} = ${n} x ${n - 1} / 2 = ${fmtInt(comps)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 6, 25);
        return {
          question: `Selection sort mengurutkan array ${n} elemen. Berapa jumlah pertukaran (swap) maksimum yang mungkin terjadi?`,
          correct: `${n - 1} swap`,
          distractors: [`${n} swap`, `${n - 2} swap`, `${fmtInt((n * (n - 1)) / 2)} swap`, `${n + 1} swap`],
          explanation: `Selection sort memilih minimum pada setiap pass lalu menukarnya ke posisi yang benar. Ada ${n} posisi, tetapi posisi terakhir otomatis benar, sehingga maksimum ${n - 1} swap.`,
        };
      },
      (r) => {
        const n = randInt(r, 6, 25);
        return {
          question: `Insertion sort menerima array ${n} elemen yang sudah terurut menaik. Berapa perbandingan yang dilakukan pada kasus terbaik ini?`,
          correct: `${n - 1} perbandingan`,
          distractors: [`${n} perbandingan`, `${fmtInt((n * (n - 1)) / 2)} perbandingan`, `${n - 2} perbandingan`, `${n + 1} perbandingan`],
          explanation: `Setiap elemen baru dibandingkan satu kali dengan elemen sebelumnya dan langsung berada di posisi benar, sehingga perbandingan hanya ${n - 1}.`,
        };
      },
      (r) => {
        let arr = [randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99)];
        if (new Set(arr).size < 6) arr = [42, 17, 93, 8, 61, 30];
        const original = [...arr];
        const sortedAsc = [...arr].sort((a, b) => a - b);
        if (original.every((v, i) => v === sortedAsc[i])) arr = [original[1], original[0], ...original.slice(2)];
        const onePass = [...arr];
        for (let i = 0; i < onePass.length - 1; i++) {
          if (onePass[i] > onePass[i + 1]) [onePass[i], onePass[i + 1]] = [onePass[i + 1], onePass[i]];
        }
        const firstOnly = [...arr];
        if (firstOnly[0] > firstOnly[1]) [firstOnly[0], firstOnly[1]] = [firstOnly[1], firstOnly[0]];
        const lastTwo = [...arr];
        const L = lastTwo.length;
        [lastTwo[L - 1], lastTwo[L - 2]] = [lastTwo[L - 2], lastTwo[L - 1]];
        return {
          question: `Array [${arr.join(", ")}] diproses satu pass bubble sort menaik. Hasil setelah satu pass adalah ...`,
          correct: onePass.join(", "),
          distractors: [arr.join(", "), sortedAsc.join(", "), firstOnly.join(", "), lastTwo.join(", ")],
          explanation: `Satu pass bubble sort membandingkan setiap pasangan bersebelahan dari kiri dan menukarnya bila urutannya salah. Hasil pass pertama: ${onePass.join(", ")}.`,
        };
      },
      (r) => {
        let arr = [randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99)];
        if (new Set(arr).size < 6) arr = [55, 12, 87, 23, 66, 41];
        const minIdx = arr.indexOf(Math.min(...arr));
        if (minIdx === 0) {
          const maxIdx = arr.indexOf(Math.max(...arr));
          [arr[0], arr[maxIdx]] = [arr[maxIdx], arr[0]];
        }
        const original = [...arr];
        const result = [...arr];
        let idx = 0;
        for (let i = 1; i < result.length; i++) if (result[i] < result[idx]) idx = i;
        [result[0], result[idx]] = [result[idx], result[0]];
        const sortedAsc = [...arr].sort((a, b) => a - b);
        const maxFirst = [...arr];
        const mi = maxFirst.indexOf(Math.max(...maxFirst));
        [maxFirst[0], maxFirst[mi]] = [maxFirst[mi], maxFirst[0]];
        return {
          question: `Array [${arr.join(", ")}] diproses satu pass selection sort menaik. Hasil setelah pass pertama adalah ...`,
          correct: result.join(", "),
          distractors: [original.join(", "), sortedAsc.join(", "), maxFirst.join(", "), [...arr].reverse().join(", ")],
          explanation: `Selection sort mencari elemen minimum (${arr[idx]}) lalu menukarnya dengan elemen pertama. Hasilnya ${result.join(", ")}.`,
        };
      },
      (r) => {
        const n = pick(r, [8, 16, 32, 64, 100]);
        const levels = Math.ceil(Math.log2(n));
        return {
          question: `Merge sort membagi array ${n} elemen menjadi dua bagian sama besar secara rekursif. Berapa kedalaman (jumlah level) pembagiannya?`,
          correct: `${levels} level`,
          distractors: [`${levels + 1} level`, `${levels - 1} level`, `${Math.floor(n / 2)} level`, `${levels + 2} level`, `${Math.floor(Math.log2(n))} level`],
          explanation: `Setiap level membagi ukuran menjadi separuh, sehingga setelah k level tersisa n / 2^k elemen. Pembagian berhenti saat ukuran 1, yaitu k = ceil(log2 ${n}) = ${levels}.`,
        };
      },
      (r) => {
        const n = pick(r, [100, 1000, 10000]);
        const worst = n * n;
        return {
          question: `Quick sort dengan pivot terburuk (array sudah terurut) memproses ${fmtInt(n)} elemen. Berapa perbandingan pada kasus terburuk?`,
          correct: fmtInt(worst),
          distractors: [fmtInt(n * Math.log2(n)), fmtInt((n * (n - 1)) / 2), fmtInt(n * Math.log2(n) * 2), fmtInt(n)],
          explanation: `Pivot terburuk membagi array menjadi 1 dan n - 1 elemen, sehingga rekurensinya T(n) = T(n - 1) + O(n). Total perbandingan orde n^2 = ${fmtInt(n)} x ${fmtInt(n)} = ${fmtInt(worst)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 8, 20);
        const k = randInt(r, 1, n - 2);
        const comps = n - k;
        return {
          question: `Bubble sort mengurutkan ${n} elemen. Berapa perbandingan yang dilakukan pada pass ke-${k}?`,
          correct: `${comps} perbandingan`,
          distractors: [`${comps + 1} perbandingan`, `${n} perbandingan`, `${k} perbandingan`, `${comps - 1} perbandingan`],
          explanation: `Setiap pass mengurangi satu perbandingan karena elemen terbesar sudah berada di posisi akhir. Pass ke-${k} membandingkan ${n} - ${k} = ${comps} pasangan.`,
        };
      },
      (r) => {
        let arr = [randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99), randInt(r, 10, 99)];
        if (new Set(arr).size < 6) arr = [70, 25, 90, 15, 60, 35];
        const work = [...arr];
        let shifts = 0;
        for (let i = 1; i < work.length; i++) {
          const key = work[i];
          let j = i - 1;
          while (j >= 0 && work[j] > key) {
            work[j + 1] = work[j];
            shifts++;
            j--;
          }
          work[j + 1] = key;
        }
        if (shifts < 2) {
          arr = [90, 70, 50, 30, 20, 10];
          shifts = 15;
        }
        return {
          question: `Insertion sort mengurutkan array [${arr.join(", ")}]. Berapa total pergeseran (shift) elemen yang terjadi?`,
          correct: `${shifts} pergeseran`,
          distractors: [`${shifts + 1} pergeseran`, `${shifts - 1} pergeseran`, `${arr.length - 1} pergeseran`, `${fmtInt((arr.length * (arr.length - 1)) / 2)} pergeseran`],
          explanation: `Setiap elemen yang lebih besar dari key digeser satu posisi ke kanan. Menghitung seluruh pergeseran pada array tersebut menghasilkan ${shifts} pergeseran.`,
        };
      },
      (r) => {
        const n = randInt(r, 6, 20);
        return {
          question: `Array ${n} elemen sudah terurut menaik dan diurutkan dengan bubble sort yang memakai flag berhenti bila tidak ada pertukaran. Berapa perbandingan yang dilakukan?`,
          correct: `${n - 1} perbandingan`,
          distractors: [`${fmtInt((n * (n - 1)) / 2)} perbandingan`, `${n} perbandingan`, `${n - 2} perbandingan`, `${n + 1} perbandingan`],
          explanation: `Pass pertama membandingkan ${n - 1} pasangan tanpa satu pun pertukaran, sehingga flag langsung menghentikan algoritma. Total perbandingan ${n - 1}.`,
        };
      },
    ],
  },
  {
    topic: "searching",
    titleTopic: "Algoritma pencarian",
    prefix: "soal-komputer-searching",
    tags: ["binary-search", "linear-search", "kompleksitas"],
    variants: [
      (r) => {
        const n = pick(r, [100, 255, 500, 1000, 1023]);
        const maxComp = Math.floor(Math.log2(n)) + 1;
        return {
          question: `Binary search dijalankan pada array terurut berisi ${fmtInt(n)} elemen. Berapa perbandingan maksimum yang diperlukan?`,
          correct: `${maxComp} perbandingan`,
          distractors: [`${maxComp + 1} perbandingan`, `${maxComp - 1} perbandingan`, `${Math.floor(Math.log2(n))} perbandingan`, `${fmtInt(Math.floor(n / 2))} perbandingan`],
          explanation: `Setiap perbandingan memotong ruang pencarian menjadi separuh. Jumlah perbandingan maksimum = floor(log2 ${fmtInt(n)}) + 1 = ${maxComp}.`,
        };
      },
      (r) => {
        const n = randInt(r, 20, 200);
        const mid = Math.floor((1 + n) / 2);
        return {
          question: `Array terurut berisi nilai 1 sampai ${n}. Binary search memeriksa elemen tengah terlebih dahulu. Elemen keberapa yang diperiksa pertama kali?`,
          correct: `Elemen ke-${mid}`,
          distractors: [`Elemen ke-${mid + 1}`, `Elemen ke-${mid - 1}`, `Elemen ke-1`, `Elemen ke-${n}`],
          explanation: `Indeks tengah = floor((1 + ${n}) / 2) = ${mid}, sehingga elemen yang diperiksa pertama adalah elemen ke-${mid}.`,
        };
      },
      (r) => {
        const k = pick(r, [4, 5, 6, 7]);
        const n = 2 ** k - 1;
        const target = randInt(r, 1, n);
        let lo = 1;
        let hi = n;
        let steps = 0;
        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          steps++;
          if (mid === target) break;
          if (mid < target) lo = mid + 1;
          else hi = mid - 1;
        }
        return {
          question: `Binary search mencari nilai ${target} pada array terurut 1 sampai ${n}. Berapa perbandingan yang dilakukan sampai nilai ditemukan?`,
          correct: `${steps} perbandingan`,
          distractors: [`${steps + 1} perbandingan`, `${steps - 1} perbandingan`, `${steps + 2} perbandingan`, `${fmtInt(n)} perbandingan`, `${Math.ceil(Math.log2(n + 1))} perbandingan`],
          explanation: `Pemeriksaan bergerak dari elemen tengah ${Math.floor((1 + n) / 2)} dan mempersempit interval. Untuk target ${target} dibutuhkan ${steps} perbandingan.`,
        };
      },
      (r) => {
        const n = randInt(r, 50, 1000);
        return {
          question: `Linear search mencari elemen yang tidak ada pada array ${fmtInt(n)} elemen. Berapa perbandingan pada kasus terburuk?`,
          correct: `${fmtInt(n)} perbandingan`,
          distractors: [`${fmtInt(Math.floor(n / 2))} perbandingan`, `${Math.floor(Math.log2(n))} perbandingan`, `${fmtInt(n + 1)} perbandingan`, "1 perbandingan"],
          explanation: `Karena elemen tidak ditemukan, linear search harus memeriksa seluruh ${fmtInt(n)} elemen satu per satu, sehingga kasus terburuknya ${fmtInt(n)} perbandingan.`,
        };
      },
      (r) => {
        const n = randInt(r, 50, 1000);
        const avg = (n + 1) / 2;
        return {
          question: `Pada array ${fmtInt(n)} elemen, berapa perbandingan rata-rata linear search bila setiap posisi memiliki peluang sama untuk dicari?`,
          correct: `${fmt(avg, 1)} perbandingan`,
          distractors: [`${fmtInt(n)} perbandingan`, `${fmt(n / 2, 1)} perbandingan`, `${Math.floor(Math.log2(n))} perbandingan`, `${fmt((n - 1) / 2, 1)} perbandingan`],
          explanation: `Rata-rata perbandingan = (1 + 2 + ... + ${fmtInt(n)}) / ${fmtInt(n)} = (${fmtInt(n)} + 1) / 2 = ${fmt(avg, 1)}.`,
        };
      },
      (r) => {
        const n = pick(r, [256, 512, 1024, 2048]);
        const splits = Math.log2(n);
        return {
          question: `Binary search pada array ${fmtInt(n)} elemen (pangkat dua) memotong ruang pencarian menjadi separuh setiap langkah. Berapa kali pemotongan sampai tersisa satu kandidat?`,
          correct: `${splits} kali`,
          distractors: [`${splits + 1} kali`, `${splits - 1} kali`, `${fmtInt(n / 2)} kali`, `${splits * 2} kali`],
          explanation: `Setelah k pemotongan tersisa ${fmtInt(n)} / 2^k elemen. Tersisa satu kandidat saat 2^k = ${fmtInt(n)}, yaitu k = log2 ${fmtInt(n)} = ${splits}.`,
        };
      },
      (r) => {
        const n = pick(r, [1000, 2000, 4000, 8000]);
        const rem = Math.ceil(n / 4);
        return {
          question: `Binary search pada array ${fmtInt(n)} elemen telah melakukan dua kali pembelahan interval. Berapa kandidat elemen yang tersisa?`,
          correct: `${fmtInt(rem)} elemen`,
          distractors: [`${fmtInt(Math.ceil(n / 2))} elemen`, `${fmtInt(Math.ceil(n / 8))} elemen`, `${fmtInt(n)} elemen`, `${fmtInt(Math.ceil(n / 3))} elemen`],
          explanation: `Setiap pembelahan memotong kandidat menjadi separuh: setelah dua kali, sisa sekitar ${fmtInt(n)} / 4 = ${fmtInt(rem)} elemen.`,
        };
      },
      (r) => {
        const n = pick(r, [1024, 2048, 4096]);
        const k = randInt(r, 2, 5);
        const rem = Math.ceil(n / 2 ** k);
        return {
          question: `Binary search pada array ${fmtInt(n)} elemen sudah mempersempit interval sebanyak ${k} kali. Berapa kandidat yang masih mungkin?`,
          correct: `${fmtInt(rem)} elemen`,
          distractors: [`${fmtInt(Math.ceil(n / 2 ** (k - 1)))} elemen`, `${fmtInt(Math.ceil(n / 2 ** (k + 1)))} elemen`, `${fmtInt(n)} elemen`, `${k} elemen`],
          explanation: `Sisa kandidat = ceil(${fmtInt(n)} / 2^${k}) = ceil(${fmtInt(n)} / ${2 ** k}) = ${fmtInt(rem)} elemen.`,
        };
      },
      (r) => {
        const n = pick(r, [15, 31]);
        const target = randInt(r, 1, n);
        let lo = 1;
        let hi = n;
        let steps = 0;
        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          steps++;
          if (mid === target) break;
          if (mid < target) lo = mid + 1;
          else hi = mid - 1;
        }
        return {
          question: `Array terurut berisi bilangan 1 sampai ${n}. Binary search mencari nilai ${target}. Berapa elemen yang diperiksa hingga nilai tersebut ditemukan?`,
          correct: `${steps} elemen`,
          distractors: [`${steps + 1} elemen`, `${steps - 1} elemen`, `${steps + 2} elemen`, `${Math.ceil(Math.log2(n + 1))} elemen`, `${target} elemen`],
          explanation: `Mulai dari elemen tengah, interval dipersempit setengahnya setiap langkah. Untuk menemukan ${target} pada 1..${n} diperlukan ${steps} pemeriksaan.`,
        };
      },
      (r) => {
        const n = randInt(r, 100, 5000);
        const splits = Math.ceil(Math.log2(n));
        return {
          question: `Berapa kali pembelahan interval yang dibutuhkan binary search pada array ${fmtInt(n)} elemen agar tersisa satu kandidat?`,
          correct: `${splits} pembelahan`,
          distractors: [`${Math.floor(Math.log2(n))} pembelahan`, `${splits + 1} pembelahan`, `${splits - 1} pembelahan`, `${fmtInt(Math.floor(n / 2))} pembelahan`],
          explanation: `Jumlah pembelahan = ceil(log2 ${fmtInt(n)}) = ${splits}, karena setelah ${splits} pembelahan ukuran interval menjadi 1.`,
        };
      },
    ],
  },
  {
    topic: "kompleksitas-algoritma",
    titleTopic: "Kompleksitas algoritma",
    prefix: "soal-komputer-kompleksitas-algoritma",
    tags: ["big-o", "analisis-algoritma", "loop"],
    variants: [
      (r) => {
        const a = randInt(r, 2, 9);
        const b = randInt(r, 1, 20);
        const c = randInt(r, 1, 50);
        return {
          question: `Fungsi biaya algoritma dinyatakan sebagai f(n) = ${a}n^2 + ${b}n + ${c}. Notasi Big-O yang tepat adalah ...`,
          correct: "O(n^2)",
          distractors: ["O(n)", "O(n log n)", "O(n^3)", "O(1)"],
          explanation: `Suku dengan laju pertumbuhan terbesar mendominasi untuk n besar, yaitu ${a}n^2. Konstanta dan suku berderajat lebih rendah diabaikan sehingga f(n) = O(n^2).`,
        };
      },
      (r) => {
        const n = randInt(r, 50, 300);
        return {
          question: `Dua loop bersarang masing-masing berjalan dari 1 sampai ${n}. Berapa total iterasi badan loop terdalam?`,
          correct: fmtInt(n * n),
          distractors: [fmtInt(n), fmtInt((n * (n - 1)) / 2), fmtInt(n * Math.floor(Math.log2(n))), fmtInt(2 * n)],
          explanation: `Loop luar berjalan ${n} kali dan untuk setiap iterasinya loop dalam berjalan ${n} kali, sehingga totalnya ${n} x ${n} = ${fmtInt(n * n)} iterasi.`,
        };
      },
      (r) => {
        const n = randInt(r, 100, 1000);
        return {
          question: `Sebuah algoritma menjalankan dua loop berurutan (bukan bersarang), masing-masing dari 1 sampai ${n}. Berapa total iterasi?`,
          correct: fmtInt(2 * n),
          distractors: [fmtInt(n), fmtInt(n * n), fmtInt(n / 2), fmtInt(n + 2)],
          explanation: `Karena loop berurutan, iterasinya dijumlahkan: ${n} + ${n} = ${fmtInt(2 * n)} iterasi, bukan dikalikan.`,
        };
      },
      (r) => {
        const n = pick(r, [64, 128, 256, 512, 1024]);
        const steps = Math.log2(n);
        return {
          question: `Loop berikut dijalankan: while (n > 1) { n = n / 2; }. Jika nilai awal n = ${n}, berapa kali badan loop dieksekusi?`,
          correct: `${steps} kali`,
          distractors: [`${steps + 1} kali`, `${steps - 1} kali`, `${fmtInt(n / 2)} kali`, `${n} kali`],
          explanation: `Nilai n menjadi ${n}/2, ${n}/4, dan seterusnya hingga 1. Banyak eksekusi = log2 ${n} = ${steps}.`,
        };
      },
      (r) => {
        return {
          question: "Manakah fungsi pertumbuhan berikut yang paling cepat meningkat ketika n menjadi sangat besar?",
          correct: "2^n",
          distractors: ["n^3", "n^2", "n log n"],
          explanation: `Fungsi eksponensial 2^n melampaui semua fungsi polinomial dan n log n untuk n yang cukup besar, sehingga 2^n tumbuh paling cepat.`,
        };
      },
      (r) => {
        const a = randInt(r, 2, 8);
        const b = randInt(r, 1, 15);
        return {
          question: `Fungsi biaya algoritma adalah f(n) = ${a}n log n + ${b}n. Notasi Big-O-nya adalah ...`,
          correct: "O(n log n)",
          distractors: ["O(n)", "O(n^2)", "O(log n)", "O(1)"],
          explanation: `Untuk n besar, suku ${a}n log n tumbuh lebih cepat daripada ${b}n, sehingga suku linear diabaikan dan f(n) = O(n log n).`,
        };
      },
      (r) => {
        const n = pick(r, [256, 512, 1024, 2048]);
        const ops = n * Math.log2(n);
        return {
          question: `Algoritma berkompleksitas O(n log n) memproses ${fmtInt(n)} data. Berapa perkiraan jumlah operasi dasar (log basis 2)?`,
          correct: fmtInt(ops),
          distractors: [fmtInt(n), fmtInt(n * n), fmtInt(ops / 2), fmtInt(2 * n)],
          explanation: `Jumlah operasi = n x log2 n = ${fmtInt(n)} x ${Math.log2(n)} = ${fmtInt(ops)}.`,
        };
      },
      (r) => {
        const a = randInt(r, 3, 12);
        const b = randInt(r, 1, 30);
        return {
          question: `Fungsi biaya f(n) = ${a}n + ${b} memiliki kompleksitas waktu ...`,
          correct: "O(n)",
          distractors: ["O(1)", "O(n^2)", "O(log n)", "O(n log n)"],
          explanation: `Suku dominan adalah ${a}n, sedangkan konstanta ${b} diabaikan. Karena itu f(n) = O(n).`,
        };
      },
      (r) => {
        return {
          question: "Fungsi biaya algoritma adalah f(n) = n^2 + 2^n. Notasi Big-O yang tepat adalah ...",
          correct: "O(2^n)",
          distractors: ["O(n^2)", "O(n^3)", "O(n log n)", "O(n)"],
          explanation: `Untuk n besar, 2^n tumbuh jauh lebih cepat daripada n^2, sehingga suku eksponensial mendominasi dan f(n) = O(2^n).`,
        };
      },
      (r) => {
        const n = randInt(r, 10, 100);
        const total = (n * (n + 1)) / 2;
        return {
          question: `Loop luar berjalan i = 1 sampai ${n}, dan loop dalam berjalan j = 1 sampai i. Berapa total iterasi yang terjadi?`,
          correct: fmtInt(total),
          distractors: [fmtInt(n * n), fmtInt((n * (n - 1)) / 2), fmtInt(2 * n), fmtInt(n)],
          explanation: `Total iterasi = 1 + 2 + ... + ${n} = ${n} x (${n} + 1) / 2 = ${fmtInt(total)}.`,
        };
      },
    ],
  },
  {
    topic: "basis-data-relasional",
    titleTopic: "Basis data relasional",
    prefix: "soal-komputer-basis-data-relasional",
    tags: ["sql", "join", "kunci"],
    variants: [
      (r) => {
        const a = randInt(r, 5, 50);
        const b = randInt(r, 5, 30);
        return {
          question: `Tabel A memiliki ${a} baris dan tabel B memiliki ${b} baris. Berapa baris hasil CROSS JOIN kedua tabel?`,
          correct: `${fmtInt(a * b)} baris`,
          distractors: [`${fmtInt(a + b)} baris`, `${fmtInt(Math.floor((a * b) / 2))} baris`, `${a} baris`, `${b} baris`],
          explanation: `CROSS JOIN memasangkan setiap baris A dengan setiap baris B, sehingga hasilnya ${a} x ${b} = ${fmtInt(a * b)} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 10, 100);
        const b = randInt(r, 10, 100);
        return {
          question: `Tabel A berisi ${a} baris dan B berisi ${b} baris. Setiap baris A berpasangan tepat satu baris B pada kolom kunci. Berapa baris hasil INNER JOIN?`,
          correct: `${a} baris`,
          distractors: [`${fmtInt(a * b)} baris`, `${b} baris`, `${fmtInt(a + b)} baris`, `${a - 1} baris`],
          explanation: `Karena relasinya satu-ke-satu, setiap baris A menghasilkan tepat satu baris gabungan, sehingga hasilnya ${a} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 3, 8);
        const b = randInt(r, 3, 8);
        const deg = a + b - 1;
        return {
          question: `Tabel A memiliki ${a} kolom dan tabel B memiliki ${b} kolom, keduanya memiliki kolom kunci id yang sama. Berapa jumlah kolom hasil A JOIN B USING (id)?`,
          correct: `${deg} kolom`,
          distractors: [`${a + b} kolom`, `${a + b - 2} kolom`, `${a * b} kolom`, `${a} kolom`],
          explanation: `JOIN USING menggabungkan kolom id sehingga hanya muncul sekali: ${a} + ${b} - 1 = ${deg} kolom.`,
        };
      },
      (r) => {
        const n = randInt(r, 200, 2000);
        const p = pick(r, [10, 20, 25, 40, 50]);
        const rows = (n * p) / 100;
        return {
          question: `Tabel berisi ${fmtInt(n)} baris. Query dengan klausa WHERE menyaring sekitar ${p}% baris. Berapa perkiraan baris hasilnya?`,
          correct: `${fmtInt(rows)} baris`,
          distractors: [`${fmtInt(n)} baris`, `${fmtInt(n - rows)} baris`, `${fmtInt(rows / 2)} baris`, `${fmtInt(Math.floor(n / p))} baris`],
          explanation: `Klausa WHERE menyaring baris sehingga yang lolos adalah ${p}% dari ${fmtInt(n)} baris. Baris hasil = ${p}% x ${fmtInt(n)} = ${fmtInt(rows)} baris.`,
        };
      },
      (r) => {
        const n = randInt(r, 100, 500);
        const m = randInt(r, 5, 40);
        return {
          question: `Tabel mahasiswa memiliki ${fmtInt(n)} baris dengan ${m} nilai kota yang berbeda (banyak duplikat). Berapa baris hasil SELECT DISTINCT kota FROM mahasiswa?`,
          correct: `${m} baris`,
          distractors: [`${fmtInt(n)} baris`, `${fmtInt(n - m)} baris`, `${m * 2} baris`, "1 baris"],
          explanation: `DISTINCT membuang duplikat, sehingga jumlah baris sama dengan jumlah nilai kota unik, yaitu ${m}.`,
        };
      },
      (r) => {
        const n = randInt(r, 100, 1000);
        const g = randInt(r, 4, 20);
        return {
          question: `Query SELECT jurusan, COUNT(*) FROM mahasiswa GROUP BY jurusan dijalankan pada tabel berisi ${fmtInt(n)} baris. Jika terdapat ${g} jurusan berbeda, berapa baris hasilnya?`,
          correct: `${g} baris`,
          distractors: [`${fmtInt(n)} baris`, `${g * 2} baris`, `${fmtInt(Math.floor(n / g))} baris`, "1 baris"],
          explanation: `GROUP BY menghasilkan satu baris per grup. Karena ada ${g} jurusan berbeda, hasilnya ${g} baris, masing-masing berisi jumlah anggotanya.`,
        };
      },
      (r) => {
        const a = randInt(r, 20, 100);
        const b = randInt(r, 20, 100);
        const u = randInt(r, 1, Math.min(10, a - 1));
        return {
          question: `Tabel A berisi ${a} baris dan B berisi ${b} baris. Sebanyak ${u} baris A tidak memiliki pasangan di B, sisanya berpasangan tepat satu. Berapa baris hasil A LEFT JOIN B?`,
          correct: `${a} baris`,
          distractors: [`${a - u} baris`, `${a + u} baris`, `${fmtInt(a * b)} baris`, `${b} baris`],
          explanation: `LEFT JOIN mempertahankan semua baris tabel kiri. Baris tanpa pasangan tetap muncul dengan nilai NULL, sehingga totalnya tetap ${a} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 3, 10);
        const b = randInt(r, 3, 10);
        const c = randInt(r, 3, 10);
        return {
          question: `Tiga tabel masing-masing berisi ${a}, ${b}, dan ${c} baris digabung dengan CROSS JOIN. Berapa baris hasilnya?`,
          correct: `${fmtInt(a * b * c)} baris`,
          distractors: [`${fmtInt(a + b + c)} baris`, `${fmtInt(a * b)} baris`, `${fmtInt(Math.floor((a * b * c) / 2))} baris`, `${fmtInt(a * b + c)} baris`],
          explanation: `CROSS JOIN tiga tabel mengalikan kardinalitasnya: ${a} x ${b} x ${c} = ${fmtInt(a * b * c)} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 10, 60);
        const k = randInt(r, 2, 5);
        return {
          question: `Tabel A berisi ${a} baris. Setiap baris A cocok dengan tepat ${k} baris pada tabel B. Berapa baris hasil INNER JOIN A dan B?`,
          correct: `${fmtInt(a * k)} baris`,
          distractors: [`${a} baris`, `${fmtInt(a + k)} baris`, `${fmtInt(a * k * 2)} baris`, `${k} baris`],
          explanation: `Relasi satu-ke-${k} membuat setiap baris A menghasilkan ${k} baris gabungan, sehingga totalnya ${a} x ${k} = ${fmtInt(a * k)} baris.`,
        };
      },
      (r) => {
        const g = pick(r, [1, 2, 3]);
        return {
          question: `Sebuah relasi memiliki ${g} atribut multinilai (repeating group). Setelah dinormalisasi ke bentuk normal pertama (1NF), berapa tabel yang dihasilkan?`,
          correct: `${g + 1} tabel`,
          distractors: [`${g} tabel`, `${g + 2} tabel`, `${2 * g} tabel`, `${g + 3} tabel`, "1 tabel"],
          explanation: `1NF memindahkan setiap atribut multinilai ke tabel terpisah. Satu tabel induk ditambah ${g} tabel untuk atribut multinilai menghasilkan ${g + 1} tabel.`,
        };
      },
    ],
  },
  {
    topic: "sql-agregasi",
    titleTopic: "Query SQL dan agregasi",
    prefix: "soal-komputer-sql-agregasi",
    tags: ["sql", "agregasi", "query"],
    variants: [
      (r) => {
        const vals = [randInt(r, 10, 50), randInt(r, 10, 50), randInt(r, 10, 50), randInt(r, 10, 50), randInt(r, 10, 50)];
        const total = vals.reduce((a, b) => a + b, 0);
        return {
          question: `Tabel nilai berisi baris ${vals.join(", ")} pada kolom nilai. Query SELECT SUM(nilai) FROM nilai menghasilkan ...`,
          correct: String(total),
          distractors: [String(total - vals[0]), String(total + vals[0]), String(Math.max(...vals)), String(total - vals[1])],
          explanation: `SUM menjumlahkan seluruh baris: ${vals.join(" + ")} = ${total}.`,
        };
      },
      (r) => {
        const vals = [randInt(r, 10, 50), randInt(r, 10, 50), randInt(r, 10, 50), randInt(r, 10, 50), randInt(r, 10, 50)];
        const total = vals.reduce((a, b) => a + b, 0);
        const avg = total / 5;
        return {
          question: `Kolom nilai berisi ${vals.join(", ")}. Query SELECT AVG(nilai) FROM nilai menghasilkan ...`,
          correct: fmt(avg, 2),
          distractors: [String(total), fmt(avg * 2, 2), fmt(avg + 1, 2), String(Math.max(...vals))],
          explanation: `AVG = jumlah seluruh nilai / banyak baris = ${total} / 5 = ${fmt(avg, 2)}.`,
        };
      },
      (r) => {
        let vals = [randInt(r, 10, 90), randInt(r, 10, 90), randInt(r, 10, 90), randInt(r, 10, 90), randInt(r, 10, 90), randInt(r, 10, 90)];
        const threshold = pick(r, [30, 40, 50, 60]);
        let count = vals.filter((v) => v > threshold).length;
        if (count === 0) {
          vals = [threshold + 5, threshold + 10, threshold - 5, threshold - 10, threshold + 1, threshold - 1];
          count = vals.filter((v) => v > threshold).length;
        }
        return {
          question: `Tabel berisi enam baris dengan nilai ${vals.join(", ")}. Query SELECT COUNT(*) FROM t WHERE nilai > ${threshold} menghasilkan ...`,
          correct: String(count),
          distractors: [String(6 - count), String(count + 1), "6", String(count - 1)],
          explanation: `Hanya baris dengan nilai lebih besar dari ${threshold} yang dihitung. Baris tersebut berjumlah ${count}.`,
        };
      },
      (r) => {
        const vals = [randInt(r, 10, 40), randInt(r, 50, 80), randInt(r, 20, 45), randInt(r, 60, 95)];
        const range = Math.max(...vals) - Math.min(...vals);
        return {
          question: `Kolom nilai berisi ${vals.join(", ")}. Query SELECT MAX(nilai) - MIN(nilai) FROM t menghasilkan ...`,
          correct: String(range),
          distractors: [String(Math.max(...vals)), String(Math.min(...vals)), String(range + 5), String(vals.reduce((a, b) => a + b, 0))],
          explanation: `Nilai maksimum ${Math.max(...vals)} dan minimum ${Math.min(...vals)}, sehingga selisihnya ${range}.`,
        };
      },
      (r) => {
        const n = randInt(r, 200, 1000);
        const g = randInt(r, 5, 15);
        return {
          question: `Query SELECT kategori, COUNT(*) FROM produk GROUP BY kategori dijalankan pada tabel ${fmtInt(n)} baris. Jika ada ${g} kategori berbeda, berapa baris hasilnya?`,
          correct: `${g} baris`,
          distractors: [`${fmtInt(n)} baris`, `${g * 2} baris`, `${fmtInt(Math.floor(n / g))} baris`, "1 baris"],
          explanation: `GROUP BY meringkas satu baris per kategori. Karena ada ${g} kategori, hasilnya ${g} baris.`,
        };
      },
      (r) => {
        const groups = [
          { name: "A", total: randInt(r, 100, 400) },
          { name: "B", total: randInt(r, 100, 400) },
          { name: "C", total: randInt(r, 100, 400) },
          { name: "D", total: randInt(r, 100, 400) },
        ];
        const threshold = pick(r, [150, 200, 250]);
        const passing = groups.filter((x) => x.total > threshold).length;
        return {
          question: `Empat kategori memiliki total penjualan ${groups.map((x) => `${x.name}=${x.total}`).join(", ")}. Query dengan GROUP BY kategori HAVING SUM(penjualan) > ${threshold} mengembalikan berapa baris?`,
          correct: `${passing} baris`,
          distractors: [`${4 - passing} baris`, `${passing + 1} baris`, "4 baris", "1 baris"],
          explanation: `HAVING menyaring grup setelah agregasi. Grup dengan total di atas ${threshold} berjumlah ${passing}, sehingga hasilnya ${passing} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 50, 200);
        const b = randInt(r, 50, 200);
        const overlap = randInt(r, 5, Math.min(a, b) - 1);
        const union = a + b - overlap;
        return {
          question: `Hasil SELECT nim FROM A berisi ${a} baris dan SELECT nim FROM B berisi ${b} baris. Sebanyak ${overlap} baris muncul di kedua hasil. Berapa baris hasil UNION (tanpa duplikat)?`,
          correct: `${fmtInt(union)} baris`,
          distractors: [`${fmtInt(a + b)} baris`, `${fmtInt(a + b + overlap)} baris`, `${a} baris`, `${fmtInt(overlap)} baris`],
          explanation: `UNION membuang duplikat, sehingga hasilnya |A| + |B| - irisan = ${a} + ${b} - ${overlap} = ${fmtInt(union)} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 50, 200);
        const b = randInt(r, 50, 200);
        const overlap = randInt(r, 5, Math.min(a, b) - 1);
        return {
          question: `Tabel A berisi ${a} baris dan tabel B berisi ${b} baris. Sebanyak ${overlap} baris identik muncul di keduanya. Berapa baris hasil SELECT * FROM A INTERSECT SELECT * FROM B?`,
          correct: `${fmtInt(overlap)} baris`,
          distractors: [`${fmtInt(a + b)} baris`, `${fmtInt(a + b - overlap)} baris`, `${a} baris`, `${b} baris`],
          explanation: `INTERSECT hanya mengambil baris yang ada di kedua hasil, yaitu sebanyak ${overlap} baris.`,
        };
      },
      (r) => {
        const a = randInt(r, 50, 200);
        const b = randInt(r, 20, 120);
        const overlap = randInt(r, 5, Math.min(a, b) - 1);
        const diff = a - overlap;
        return {
          question: `Tabel A berisi ${a} baris dan B berisi ${b} baris, dengan ${overlap} baris yang sama di keduanya. Berapa baris hasil A EXCEPT B?`,
          correct: `${fmtInt(diff)} baris`,
          distractors: [`${fmtInt(a + b)} baris`, `${fmtInt(overlap)} baris`, `${a} baris`, `${fmtInt(a + overlap)} baris`],
          explanation: `EXCEPT mengambil baris A yang tidak ada di B: ${a} - ${overlap} = ${fmtInt(diff)} baris.`,
        };
      },
      (r) => {
        const vals = [randInt(r, 10, 40), randInt(r, 45, 70), randInt(r, 75, 99), randInt(r, 20, 60)];
        const max = Math.max(...vals);
        return {
          question: `Kolom nilai berisi ${vals.join(", ")}. Query SELECT nilai FROM t ORDER BY nilai DESC LIMIT 1 menghasilkan ...`,
          correct: String(max),
          distractors: [String(Math.min(...vals)), String(vals[0]), String(vals[vals.length - 1]), String(max - 1)],
          explanation: `ORDER BY nilai DESC mengurutkan dari terbesar, dan LIMIT 1 mengambil baris pertama, yaitu nilai terbesar ${max}.`,
        };
      },
    ],
  },
  {
    topic: "keamanan-siber",
    titleTopic: "Dasar keamanan siber",
    prefix: "soal-komputer-keamanan-siber",
    tags: ["kriptografi", "brute-force", "paritas"],
    variants: [
      (r) => {
        const alphabet = pick(r, [10, 26, 36, 62]);
        const len = randInt(r, 4, 8);
        const space = alphabet ** len;
        return {
          question: `Password terdiri atas ${len} karakter yang dipilih dari ${alphabet} simbol berbeda. Berapa ukuran ruang kunci (keyspace) yang mungkin?`,
          correct: fmtInt(space),
          distractors: [fmtInt(alphabet * len), fmtInt(alphabet ** (len - 1)), fmtInt(alphabet ** (len + 1)), fmtInt(len ** alphabet)],
          explanation: `Setiap posisi punya ${alphabet} pilihan, sehingga totalnya ${alphabet}^${len} = ${fmtInt(space)} kemungkinan.`,
        };
      },
      (r) => {
        const space = pick(r, [10 ** 6, 10 ** 7, 10 ** 8]);
        const rate = pick(r, [100, 1000, 10000]);
        const sec = space / rate;
        return {
          question: `Ruang kunci berisi ${fmtInt(space)} kemungkinan dan penyerang menguji ${fmtInt(rate)} tebakan per detik. Berapa waktu untuk mencoba seluruh ruang kunci?`,
          correct: `${fmtInt(sec)} detik`,
          distractors: [`${fmtInt(space * rate)} detik`, `${fmtInt(sec / 60)} detik`, `${fmtInt(sec * 2)} detik`, `${fmtInt(rate)} detik`],
          explanation: `Waktu = jumlah kemungkinan / laju tebakan = ${fmtInt(space)} / ${fmtInt(rate)} = ${fmtInt(sec)} detik.`,
        };
      },
      (r) => {
        const alphabet = pick(r, [10, 26, 36, 62]);
        const len = randInt(r, 4, 10);
        const bits = len * Math.log2(alphabet);
        return {
          question: `Password ${len} karakter dari ${alphabet} simbol memiliki entropi sekitar ...`,
          correct: `${fmt(bits, 1)} bit`,
          distractors: [`${fmt(len * Math.log10(alphabet), 1)} bit`, `${fmt(bits * 2, 1)} bit`, `${fmt(len, 1)} bit`, `${fmt(Math.log2(alphabet), 1)} bit`],
          explanation: `Entropi = panjang x log2(jumlah simbol) = ${len} x log2(${alphabet}) = ${len} x ${fmt(Math.log2(alphabet), 2)} = ${fmt(bits, 1)} bit. Memakai log basis 10 memberi angka yang jauh lebih kecil.`,
        };
      },
      (r) => {
        const byte = randInt(r, 1, 255);
        const ones = countOnes(byte);
        const parity = ones % 2 === 0 ? 0 : 1;
        return {
          question: `Sebuah byte memiliki representasi biner ${padBin(byte, 8)}. Berapa bit paritas genap (even parity) yang harus ditambahkan?`,
          correct: String(parity),
          distractors: [String(1 - parity), String(ones), String(8 - ones)],
          explanation: `Byte tersebut memuat ${ones} bit bernilai 1. Pada even parity, total bit 1 harus genap, sehingga bit paritas = ${parity}.`,
        };
      },
      (r) => {
        const bits = pick(r, [32, 64, 128, 256]);
        return {
          question: `Fungsi hash menghasilkan keluaran ${bits} bit. Berapa banyak nilai hash berbeda yang mungkin dihasilkan?`,
          correct: `2^${bits}`,
          distractors: [`2^${bits - 1}`, `2^${bits + 1}`, `${bits}^2`, `${bits}`],
          explanation: `Setiap bit menggandakan jumlah kemungkinan keluaran, sehingga ${bits} bit menghasilkan 2^${bits} nilai hash berbeda.`,
        };
      },
      (r) => {
        const a = randInt(r, 1, 255);
        let b = randInt(r, 1, 255);
        if ((a & b) === 0) b = b | 1;
        const x = a ^ b;
        return {
          question: `Operasi XOR antara nilai ${a} dan ${b} menghasilkan ...`,
          correct: String(x),
          distractors: [String(a + b), String(a & b), String(a | b), String(Math.abs(a - b))],
          explanation: `XOR memberi 1 hanya bila kedua bit berbeda. Untuk ${padBin(a, 8)} XOR ${padBin(b, 8)} hasilnya ${padBin(x, 8)} atau ${x} desimal.`,
        };
      },
      (r) => {
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const shift = randInt(r, 1, 25);
        const plainIdx = randInt(r, 0, 25);
        const cipherIdx = (plainIdx + shift) % 26;
        const plain = letters[plainIdx];
        const cipher = letters[cipherIdx];
        const wrong = [0, 1, 2, 3]
          .map((k) => letters[(plainIdx + k + 1) % 26])
          .filter((ch) => ch !== plain);
        return {
          question: `Pesan dienkripsi dengan Caesar cipher pergeseran ${shift} huruf. Huruf cipher ${cipher} bila didekripsi menjadi huruf ...`,
          correct: plain,
          distractors: wrong,
          explanation: `Dekripsi menggeser mundur ${shift} huruf dari ${cipher}, sehingga diperoleh ${plain}.`,
        };
      },
      (r) => {
        const space = pick(r, [10 ** 6, 10 ** 7, 10 ** 8]);
        const rate = pick(r, [100, 1000, 10000]);
        const sec = space / 2 / rate;
        return {
          question: `Ruang kunci berisi ${fmtInt(space)} kemungkinan dan penyerang menguji ${fmtInt(rate)} tebakan per detik. Berapa waktu rata-rata untuk menemukan kunci (setengah ruang kunci)?`,
          correct: `${fmtInt(sec)} detik`,
          distractors: [`${fmtInt(space / rate)} detik`, `${fmtInt(sec * 2)} detik`, `${fmtInt(sec / 60)} detik`, `${fmtInt(rate * 2)} detik`],
          explanation: `Rata-rata kunci ditemukan setelah menelusuri separuh ruang kunci: ${fmtInt(space)} / 2 / ${fmtInt(rate)} = ${fmtInt(sec)} detik.`,
        };
      },
      (r) => {
        const chars = randInt(r, 5, 7);
        const pwSpace = 26 ** chars;
        const otpSpace = 10 ** 6;
        const total = pwSpace * otpSpace;
        return {
          question: `Autentikasi dua faktor memakai password ${chars} huruf (26 pilihan) dan OTP 6 digit. Berapa total kombinasi yang harus dicoba penyerang?`,
          correct: fmtInt(total),
          distractors: [fmtInt(pwSpace), fmtInt(otpSpace), fmtInt(pwSpace + otpSpace), fmtInt(26 ** (chars + 1))],
          explanation: `Kedua faktor dikalikan: 26^${chars} x 10^6 = ${fmtInt(pwSpace)} x ${fmtInt(otpSpace)} = ${fmtInt(total)} kombinasi.`,
        };
      },
      (r) => {
        const bits = pick(r, [32, 40, 48]);
        const space = 2 ** bits;
        const rate = 1000;
        const years = space / rate / 31536000;
        return {
          question: `Ruang kunci sebesar 2^${bits} dan penyerang menguji ${fmtInt(rate)} kunci per detik. Berapa tahun waktu yang dibutuhkan untuk mencoba seluruh ruang kunci (1 tahun = 31.536.000 detik)?`,
          correct: `${fmt(years, 1)} tahun`,
          distractors: [`${fmt(space / rate / 86400, 1)} tahun`, `${fmt(space / rate, 1)} tahun`, `${fmt(years / 2, 1)} tahun`, `${fmt(years * 100, 1)} tahun`],
          explanation: `Waktu = 2^${bits} / ${fmtInt(rate)} detik = ${fmtInt(space / rate)} detik, lalu dibagi 31.536.000 menjadi ${fmt(years, 1)} tahun.`,
        };
      },
    ],
  },
  {
    topic: "ml-klasifikasi",
    titleTopic: "Metrik klasifikasi machine learning",
    prefix: "soal-komputer-ml-klasifikasi",
    tags: ["confusion-matrix", "precision", "recall"],
    variants: [
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const acc = ((tp + tn) / (tp + fp + fn + tn)) * 100;
        return {
          question: `Confusion matrix menghasilkan TP = ${tp}, FP = ${fp}, FN = ${fn}, dan TN = ${tn}. Akurasi modelnya adalah ...`,
          correct: pct(acc, 2),
          distractors: [pct(((tp) / (tp + fp)) * 100, 2), pct(((tp) / (tp + fn)) * 100, 2), pct(100 - acc, 2), pct(acc / 2, 2)],
          explanation: `Akurasi = (TP + TN) / total = (${tp} + ${tn}) / ${tp + fp + fn + tn} = ${fmt((tp + tn) / (tp + fp + fn + tn), 4)} atau ${pct(acc, 2)}.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const prec = (tp / (tp + fp)) * 100;
        return {
          question: `Model menghasilkan TP = ${tp}, FP = ${fp}, FN = ${fn}, dan TN = ${tn}. Precision model tersebut adalah ...`,
          correct: pct(prec, 2),
          distractors: [pct((tp / (tp + fn)) * 100, 2), pct((tn / (tn + fp)) * 100, 2), pct(((tp + tn) / (tp + fp + fn + tn)) * 100, 2), pct(prec / 2, 2)],
          explanation: `Precision = TP / (TP + FP) = ${tp} / (${tp} + ${fp}) = ${fmt(tp / (tp + fp), 4)} atau ${pct(prec, 2)}.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const rec = (tp / (tp + fn)) * 100;
        return {
          question: `Confusion matrix suatu model berisi TP = ${tp}, FP = ${fp}, FN = ${fn}, dan TN = ${tn}. Recall (sensitivitas) model adalah ...`,
          correct: pct(rec, 2),
          distractors: [pct((tp / (tp + fp)) * 100, 2), pct((tn / (tn + fp)) * 100, 2), pct(((tp + tn) / (tp + fp + fn + tn)) * 100, 2), pct(rec / 2, 2)],
          explanation: `Recall = TP / (TP + FN) = ${tp} / (${tp} + ${fn}) = ${fmt(tp / (tp + fn), 4)} atau ${pct(rec, 2)}.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const f1 = ((2 * tp) / (2 * tp + fp + fn)) * 100;
        return {
          question: `Dengan TP = ${tp}, FP = ${fp}, FN = ${fn}, dan TN = ${tn}, berapa F1-score model tersebut?`,
          correct: pct(f1, 2),
          distractors: [pct(((tp / (tp + fp)) * 100 + (tp / (tp + fn)) * 100) / 2, 2), pct((tp / (tp + fp)) * 100, 2), pct((tp / (tp + fn)) * 100, 2), pct(((tp + tn) / (tp + fp + fn + tn)) * 100, 2)],
          explanation: `F1 = 2TP / (2TP + FP + FN) = ${2 * tp} / (${2 * tp} + ${fp} + ${fn}) = ${fmt(f1 / 100, 4)} atau ${pct(f1, 2)}. Rata-rata biasa precision dan recall bukan F1.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const spec = (tn / (tn + fp)) * 100;
        return {
          question: `Sebuah model memiliki TN = ${tn}, FP = ${fp}, TP = ${tp}, dan FN = ${fn}. Specificity model adalah ...`,
          correct: pct(spec, 2),
          distractors: [pct((tp / (tp + fn)) * 100, 2), pct((tp / (tp + fp)) * 100, 2), pct(((tp + tn) / (tp + fp + fn + tn)) * 100, 2), pct(spec / 2, 2), pct(((tn) / (tn + fn)) * 100, 2)],
          explanation: `Specificity = TN / (TN + FP) = ${tn} / (${tn} + ${fp}) = ${fmt(tn / (tn + fp), 4)} atau ${pct(spec, 2)}.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const err = ((fp + fn) / (tp + fp + fn + tn)) * 100;
        return {
          question: `Confusion matrix berisi TP = ${tp}, FP = ${fp}, FN = ${fn}, dan TN = ${tn}. Error rate model adalah ...`,
          correct: pct(err, 2),
          distractors: [pct(100 - err, 2), pct(((tp + tn) / (tp + fp + fn + tn)) * 100, 2), pct(err / 2, 2), pct(err * 2, 2), pct((fp / (fp + tn)) * 100, 2)],
          explanation: `Error rate = (FP + FN) / total = (${fp} + ${fn}) / ${tp + fp + fn + tn} = ${fmt((fp + fn) / (tp + fp + fn + tn), 4)} atau ${pct(err, 2)}.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        return {
          question: `Model memprediksi positif pada ${tp} kasus yang benar-benar positif dan ${fp} kasus yang sebenarnya negatif. Berapa jumlah prediksi positif yang dibuat model?`,
          correct: String(tp + fp),
          distractors: [String(tp), String(tp + fn), String(tp + fp + fn + tn), String(fp + fn)],
          explanation: `Semua prediksi positif terdiri atas true positive dan false positive: ${tp} + ${fp} = ${tp + fp}.`,
        };
      },
      (r) => {
        const n = pick(r, [200, 500, 1000, 2000]);
        const correct = Math.floor(n * pick(r, [0.7, 0.8, 0.85, 0.9]));
        const acc = (correct / n) * 100;
        return {
          question: `Model diuji pada ${fmtInt(n)} data dan memprediksi benar ${fmtInt(correct)} data. Akurasi model tersebut adalah ...`,
          correct: pct(acc, 1),
          distractors: [pct(100 - acc, 1), pct(acc / 2, 1), pct((correct / (n - correct)) * 100, 1), pct(acc + 5, 1)],
          explanation: `Akurasi = prediksi benar / total data = ${fmtInt(correct)} / ${fmtInt(n)} = ${fmt(correct / n, 3)} atau ${pct(acc, 1)}.`,
        };
      },
      (r) => {
        const prec = pick(r, [70, 75, 80, 90]);
        const rec = pick(r, [60, 65, 72, 85]);
        const f1 = (2 * prec * rec) / (prec + rec);
        return {
          question: `Sebuah model memiliki precision ${prec}% dan recall ${rec}%. F1-score-nya adalah ...`,
          correct: pct(f1, 2),
          distractors: [pct((prec + rec) / 2, 2), pct(prec, 2), pct(rec, 2), pct(f1 / 2, 2)],
          explanation: `F1 = 2 x P x R / (P + R) = 2 x ${prec} x ${rec} / (${prec} + ${rec}) = ${fmt(f1, 2)}%. Rata-rata aritmetika ${fmt((prec + rec) / 2, 2)}% bukan F1 karena F1 adalah rata-rata harmonik.`,
        };
      },
      (r) => {
        const tp = randInt(r, 20, 90);
        const fp = randInt(r, 10, 60);
        const fn = randInt(r, 10, 60);
        const tn = randInt(r, 20, 90);
        const rec = (tp / (tp + fn)) * 100;
        const spec = (tn / (tn + fp)) * 100;
        const bal = (rec + spec) / 2;
        return {
          question: `Model memiliki TP = ${tp}, FP = ${fp}, FN = ${fn}, dan TN = ${tn}. Balanced accuracy model adalah ...`,
          correct: pct(bal, 2),
          distractors: [pct(((tp + tn) / (tp + fp + fn + tn)) * 100, 2), pct((rec + rec) / 2, 2), pct(bal / 2, 2), pct(spec, 2)],
          explanation: `Balanced accuracy = (recall + specificity) / 2 = (${fmt(rec, 2)} + ${fmt(spec, 2)}) / 2 = ${pct(bal, 2)}.`,
        };
      },
    ],
  },
  {
    topic: "ml-regresi",
    titleTopic: "Metrik regresi machine learning",
    prefix: "soal-komputer-ml-regresi",
    tags: ["mse", "mae", "train-test-split"],
    variants: [
      (r) => {
        const res = [randInt(r, -10, -2), randInt(r, 2, 10), randInt(r, -10, -2), randInt(r, 2, 10)];
        const mse = res.reduce((a, x) => a + x * x, 0) / res.length;
        const mae = res.reduce((a, x) => a + Math.abs(x), 0) / res.length;
        return {
          question: `Model regresi menghasilkan residual ${res.join(", ")} pada empat data uji. Mean Squared Error (MSE) model adalah ...`,
          correct: fmt(mse, 2),
          distractors: [fmt(mae, 2), fmt(res.reduce((a, x) => a + x * x, 0), 2), fmt(mse * 2, 2), fmt(Math.sqrt(mse), 2)],
          explanation: `Kuadratkan tiap residual (${res.map((x) => x * x).join(", ")}), jumlahkan menjadi ${res.reduce((a, x) => a + x * x, 0)}, lalu bagi 4 sehingga MSE = ${fmt(mse, 2)}.`,
        };
      },
      (r) => {
        const res = [randInt(r, -12, -2), randInt(r, 2, 12), randInt(r, -12, -2), randInt(r, 2, 12)];
        const mae = res.reduce((a, x) => a + Math.abs(x), 0) / res.length;
        const mse = res.reduce((a, x) => a + x * x, 0) / res.length;
        return {
          question: `Residual sebuah model regresi pada empat data adalah ${res.join(", ")}. Mean Absolute Error (MAE) model tersebut adalah ...`,
          correct: fmt(mae, 2),
          distractors: [fmt(mse, 2), fmt(res.reduce((a, x) => a + Math.abs(x), 0), 2), fmt(mae * 2, 2), fmt(Math.max(...res.map((x) => Math.abs(x))), 2)],
          explanation: `Ambil nilai absolut tiap residual (${res.map((x) => Math.abs(x)).join(", ")}), jumlahkan menjadi ${res.reduce((a, x) => a + Math.abs(x), 0)}, lalu bagi 4 sehingga MAE = ${fmt(mae, 2)}.`,
        };
      },
      (r) => {
        const res = [randInt(r, -8, -2), randInt(r, 2, 8), randInt(r, -8, -2), randInt(r, 2, 8)];
        const mse = res.reduce((a, x) => a + x * x, 0) / res.length;
        const rmse = Math.sqrt(mse);
        return {
          question: `Empat residual model adalah ${res.join(", ")}. Root Mean Squared Error (RMSE) model tersebut adalah ...`,
          correct: fmt(rmse, 2),
          distractors: [fmt(mse, 2), fmt(res.reduce((a, x) => a + Math.abs(x), 0) / 4, 2), fmt(rmse * 2, 2), fmt(Math.max(...res.map((x) => Math.abs(x))), 2)],
          explanation: `MSE = (${res.map((x) => x * x).join(" + ")}) / 4 = ${fmt(mse, 2)}. RMSE = akar MSE = ${fmt(rmse, 2)}.`,
        };
      },
      (r) => {
        const n = pick(r, [500, 1000, 2000, 5000]);
        const p = pick(r, [10, 20, 25, 30]);
        const test = (n * p) / 100;
        return {
          question: `Dataset berisi ${fmtInt(n)} data dibagi dengan komposisi ${100 - p}% data latih dan ${p}% data uji. Berapa jumlah data uji?`,
          correct: fmtInt(test),
          distractors: [fmtInt(n - test), fmtInt(n), fmtInt(test / 2), fmtInt(p)],
          explanation: `Porsi data uji adalah ${p}% dari keseluruhan dataset. Data uji = ${p}% x ${fmtInt(n)} = ${fmtInt(test)} data, sisanya ${fmtInt(n - test)} data untuk latih.`,
        };
      },
      (r) => {
        const n = pick(r, [500, 1000, 2000, 5000]);
        const p = pick(r, [15, 20, 25, 40]);
        const train = n - (n * p) / 100;
        return {
          question: `Sebanyak ${fmtInt(n)} data dibagi menjadi data latih dan data uji dengan porsi uji ${p}%. Berapa jumlah data latih?`,
          correct: fmtInt(train),
          distractors: [fmtInt((n * p) / 100), fmtInt(n), fmtInt(train / 2), fmtInt(n - p)],
          explanation: `Data uji = ${p}% x ${fmtInt(n)} = ${fmtInt((n * p) / 100)}. Data latih = ${fmtInt(n)} - ${fmtInt((n * p) / 100)} = ${fmtInt(train)}.`,
        };
      },
      (r) => {
        const actual = randInt(r, 50, 200);
        const pred = actual + randInt(r, -20, 20);
        const residual = actual - pred;
        return {
          question: `Nilai aktual sebuah data adalah ${actual} dan prediksi modelnya ${pred}. Residual (error) data tersebut adalah ...`,
          correct: String(residual),
          distractors: [String(-residual), String(actual + pred), String(actual), String(pred)],
          explanation: `Residual = nilai aktual - nilai prediksi = ${actual} - ${pred} = ${residual}.`,
        };
      },
      (r) => {
        const sse = randInt(r, 20, 120);
        const sst = sse + randInt(r, 80, 300);
        const r2 = 1 - sse / sst;
        return {
          question: `Model regresi memiliki Sum of Squared Errors (SSE) = ${sse} dan Sum of Squares Total (SST) = ${sst}. Nilai R-squared-nya adalah ...`,
          correct: fmt(r2, 3),
          distractors: [fmt(sse / sst, 3), fmt(1 - sst / sse, 3), fmt(r2 * 2, 3), fmt(1 - r2, 3)],
          explanation: `R-squared mengukur proporsi varians yang dijelaskan model: R^2 = 1 - SSE/SST = 1 - ${sse}/${sst} = ${fmt(r2, 3)}.`,
        };
      },
      (r) => {
        const w = randInt(r, 1, 10);
        const lr = pick(r, [0.1, 0.01, 0.5]);
        const grad = randInt(r, 2, 20);
        const wNew = w - lr * grad;
        return {
          question: `Gradient descent memperbarui bobot w = ${w} dengan learning rate ${lr} dan gradien ${grad}. Bobot baru hasil satu langkah adalah ...`,
          correct: fmt(wNew, 2),
          distractors: [fmt(w + lr * grad, 2), fmt(w - grad, 2), fmt(w * lr, 2), fmt(lr * grad, 2)],
          explanation: `Aturan pembaruan: w_baru = w - learning rate x gradien = ${w} - ${lr} x ${grad} = ${fmt(wNew, 2)}.`,
        };
      },
      (r) => {
        const a = randInt(r, 5, 50);
        const b = randInt(r, 2, 9);
        const x = randInt(r, 1, 20);
        const y = a + b * x;
        return {
          question: `Model regresi linear memiliki persamaan y = ${a} + ${b}x. Berapa prediksi nilai y untuk x = ${x}?`,
          correct: String(y),
          distractors: [String(a * b + x), String(a + b + x), String(b * x), String(a + x)],
          explanation: `Substitusi x = ${x}: y = ${a} + ${b} x ${x} = ${a} + ${b * x} = ${y}.`,
        };
      },
      (r) => {
        const actual = pick(r, [80, 100, 120, 150, 200]);
        const pred = actual + randInt(r, 5, 30);
        const errPct = (Math.abs(actual - pred) / actual) * 100;
        return {
          question: `Nilai aktual ${actual} dan hasil prediksi ${pred}. Berapa persentase error absolut (absolute percentage error) prediksi tersebut?`,
          correct: pct(errPct, 2),
          distractors: [pct(Math.abs(actual - pred), 2), pct(errPct / 2, 2), pct(100 - errPct, 2), pct(errPct * 2, 2)],
          explanation: `Error absolut = |${actual} - ${pred}| = ${Math.abs(actual - pred)}. Persentasenya = ${Math.abs(actual - pred)} / ${actual} x 100% = ${pct(errPct, 2)}.`,
        };
      },
    ],
  },
  {
    topic: "teori-informasi",
    titleTopic: "Teori informasi dan pengkodean",
    prefix: "soal-komputer-teori-informasi",
    tags: ["entropi", "pengkodean", "bit"],
    variants: [
      (r) => {
        let n = randInt(r, 3, 500);
        if ((n & (n - 1)) === 0) n += 1;
        const bits = Math.ceil(Math.log2(n));
        return {
          question: `Berapa jumlah bit minimum yang dibutuhkan untuk menyandikan ${n} simbol berbeda dengan kode biner panjang tetap?`,
          correct: `${bits} bit`,
          distractors: [`${bits + 1} bit`, `${bits - 1} bit`, `${bits + 2} bit`, `${fmtInt(n)} bit`, `${Math.floor(Math.log2(n))} bit`],
          explanation: `Dengan b bit tersedia 2^b kode. Karena 2^${bits - 1} < ${n} <= 2^${bits}, dibutuhkan b = ceil(log2 ${n}) = ${bits} bit.`,
        };
      },
      (r) => {
        const b = pick(r, [4, 6, 8, 10, 12]);
        const symbols = 2 ** b;
        return {
          question: `Kode biner panjang tetap sebanyak ${b} bit dapat merepresentasikan berapa simbol berbeda?`,
          correct: `${fmtInt(symbols)} simbol`,
          distractors: [`${fmtInt(symbols - 1)} simbol`, `${fmtInt(symbols / 2)} simbol`, `${fmtInt(symbols * 2)} simbol`, `${b * 2} simbol`],
          explanation: `Setiap bit punya dua kemungkinan, sehingga ${b} bit menghasilkan 2^${b} = ${fmtInt(symbols)} pola berbeda.`,
        };
      },
      (r) => {
        const n = pick(r, [8, 16, 32, 64, 128]);
        const h = Math.log2(n);
        return {
          question: `Sebuah sumber menghasilkan ${n} simbol yang equiprobable (peluangnya sama). Berapa entropi sumber tersebut?`,
          correct: `${h} bit/simbol`,
          distractors: [`${h + 1} bit/simbol`, `${h - 1} bit/simbol`, `${h * 2} bit/simbol`, `${fmt(h, 2)} bit/simbol`],
          explanation: `Entropi sumber equiprobable dengan ${n} simbol adalah log2 ${n} = ${h} bit per simbol.`,
        };
      },
      (r) => {
        const p = pick(r, [0.25, 0.5, 0.75]);
        const h = -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
        return {
          question: `Sumber biner menghasilkan simbol 1 dengan peluang ${p} dan simbol 0 dengan peluang ${fmt(1 - p, 2)}. Entropi sumber tersebut adalah ...`,
          correct: `${fmt(h, 3)} bit`,
          distractors: [`${fmt(h * 2, 3)} bit`, `${fmt(h / 2, 3)} bit`, `${fmt(p, 3)} bit`, `${fmt(1 - h, 3)} bit`],
          explanation: `H = -p log2 p - (1-p) log2(1-p) = -${p} log2 ${p} - ${fmt(1 - p, 2)} log2 ${fmt(1 - p, 2)} = ${fmt(h, 3)} bit.`,
        };
      },
      (r) => {
        const k = pick(r, [2, 3, 4, 5]);
        return {
          question: `Sebuah simbol memiliki peluang kemunculan 1/${2 ** k}. Berapa panjang kode minimum yang efisien untuk simbol tersebut?`,
          correct: `${k} bit`,
          distractors: [`${k + 1} bit`, `${k - 1} bit`, `${2 ** k} bit`, `${k * 2} bit`],
          explanation: `Menurut teori informasi, panjang kode ideal = -log2(p) = -log2(1/${2 ** k}) = ${k} bit.`,
        };
      },
      (r) => {
        const n = pick(r, [100, 200, 500, 1000]);
        const b = pick(r, [4, 6, 8]);
        const bytes = (n * b) / 8;
        return {
          question: `Pesan terdiri atas ${n} simbol, masing-masing direpresentasikan dengan ${b} bit. Berapa ukuran pesan tersebut dalam byte?`,
          correct: `${fmtInt(bytes)} byte`,
          distractors: [`${fmtInt(n * b)} byte`, `${fmtInt(bytes * 8)} byte`, `${fmtInt(bytes * 2)} byte`, `${fmtInt(bytes / 2)} byte`, `${fmtInt(n + b)} byte`],
          explanation: `Total bit = ${n} x ${b} = ${fmtInt(n * b)} bit. Dibagi 8 menjadi ${fmtInt(bytes)} byte.`,
        };
      },
      (r) => {
        const n = pick(r, [20, 26, 30, 50, 100]);
        const bits = Math.ceil(Math.log2(n));
        return {
          question: `Berapa bit minimum untuk memberi kode unik pada ${n} huruf berbeda dengan panjang kode tetap?`,
          correct: `${bits} bit`,
          distractors: [`${bits + 1} bit`, `${bits - 1} bit`, `${n} bit`, `${Math.floor(Math.log2(n))} bit`, `${bits + 2} bit`],
          explanation: `Butuh 2^b >= ${n}. Karena 2^${bits - 1} < ${n} <= 2^${bits}, jumlah bit minimum adalah ${bits}.`,
        };
      },
      (r) => {
        let n = randInt(r, 33, 250);
        if ((n & (n - 1)) === 0) n += 1;
        const bits = Math.ceil(Math.log2(n));
        const redundant = 8 - bits;
        return {
          question: `Sebanyak ${n} simbol dikodekan dengan panjang tetap 8 bit. Berapa bit redundan per simbol dibanding kode minimumnya?`,
          correct: `${redundant} bit`,
          distractors: [`${bits} bit`, `${redundant + 1} bit`, `${redundant - 1} bit`, `${8 - n > 0 ? 8 - n : n} bit`],
          explanation: `Kode minimum = ceil(log2 ${n}) = ${bits} bit. Dengan kode 8 bit, redundansinya = 8 - ${bits} = ${redundant} bit per simbol.`,
        };
      },
      (r) => {
        const m = randInt(r, 50, 500);
        const l = pick(r, [4, 6, 8]);
        const total = m * l;
        return {
          question: `Sebuah pesan terdiri atas ${m} simbol dan setiap simbol dikodekan dengan ${l} bit. Berapa total bit yang dibutuhkan?`,
          correct: `${fmtInt(total)} bit`,
          distractors: [`${fmtInt(total / 8)} bit`, `${fmtInt(m + l)} bit`, `${fmtInt(m)} bit`, `${fmtInt(total * 2)} bit`],
          explanation: `Total bit = jumlah simbol x panjang kode = ${m} x ${l} = ${fmtInt(total)} bit.`,
        };
      },
      (r) => {
        const n = randInt(r, 500, 4000);
        const savedPerChar = randInt(r, 2, 5);
        const saved = n * savedPerChar;
        return {
          question: `Teks ${fmtInt(n)} karakter awalnya memakai 8 bit per karakter. Setelah dikompresi, rata-rata panjang kodenya ${8 - savedPerChar} bit per karakter. Berapa bit yang dihemat?`,
          correct: `${fmtInt(saved)} bit`,
          distractors: [`${fmtInt(n * (8 - savedPerChar))} bit`, `${fmtInt(saved / 8)} bit`, `${fmtInt(n)} bit`, `${fmtInt(saved * 8)} bit`],
          explanation: `Penghematan per karakter = 8 - ${8 - savedPerChar} = ${savedPerChar} bit. Total penghematan = ${fmtInt(n)} x ${savedPerChar} = ${fmtInt(saved)} bit.`,
        };
      },
    ],
  },
  {
    topic: "graf",
    titleTopic: "Teori graf",
    prefix: "soal-komputer-graf",
    tags: ["graf", "dijkstra", "spanning-tree"],
    variants: [
      (r) => {
        const n = randInt(r, 4, 20);
        const edges = (n * (n - 1)) / 2;
        return {
          question: `Graf lengkap tak berarah K_${n} memiliki ${n} simpul. Berapa jumlah sisinya?`,
          correct: fmtInt(edges),
          distractors: [fmtInt(n * (n - 1)), fmtInt(n * n), fmtInt(n - 1), fmtInt(edges - 1)],
          explanation: `Setiap simpul terhubung ke ${n - 1} simpul lain. Karena sisi tak berarah dihitung sekali, jumlah sisi = ${n} x ${n - 1} / 2 = ${fmtInt(edges)}.`,
        };
      },
      (r) => {
        const sumDeg = 2 * randInt(r, 10, 40);
        const edges = sumDeg / 2;
        return {
          question: `Sebuah graf tak berarah memiliki total derajat seluruh simpul sebesar ${sumDeg}. Berapa jumlah sisi graf tersebut?`,
          correct: `${edges} sisi`,
          distractors: [`${sumDeg} sisi`, `${edges * 2} sisi`, `${edges + 1} sisi`, `${edges / 2} sisi`],
          explanation: `Handshaking lemma: jumlah derajat = 2 x jumlah sisi. Maka jumlah sisi = ${sumDeg} / 2 = ${edges}.`,
        };
      },
      (r) => {
        const n = randInt(r, 5, 50);
        return {
          question: `Sebuah graf terhubung memiliki ${n} simpul. Berapa jumlah sisi minimum agar graf tersebut tetap terhubung (spanning tree)?`,
          correct: `${n - 1} sisi`,
          distractors: [`${n} sisi`, `${n - 2} sisi`, `${n + 1} sisi`, `${fmtInt((n * (n - 1)) / 2)} sisi`],
          explanation: `Spanning tree adalah graf terhubung dengan sisi paling sedikit, yaitu n - 1 sisi = ${n} - 1 = ${n - 1}.`,
        };
      },
      (r) => {
        const n = randInt(r, 5, 30);
        return {
          question: `Berapa derajat maksimum sebuah simpul pada graf lengkap K_${n}?`,
          correct: String(n - 1),
          distractors: [String(n), String(n - 2), String((n * (n - 1)) / 2), String(Math.floor(n / 2))],
          explanation: `Pada graf lengkap setiap simpul terhubung ke semua ${n - 1} simpul lainnya, sehingga derajat maksimumnya ${n - 1}.`,
        };
      },
      (r) => {
        const w1 = randInt(r, 1, 12);
        const w2 = randInt(r, 2, 14);
        const w3 = randInt(r, 1, 10);
        const w4 = randInt(r, 2, 15);
        const w5 = randInt(r, 3, 12);
        const paths = [w1 + w3, w2 + w4, w1 + w5 + w4, w2 + w5 + w3];
        const best = Math.min(...paths);
        const extra = [w1 + w2, w3 + w4, w1 + w2 + w3 + w4, w1 + w4 + 2];
        const wrong: string[] = [];
        for (const cand of [...paths, ...extra]) {
          if (cand !== best && !wrong.includes(String(cand))) wrong.push(String(cand));
        }
        return {
          question: `Graf memiliki sisi A-B (${w1}), A-C (${w2}), B-D (${w3}), C-D (${w4}), dan B-C (${w5}). Berapa panjang jalur terpendek dari A ke D?`,
          correct: String(best),
          distractors: wrong.slice(0, 4),
          explanation: `Bandingkan semua kemungkinan jalur: A-B-D = ${paths[0]}, A-C-D = ${paths[1]}, A-B-C-D = ${paths[2]}, A-C-B-D = ${paths[3]}. Jalur terpendeknya ${best}.`,
        };
      },
      (r) => {
        const m = randInt(r, 3, 15);
        const n = randInt(r, 3, 15);
        return {
          question: `Graf bipartit lengkap K_${m},${n} memiliki ${m} simpul di satu partisi dan ${n} simpul di partisi lain. Berapa jumlah sisinya?`,
          correct: fmtInt(m * n),
          distractors: [fmtInt(m + n), fmtInt((m * n) / 2), fmtInt(m * n * 2), fmtInt((m * (m - 1)) / 2 + (n * (n - 1)) / 2)],
          explanation: `Setiap simpul di partisi pertama terhubung ke semua simpul di partisi kedua, sehingga jumlah sisi = ${m} x ${n} = ${fmtInt(m * n)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 5, 30);
        return {
          question: `Sebuah graf memiliki ${n} simpul. Berapa banyak entri matriks ketetanggaan (adjacency matrix) yang menyusunnya?`,
          correct: fmtInt(n * n),
          distractors: [fmtInt((n * (n - 1)) / 2), fmtInt(n * 2), fmtInt(n * (n - 1)), fmtInt(n)],
          explanation: `Matriks ketetanggaan berukuran n x n, sehingga untuk ${n} simpul terdapat ${n} x ${n} = ${fmtInt(n * n)} entri.`,
        };
      },
      (r) => {
        const n = randInt(r, 5, 20);
        const complete = (n * (n - 1)) / 2;
        const remove = complete - (n - 1);
        return {
          question: `Graf lengkap K_${n} akan diubah menjadi sebuah pohon rentang (spanning tree) dengan hanya menghapus sisi. Berapa sisi yang harus dihapus?`,
          correct: `${fmtInt(remove)} sisi`,
          distractors: [`${fmtInt(complete)} sisi`, `${n - 1} sisi`, `${fmtInt(remove / 2)} sisi`, `${n} sisi`],
          explanation: `K_${n} memiliki ${fmtInt(complete)} sisi, sedangkan spanning tree membutuhkan ${n - 1} sisi. Sisi yang dihapus = ${fmtInt(complete)} - ${n - 1} = ${fmtInt(remove)}.`,
        };
      },
      (r) => {
        const n = randInt(r, 5, 50);
        const totalDeg = 2 * (n - 1);
        return {
          question: `Sebuah pohon memiliki ${n} simpul. Berapa jumlah derajat seluruh simpulnya?`,
          correct: String(totalDeg),
          distractors: [String(n - 1), String(n), String(totalDeg * 2), String(totalDeg - 1)],
          explanation: `Pohon dengan ${n} simpul memiliki ${n - 1} sisi. Menurut handshaking lemma, jumlah derajat = 2 x ${n - 1} = ${totalDeg}.`,
        };
      },
      (r) => {
        const n = pick(r, [4, 6, 8, 10]);
        const half = n / 2;
        const removed = (n * (n - 1)) / 2 - half * half;
        return {
          question: `Graf lengkap K_${n} akan diubah menjadi graf bipartit lengkap K_${half},${half} dengan menghapus sisi. Berapa sisi yang harus dihapus?`,
          correct: String(removed),
          distractors: [String((n * (n - 1)) / 2), String(half * half), String(half), String(removed + half)],
          explanation: `K_${n} memiliki ${(n * (n - 1)) / 2} sisi, sedangkan K_${half},${half} memiliki ${half * half} sisi. Sisi yang dihapus = ${(n * (n - 1)) / 2} - ${half * half} = ${removed}.`,
        };
      },
    ],
  },
  {
    topic: "sistem-tertanam",
    titleTopic: "Sistem tertanam dan IoT",
    prefix: "soal-komputer-sistem-tertanam",
    tags: ["iot", "adc", "daya"],
    variants: [
      (r) => {
        const v = pick(r, [3.3, 5, 12]);
        const i = randInt(r, 10, 100);
        const t = randInt(r, 1, 10);
        const e = v * i * t;
        return {
          question: `Sebuah sensor bekerja pada tegangan ${fmt(v, 2)} V, menarik arus ${i} mA, selama ${t} detik. Berapa energi yang dikonsumsinya?`,
          correct: `${fmt(e, 1)} mJ`,
          distractors: [`${fmt(v * i, 1)} mJ`, `${fmt(e * 1000, 1)} mJ`, `${fmt(e / 2, 1)} mJ`, `${fmt(e * 2, 1)} mJ`],
          explanation: `Daya = V x I = ${fmt(v, 2)} V x ${i} mA = ${fmt(v * i, 1)} mW. Energi = daya x waktu = ${fmt(v * i, 1)} mW x ${t} s = ${fmt(e, 1)} mJ.`,
        };
      },
      (r) => {
        const cap = pick(r, [500, 1000, 2000, 3000]);
        const cur = pick(r, [10, 20, 50, 100]);
        const hours = cap / cur;
        return {
          question: `Baterai berkapasitas ${fmtInt(cap)} mAh memberi arus ${cur} mA secara konstan. Berapa lama baterai bertahan?`,
          correct: `${fmt(hours, 1)} jam`,
          distractors: [`${fmt(cur / cap, 2)} jam`, `${fmt(hours * 2, 1)} jam`, `${fmt(hours / 2, 1)} jam`, `${fmt(cap * cur, 1)} jam`],
          explanation: `Lama pemakaian = kapasitas / arus = ${fmtInt(cap)} mAh / ${cur} mA = ${fmt(hours, 1)} jam.`,
        };
      },
      (r) => {
        const fmax = pick(r, [100, 500, 1000, 3400, 4000]);
        const fs = 2 * fmax;
        return {
          question: `Sinyal sensor memiliki frekuensi maksimum ${fmtInt(fmax)} Hz. Menurut teorema Nyquist, berapa sampling rate minimum agar sinyal dapat direkonstruksi?`,
          correct: `${fmtInt(fs)} Hz`,
          distractors: [`${fmtInt(fmax)} Hz`, `${fmtInt(4 * fmax)} Hz`, `${fmt(fmax / 2, 1)} Hz`, `${fmtInt(fs + 1)} Hz`],
          explanation: `Teorema Nyquist mensyaratkan sampling rate minimal dua kali frekuensi maksimum: 2 x ${fmtInt(fmax)} = ${fmtInt(fs)} Hz.`,
        };
      },
      (r) => {
        const bits = pick(r, [8, 10, 12, 16]);
        const levels = 2 ** bits;
        return {
          question: `ADC dengan resolusi ${bits} bit dapat menghasilkan berapa tingkat (level) digital berbeda?`,
          correct: fmtInt(levels),
          distractors: [fmtInt(levels - 1), fmtInt(levels / 2), fmtInt(bits * 2), fmtInt(levels * 2)],
          explanation: `Setiap bit menggandakan jumlah level, sehingga ${bits} bit menghasilkan 2^${bits} = ${fmtInt(levels)} level.`,
        };
      },
      (r) => {
        const vref = pick(r, [3.3, 5, 10]);
        const bits = pick(r, [8, 10, 12]);
        const stepMv = (vref * 1000) / 2 ** bits;
        return {
          question: `ADC ${bits} bit memakai tegangan referensi ${fmt(vref, 2)} V. Berapa ukuran satu langkah kuantisasi (LSB) dalam milivolt?`,
          correct: `${fmt(stepMv, 2)} mV`,
          distractors: [`${fmt(stepMv * 2, 2)} mV`, `${fmt(stepMv / 2, 2)} mV`, `${fmt((vref * 1000) / 2 ** (bits - 1), 2)} mV`, `${fmt((vref * 1000) / bits, 2)} mV`],
          explanation: `LSB = Vref / 2^${bits} = ${fmt(vref * 1000, 0)} mV / ${fmtInt(2 ** bits)} = ${fmt(stepMv, 2)} mV.`,
        };
      },
      (r) => {
        const fs = pick(r, [100, 500, 1000, 8000]);
        const perMin = fs * 60;
        return {
          question: `Sensor diambil sampelnya dengan laju ${fmtInt(fs)} Hz. Berapa jumlah sampel yang terkumpul dalam satu menit?`,
          correct: fmtInt(perMin),
          distractors: [fmtInt(perMin / 2), fmtInt(fs), fmtInt(fs * 3600), fmtInt(fs * 30)],
          explanation: `${fmtInt(fs)} sampel per detik x 60 detik = ${fmtInt(perMin)} sampel per menit.`,
        };
      },
      (r) => {
        const fs = pick(r, [100, 500, 1000]);
        const bps = pick(r, [2, 3, 4]);
        const rate = fs * bps;
        return {
          question: `Sensor menghasilkan ${fmtInt(fs)} sampel per detik, masing-masing disimpan dalam ${bps} byte. Berapa laju data yang dihasilkan?`,
          correct: `${fmtInt(rate)} byte/detik`,
          distractors: [`${fmtInt(rate * 8)} byte/detik`, `${fmtInt(rate / 2)} byte/detik`, `${fmtInt(fs)} byte/detik`, `${fmtInt(bps * 1000)} byte/detik`],
          explanation: `Laju data = jumlah sampel per detik x ukuran per sampel = ${fmtInt(fs)} x ${bps} = ${fmtInt(rate)} byte/detik.`,
        };
      },
      (r) => {
        const active = pick(r, [20, 30, 50, 80]);
        const idle = pick(r, [1, 2, 5]);
        const duty = pick(r, [10, 20, 25, 50]);
        const d = duty / 100;
        const avg = active * d + idle * (1 - d);
        return {
          question: `Perangkat IoT menarik arus ${active} mA saat aktif dan ${idle} mA saat idle. Jika duty cycle-nya ${duty}%, berapa arus rata-ratanya?`,
          correct: `${fmt(avg, 2)} mA`,
          distractors: [`${fmt((active + idle) / 2, 2)} mA`, `${fmt(active, 2)} mA`, `${fmt(active * d, 2)} mA`, `${fmt(avg * 2, 2)} mA`],
          explanation: `Arus rata-rata = ${active} x ${fmt(d, 2)} + ${idle} x ${fmt(1 - d, 2)} = ${fmt(active * d, 2)} + ${fmt(idle * (1 - d), 2)} = ${fmt(avg, 2)} mA.`,
        };
      },
      (r) => {
        const vref = pick(r, [3.3, 5]);
        const bits = pick(r, [8, 10, 12]);
        const errMv = (vref * 1000) / 2 ** (bits + 1);
        return {
          question: `ADC ${bits} bit dengan tegangan referensi ${fmt(vref, 2)} V memiliki error kuantisasi maksimum setengah LSB. Berapa nilai error tersebut dalam milivolt?`,
          correct: `${fmt(errMv, 3)} mV`,
          distractors: [`${fmt(errMv * 2, 3)} mV`, `${fmt(errMv * 4, 3)} mV`, `${fmt(errMv / 2, 3)} mV`, `${fmt((vref * 1000) / bits, 3)} mV`],
          explanation: `LSB = ${fmt(vref * 1000, 0)} mV / 2^${bits}, sehingga setengah LSB = ${fmt(vref * 1000, 0)} mV / 2^${bits + 1} = ${fmt(errMv, 3)} mV.`,
        };
      },
      (r) => {
        const cap = pick(r, [500, 1000, 2000]);
        const v = pick(r, [3.7, 5]);
        const energy = cap * v;
        return {
          question: `Baterai berkapasitas ${fmtInt(cap)} mAh memiliki tegangan nominal ${fmt(v, 2)} V. Berapa energi yang tersimpan dalam satuan mWh?`,
          correct: `${fmt(energy, 0)} mWh`,
          distractors: [`${fmtInt(cap)} mWh`, `${fmt(energy / 1000, 2)} mWh`, `${fmt(cap + v, 1)} mWh`, `${fmt(energy * 2, 0)} mWh`],
          explanation: `Energi (mWh) = kapasitas (mAh) x tegangan (V) = ${fmtInt(cap)} x ${fmt(v, 2)} = ${fmt(energy, 0)} mWh.`,
        };
      },
    ],
  },
  {
    topic: "komputasi-awan",
    titleTopic: "Komputasi awan",
    prefix: "soal-komputer-komputasi-awan",
    tags: ["cloud", "biaya", "availability"],
    variants: [
      (r) => {
        const inst = pick(r, [2, 4, 6]);
        const rate = pick(r, [0.05, 0.1, 0.12, 0.2]);
        const hours = 720;
        const cost = inst * hours * rate;
        return {
          question: `Layanan awan menjalankan ${inst} instance dengan tarif ${fmt(rate, 2)} USD per instance per jam selama 30 hari (720 jam). Berapa biaya totalnya?`,
          correct: `${fmt(cost, 2)} USD`,
          distractors: [`${fmt(inst * rate, 2)} USD`, `${fmt(cost * 2, 2)} USD`, `${fmt(cost / 2, 2)} USD`, `${fmt(hours * rate, 2)} USD`],
          explanation: `Biaya = jumlah instance x jam x tarif = ${inst} x ${hours} x ${fmt(rate, 2)} = ${fmt(cost, 2)} USD.`,
        };
      },
      (r) => {
        const nines = pick(r, [2, 3, 4]);
        const downtime = 525600 / 10 ** nines;
        return {
          question: `Layanan awan menawarkan ketersediaan ${nines} sembilan (${"9".repeat(nines)}% uptime). Berapa perkiraan downtime maksimum per tahun (1 tahun = 525.600 menit)?`,
          correct: `${fmt(downtime, 2)} menit`,
          distractors: [`${fmt(downtime * 60, 2)} menit`, `${fmt(downtime / 60, 2)} menit`, `${fmt(525600 / 10 ** (nines - 1), 2)} menit`, `${fmt(downtime * 2, 2)} menit`],
          explanation: `Downtime = (100% - ${"9".repeat(nines)}%) x 525.600 menit = 525.600 / 10^${nines} = ${fmt(downtime, 2)} menit per tahun.`,
        };
      },
      (r) => {
        const rtt = pick(r, [20, 40, 50, 100]);
        const calls = randInt(r, 10, 50);
        const proc = pick(r, [5, 10, 20]);
        const total = calls * rtt + proc;
        return {
          question: `Aplikasi melakukan ${calls} panggilan API berurutan, masing-masing memakan round-trip time ${rtt} ms, ditambah ${proc} ms pemrosesan lokal. Berapa total latensinya?`,
          correct: `${fmtInt(total)} ms`,
          distractors: [`${rtt + proc} ms`, `${fmtInt(calls * rtt)} ms`, `${fmtInt(total / 2)} ms`, `${fmtInt(total * 2)} ms`],
          explanation: `Total latensi = ${calls} x ${rtt} ms + ${proc} ms = ${fmtInt(calls * rtt)} + ${proc} = ${fmtInt(total)} ms.`,
        };
      },
      (r) => {
        const cost = pick(r, [100, 200, 500]);
        const req = pick(r, [1, 2, 5]);
        const perMillion = (cost / (req * 1e6)) * 1e6;
        return {
          question: `Biaya bulanan layanan adalah ${fmtInt(cost)} USD untuk ${req} juta permintaan. Berapa biaya rata-rata per satu juta permintaan?`,
          correct: `${fmt(perMillion, 2)} USD`,
          distractors: [`${fmt(perMillion * 2, 2)} USD`, `${fmt(perMillion / 2, 2)} USD`, `${fmtInt(cost)} USD`, `${fmt(req, 2)} USD`],
          explanation: `Biaya per juta permintaan = ${fmtInt(cost)} USD / ${req} juta = ${fmt(perMillion, 2)} USD.`,
        };
      },
      (r) => {
        const inst = pick(r, [3, 5, 8]);
        const hours = randInt(r, 100, 600);
        const rate = pick(r, [0.08, 0.1, 0.15]);
        const cost = inst * hours * rate;
        return {
          question: `Auto-scaling menjalankan rata-rata ${inst} instance selama ${hours} jam dalam sebulan dengan tarif ${fmt(rate, 2)} USD per instance per jam. Berapa biaya bulanannya?`,
          correct: `${fmt(cost, 2)} USD`,
          distractors: [`${fmt(inst * rate, 2)} USD`, `${fmt(cost / 2, 2)} USD`, `${fmt(cost * 2, 2)} USD`, `${fmt(hours * rate, 2)} USD`],
          explanation: `Total jam-instance = ${inst} instance x ${hours} jam = ${fmtInt(inst * hours)} jam-instance. Dikalikan tarif ${fmt(rate, 2)} USD menjadi ${fmt(cost, 2)} USD.`,
        };
      },
      (r) => {
        const gb = pick(r, [100, 500, 1000, 2000]);
        const price = pick(r, [0.05, 0.08, 0.09, 0.12]);
        const cost = gb * price;
        return {
          question: `Sebuah layanan mentransfer ${fmtInt(gb)} GB data keluar dengan tarif ${fmt(price, 2)} USD per GB. Berapa biaya transfer data tersebut?`,
          correct: `${fmt(cost, 2)} USD`,
          distractors: [`${fmt(cost * 10, 2)} USD`, `${fmt(cost / 2, 2)} USD`, `${fmt(gb / 1000, 2)} USD`, `${fmt(cost * 2, 2)} USD`],
          explanation: `Biaya = volume data x tarif = ${fmtInt(gb)} GB x ${fmt(price, 2)} USD = ${fmt(cost, 2)} USD.`,
        };
      },
      (r) => {
        const a = pick(r, [0.99, 0.999]);
        const b = pick(r, [0.99, 0.999]);
        const prod = a * b;
        return {
          question: `Sebuah layanan bergantung pada dua komponen yang dipasang seri, masing-masing memiliki ketersediaan ${a} dan ${b}. Berapa ketersediaan gabungan layanan tersebut?`,
          correct: `${fmt(prod * 100, 4)}%`,
          distractors: [`${fmt(((a + b) / 2) * 100, 4)}%`, `${fmt((1 - (1 - a) * (1 - b)) * 100, 4)}%`, `${fmt(prod * 100 / 2, 4)}%`, `${fmt(a * 100, 4)}%`],
          explanation: `Komponen seri harus sama-sama tersedia, sehingga ketersediaan gabungan = ${a} x ${b} = ${fmt(prod, 6)} atau ${fmt(prod * 100, 4)}%.`,
        };
      },
      (r) => {
        const a = pick(r, [0.9, 0.95, 0.99]);
        const avail = 1 - (1 - a) ** 2;
        return {
          question: `Sebuah layanan memakai dua instance redundan paralel, masing-masing tersedia ${fmt(a * 100, 0)}%. Layanan gagal hanya jika keduanya gagal. Berapa ketersediaan layanan?`,
          correct: `${fmt(avail * 100, 4)}%`,
          distractors: [`${fmt(a * 100, 4)}%`, `${fmt(a * a * 100, 4)}%`, `${fmt(avail * 100 / 2, 4)}%`, `${fmt((1 - (1 - a) ** 3) * 100, 4)}%`],
          explanation: `Peluang kedua instance gagal bersamaan = (1 - ${a})^2 = ${fmt((1 - a) ** 2, 6)}. Ketersediaan layanan = 1 - ${fmt((1 - a) ** 2, 6)} = ${fmt(avail, 6)} atau ${fmt(avail * 100, 4)}%.`,
        };
      },
      (r) => {
        const od = pick(r, [400, 600, 800]);
        const savePct = pick(r, [30, 40, 45]);
        const reserved = od * (1 - savePct / 100);
        return {
          question: `Biaya on-demand sebuah server adalah ${od} USD per bulan. Dengan reserved instance, biaya turun ${savePct}%. Berapa biaya bulanan reserved instance tersebut?`,
          correct: `${fmt(reserved, 2)} USD`,
          distractors: [`${fmt(od, 2)} USD`, `${fmt(od - reserved, 2)} USD`, `${fmt(reserved / 2, 2)} USD`, `${fmt(reserved * 2, 2)} USD`],
          explanation: `Penghematan = ${savePct}% x ${od} = ${fmt(od - reserved, 2)} USD, sehingga biaya reserved = ${od} - ${fmt(od - reserved, 2)} = ${fmt(reserved, 2)} USD.`,
        };
      },
      (r) => {
        const per = pick(r, [50, 100, 200]);
        const inst = pick(r, [4, 6, 8, 10]);
        const total = per * inst;
        return {
          question: `Satu instance server web mampu melayani ${per} permintaan per detik. Jika dijalankan ${inst} instance, berapa throughput total sistem?`,
          correct: `${fmtInt(total)} permintaan/detik`,
          distractors: [`${fmtInt(per + inst)} permintaan/detik`, `${fmtInt(total / 2)} permintaan/detik`, `${fmtInt(per * 2)} permintaan/detik`, `${fmtInt(inst * 10)} permintaan/detik`],
          explanation: `Throughput total = ${per} permintaan/detik x ${inst} instance = ${fmtInt(total)} permintaan/detik.`,
        };
      },
    ],
  },
  {
    topic: "penyimpanan-disk",
    titleTopic: "Penyimpanan disk dan RAID",
    prefix: "soal-komputer-penyimpanan-disk",
    tags: ["raid", "disk", "iops"],
    variants: [
      (r) => {
        const n = pick(r, [3, 4, 5, 6]);
        const size = pick(r, [1, 2, 4, 8]);
        const cap = (n - 1) * size;
        return {
          question: `RAID 5 dibangun dari ${n} disk berkapasitas ${size} TB setiap disk. Satu disk dipakai untuk paritas. Berapa kapasitas efektifnya?`,
          correct: `${fmtInt(cap)} TB`,
          distractors: [`${fmtInt(n * size)} TB`, `${fmtInt((n - 2) * size)} TB`, `${fmtInt(cap * 2)} TB`, `${fmt(cap / 2, 1)} TB`, `${fmtInt(size + 1)} TB`],
          explanation: `RAID 5 menyisihkan kapasitas satu disk untuk paritas, sehingga kapasitas efektif = (${n} - 1) x ${size} = ${fmtInt(cap)} TB.`,
        };
      },
      (r) => {
        const n = pick(r, [2, 4, 6]);
        const size = pick(r, [1, 2, 4]);
        const cap = (n / 2) * size;
        return {
          question: `RAID 1 (mirroring) menggunakan ${n} disk berkapasitas ${size} TB per disk. Berapa kapasitas efektif yang dapat dipakai?`,
          correct: `${fmtInt(cap)} TB`,
          distractors: [`${fmtInt(n * size)} TB`, `${fmtInt(cap * 2)} TB`, `${fmt(cap / 2, 1)} TB`, `${fmtInt(cap + size / 2)} TB`, `${fmtInt(size * 3)} TB`],
          explanation: `RAID 1 mencerminkan setiap disk ke pasangannya, sehingga kapasitas efektif = (${n} / 2) x ${size} = ${fmtInt(cap)} TB.`,
        };
      },
      (r) => {
        const n = pick(r, [2, 3, 4, 6]);
        const size = pick(r, [1, 2, 4]);
        const cap = n * size;
        return {
          question: `RAID 0 (striping) menggabungkan ${n} disk berkapasitas ${size} TB per disk tanpa redundansi. Berapa kapasitas efektifnya?`,
          correct: `${fmtInt(cap)} TB`,
          distractors: [`${fmtInt((n - 1) * size)} TB`, `${fmtInt(cap * 2)} TB`, `${fmtInt(cap / 2)} TB`, `${fmtInt(cap + size)} TB`, `${fmtInt(size * 3)} TB`],
          explanation: `RAID 0 memakai seluruh kapasitas semua disk: ${n} x ${size} = ${fmtInt(cap)} TB.`,
        };
      },
      (r) => {
        const seek = pick(r, [4, 6, 8, 10]);
        const rot = pick(r, [2, 3, 4, 5]);
        const transfer = pick(r, [1, 2, 3]);
        const total = seek + rot + transfer;
        return {
          question: `Sebuah operasi baca disk membutuhkan waktu seek ${seek} ms, rotational latency ${rot} ms, dan transfer ${transfer} ms. Berapa total waktu aksesnya?`,
          correct: `${total} ms`,
          distractors: [`${seek + rot} ms`, `${total * 2} ms`, `${total / 2} ms`, `${transfer} ms`],
          explanation: `Total waktu akses = seek + rotational latency + transfer = ${seek} + ${rot} + ${transfer} = ${total} ms.`,
        };
      },
      (r) => {
        const rpm = pick(r, [5400, 7200, 10000, 15000]);
        const lat = 30000 / rpm;
        return {
          question: `Hard disk berputar pada ${fmtInt(rpm)} RPM. Berapa rotational latency rata-ratanya (setengah waktu satu putaran)?`,
          correct: `${fmt(lat, 2)} ms`,
          distractors: [`${fmt(60000 / rpm, 2)} ms`, `${fmt(lat * 2, 2)} ms`, `${fmt(rpm / 1000, 2)} ms`, `${fmt(lat / 2, 2)} ms`],
          explanation: `Satu putaran = 60 / ${fmtInt(rpm)} detik = ${fmt(60000 / rpm, 2)} ms. Rata-rata setengah putaran = ${fmt(lat, 2)} ms.`,
        };
      },
      (r) => {
        const size = pick(r, [10, 20, 50, 100]);
        const rate = pick(r, [100, 150, 200, 500]);
        const time = size / rate;
        return {
          question: `Berkas berukuran ${size} MB ditransfer dari disk dengan kecepatan transfer berkelanjutan ${rate} MB/detik. Berapa waktu transfernya?`,
          correct: `${fmt(time, 3)} detik`,
          distractors: [`${fmt((size * 8) / rate, 3)} detik`, `${fmt(size * rate, 1)} detik`, `${fmt(time * 2, 3)} detik`, `${fmt(time / 2, 3)} detik`],
          explanation: `Waktu transfer = ukuran / kecepatan = ${size} MB / ${rate} MB/detik = ${fmt(time, 3)} detik.`,
        };
      },
      (r) => {
        const access = pick(r, [0.1, 0.2, 0.25, 0.5]);
        const iops = 1000 / access;
        return {
          question: `Waktu akses rata-rata sebuah SSD adalah ${access} ms. Berapa IOPS (operasi I/O per detik) maksimumnya?`,
          correct: `${fmtInt(iops)} IOPS`,
          distractors: [`${fmtInt(access * 1000)} IOPS`, `${fmtInt(iops / 2)} IOPS`, `${fmtInt(iops * 2)} IOPS`, `${fmtInt(iops * 10)} IOPS`],
          explanation: `IOPS = 1 / waktu akses (detik) = 1000 / ${access} = ${fmtInt(iops)} operasi per detik.`,
        };
      },
      (r) => {
        const n = pick(r, [4, 5, 6, 8]);
        const size = pick(r, [1, 2, 4, 8]);
        const cap = (n - 2) * size;
        return {
          question: `RAID 6 dibangun dari ${n} disk berkapasitas ${size} TB per disk. RAID 6 menyimpan dua blok paritas. Berapa kapasitas efektifnya?`,
          correct: `${fmtInt(cap)} TB`,
          distractors: [`${fmtInt((n - 1) * size)} TB`, `${fmtInt(n * size)} TB`, `${fmtInt((n - 3) * size)} TB`, `${fmtInt(cap * 2)} TB`, `${fmtInt(size * 3)} TB`],
          explanation: `RAID 6 menyisihkan kapasitas dua disk untuk paritas, sehingga kapasitas efektif = (${n} - 2) x ${size} = ${fmtInt(cap)} TB.`,
        };
      },
      (r) => {
        const size = pick(r, [10, 20, 50]);
        const price = pick(r, [50, 80, 100]);
        const cost = size * price;
        return {
          question: `Penyedia cloud mengenakan biaya ${fmtInt(price)} USD per TB penyimpanan per bulan. Berapa biaya bulanan untuk ${fmtInt(size)} TB?`,
          correct: `${fmtInt(cost)} USD`,
          distractors: [`${fmtInt(size + price)} USD`, `${fmtInt(cost / 2)} USD`, `${fmtInt(price)} USD`, `${fmtInt(cost * 2)} USD`],
          explanation: `Biaya = ${fmtInt(size)} TB x ${fmtInt(price)} USD/TB = ${fmtInt(cost)} USD per bulan.`,
        };
      },
      (r) => {
        const n = pick(r, [3, 4, 5, 6]);
        const eff = ((n - 1) / n) * 100;
        return {
          question: `RAID 5 dibangun dari ${n} disk dengan ukuran identik. Berapa persen kapasitas mentah yang dapat dipakai sebagai kapasitas efektif?`,
          correct: pct(eff, 2),
          distractors: [pct((n / (n - 1)) * 100, 2), pct(((n - 2) / n) * 100, 2), pct(eff / 2, 2), pct(100 / n, 2)],
          explanation: `Dari ${n} disk, ${n - 1} disk dipakai untuk data dan satu untuk paritas. Efisiensi = (${n} - 1) / ${n} x 100% = ${pct(eff, 2)}.`,
        };
      },
    ],
  },
  // __END_TOPICS__
];

const DIFFICULTY_BY_INDEX: ProblemDifficulty[] = [
  "mudah", "mudah", "mudah",
  "sedang", "sedang", "sedang", "sedang",
  "sulit", "sulit", "sulit",
];

export function generate(): ProblemSeed[] {
  const out: ProblemSeed[] = [];
  for (const def of TOPICS) {
    if (def.variants.length !== 10) {
      throw new Error(`${def.topic}: harus tepat 10 varian, ditemukan ${def.variants.length}.`);
    }
    def.variants.forEach((variant, i) => {
      const index = i + 1;
      const r = rngFor(`${def.prefix}-${index}`);
      const v = variant(r);
      out.push(
        buildProblem({
          prefix: def.prefix,
          index,
          category: "komputer",
          topic: def.topic,
          titleTopic: def.titleTopic,
          difficulty: DIFFICULTY_BY_INDEX[i],
          tags: def.tags,
          question: v.question,
          correct: v.correct,
          distractors: v.distractors,
          explanation: v.explanation,
        }),
      );
    });
  }
  return out;
}
