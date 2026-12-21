/**
 * Bank soal kategori "jaringan" — 12 topik x 10 varian = 120 soal.
 *
 * Semua jawaban dihitung dari parameter yang dibangkitkan deterministik
 * melalui rngFor(), sehingga hasil generate selalu identik.
 */
import { buildProblem, randInt, pick, rngFor, fmt, fmtInt } from "./problem-kit";
import type { ProblemDifficulty, ProblemSeed } from "./problem-kit";

interface VariantResult {
  question: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

type Variant = (r: () => number, i: number) => VariantResult;

interface TopicDef {
  topic: string;
  titleTopic: string;
  prefix: string;
  tags: string[];
  variants: Variant[];
}

const DIFFICULTY_BY_INDEX: ProblemDifficulty[] = [
  "mudah", "mudah", "mudah", "sedang", "sedang",
  "sedang", "sedang", "sedang", "sulit", "sulit",
];

const normOpt = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Saring agar pengecoh unik dan tidak menyamai jawaban benar (maksimal 4). */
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

const ten = (fn: Variant): Variant[] => Array.from({ length: 10 }, (_, i) => (r: () => number) => fn(r, i));

function maskDotted(p: number): string {
  const m = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  return [24, 16, 8, 0].map((sh) => (m >>> sh) & 255).join(".");
}

const TOPICS: TopicDef[] = [
  {
    topic: "subnetting-ipv4",
    titleTopic: "Jumlah host layak pakai subnet IPv4",
    prefix: "soal-jaringan-subnetting-ipv4",
    tags: ["ipv4", "subnetting", "cidr"],
    variants: ten((r) => {
      const p = pick(r, [24, 25, 26, 27, 28, 29, 30]);
      const a = randInt(r, 1, 222);
      const b = randInt(r, 0, 255);
      const h = 32 - p;
      const usable = 2 ** h - 2;
      const net = `${a}.${b}.${randInt(r, 0, 255)}.0/${p}`;
      return {
        question:
          `Subnet ${net} memiliki panjang prefix /${p}. Berapa jumlah alamat IP host yang dapat dipakai ` +
          `(tidak termasuk alamat network dan broadcast)?`,
        correct: fmtInt(usable),
        distractors: dist(String(fmtInt(usable)), [
          fmtInt(usable + 2),
          fmtInt(Math.max(0, usable - 2)),
          fmtInt(2 ** h),
          fmtInt(usable * 2),
          fmtInt(usable + 4),
          fmtInt(Math.max(1, Math.floor(usable / 2))),
        ]),
        explanation:
          `Jumlah bit host adalah 32 - ${p} = ${h} bit, sehingga total alamat dalam subnet 2^${h} = ${fmtInt(2 ** h)}. ` +
          `Dua alamat selalu dipakai untuk network dan broadcast, jadi host layak pakai = 2^${h} - 2 = ${fmtInt(usable)}.`,
      };
    }),
  },
  {
    topic: "jumlah-subnet-cidr",
    titleTopic: "Jumlah subnet hasil pembagian blok CIDR",
    prefix: "soal-jaringan-jumlah-subnet-cidr",
    tags: ["cidr", "subnetting", "ipv4"],
    variants: ten((r) => {
      const pairs: Array<[number, string]> = [
        [8, "10.0.0.0/8"],
        [12, "172.16.0.0/12"],
        [16, "172.16.0.0/16"],
        [20, "192.168.0.0/20"],
      ];
      const [p0, base] = pick(r, pairs);
      const delta = pick(r, [1, 2, 3, 4, 5, 6]);
      const p = p0 + delta;
      const count = 2 ** delta;
      return {
        question:
          `Sebuah blok alamat ${base} dibagi rata menjadi subnet berukuran /${p}. ` +
          `Berapa banyak subnet /${p} yang terbentuk?`,
        correct: fmtInt(count),
        distractors: dist(String(fmtInt(count)), [
          fmtInt(2 ** (delta - 1)),
          fmtInt(2 ** (delta + 1)),
          fmtInt(count - 1),
          fmtInt(count + 1),
          fmtInt(delta * 2),
          fmtInt(p),
        ]),
        explanation:
          `Selisih panjang prefix adalah ${p} - ${p0} = ${delta} bit yang dipinjam untuk nomor subnet. ` +
          `Banyak subnet = 2^${delta} = ${fmtInt(count)} subnet /${p}.`,
      };
    }),
  },
  {
    topic: "vlsm-prefix",
    titleTopic: "Prefix VLSM paling efisien untuk kebutuhan host",
    prefix: "soal-jaringan-vlsm-prefix",
    tags: ["vlsm", "subnetting", "cidr"],
    variants: ten((r) => {
      const need = pick(r, [100, 60, 50, 30, 25, 12, 10, 6, 5, 2]);
      const k = Math.ceil(Math.log2(need + 2));
      const p = 32 - k;
      const parent = `192.168.${randInt(r, 10, 250)}.0/24`;
      const maxUsable = 2 ** k - 2;
      return {
        question:
          `Sebuah departemen membutuhkan ${need} alamat host. Dari blok induk ${parent}, panjang prefix ` +
          `paling panjang (paling efisien) yang masih mencukupi kebutuhan host tersebut adalah ...`,
        correct: `/${p}`,
        distractors: dist(`/${p}`, [
          `/${p - 1}`,
          `/${p + 1}`,
          `/${p - 2}`,
          `/${p + 2}`,
          `/${p - 3}`,
        ]),
        explanation:
          `Tambahkan dua alamat untuk network dan broadcast: ${need} + 2 = ${need + 2}. ` +
          `Cari pangkat 2 terkecil yang mencukupi, yaitu 2^${k} = ${2 ** k}. Maka bit host = ${k} dan ` +
          `prefix = 32 - ${k} = /${p} (menyediakan ${maxUsable} host layak pakai).`,
      };
    }),
  },
  {
    topic: "ipv6-alamat",
    titleTopic: "Jumlah subnet IPv6 dari blok prefix",
    prefix: "soal-jaringan-ipv6-alamat",
    tags: ["ipv6", "subnetting", "prefix"],
    variants: ten((r) => {
      const combos: Array<[number, number]> = [
        [48, 64], [40, 64], [32, 64], [48, 56], [40, 56],
        [32, 56], [48, 52], [40, 48], [32, 48], [56, 64],
      ];
      const [p0, p1] = pick(r, combos);
      const delta = p1 - p0;
      const count = 2 ** delta;
      const hextet = randInt(r, 1, 0xfff).toString(16);
      return {
        question:
          `Blok alamat IPv6 2001:db8:${hextet}::/${p0} akan dibagi rata menjadi subnet berukuran /${p1}. ` +
          `Berapa banyak subnet /${p1} yang dapat dibentuk?`,
        correct: fmtInt(count),
        distractors: dist(String(fmtInt(count)), [
          fmtInt(2 ** (delta - 1)),
          fmtInt(2 ** (delta + 1)),
          fmtInt(count - 1),
          fmtInt(count + 1),
          fmtInt(delta),
          fmtInt(count / 4),
        ]),
        explanation:
          `Bit subnet ID yang tersedia adalah ${p1} - ${p0} = ${delta} bit. ` +
          `Banyak subnet = 2^${delta} = ${fmtInt(count)} subnet /${p1}.`,
      };
    }),
  },
  {
    topic: "konversi-biner-ip",
    titleTopic: "Konversi oktet IP dan subnet mask",
    prefix: "soal-jaringan-konversi-biner-ip",
    tags: ["biner", "ipv4", "subnet-mask"],
    variants: ten((r, i) => {
      const mode = i % 3;
      if (mode === 0) {
        const n = randInt(r, 65, 250);
        const bin = n.toString(2).padStart(8, "0");
        return {
          question: `Oktet alamat IPv4 bernilai desimal ${n}. Representasi biner 8 bit dari oktet tersebut adalah ...`,
          correct: bin,
          distractors: dist(bin, [
            (n + 1).toString(2).padStart(8, "0"),
            (n - 1).toString(2).padStart(8, "0"),
            (n ^ 1).toString(2).padStart(8, "0"),
            (n ^ 16).toString(2).padStart(8, "0"),
            (n ^ 32).toString(2).padStart(8, "0"),
            n.toString(2).padStart(8, "0").split("").reverse().join(""),
          ]),
          explanation:
            `Nilai tempat biner 8 bit dari kiri ke kanan adalah 128, 64, 32, 16, 8, 4, 2, 1. ` +
            `Kurangi ${n} dengan bobot terbesar yang masih muat secara berurutan hingga sisa 0, lalu tandai bit yang dipakai dengan 1. ` +
            `Hasilnya ${bin}, yang jika dijumlahkan bobot bit 1-nya kembali bernilai ${n}.`,
        };
      }
      if (mode === 1) {
        const n = randInt(r, 65, 240);
        const bin = n.toString(2).padStart(8, "0");
        const rev = bin.split("").reverse().join("");
        return {
          question: `Oktet alamat IPv4 ditulis dalam biner 8 bit sebagai ${bin}. Nilai desimal oktet tersebut adalah ...`,
          correct: String(n),
          distractors: dist(String(n), [
            String(n + 1),
            String(n - 1),
            String(n + 2),
            String(n - 4),
            String(parseInt(rev, 2)),
            String(n + 16),
          ]),
          explanation:
            `Kalikan setiap bit dengan bobot posisinya (128, 64, 32, 16, 8, 4, 2, 1) lalu jumlahkan. ` +
            `Untuk ${bin} hasil penjumlahannya adalah ${n}, sehingga oktet tersebut bernilai desimal ${n}.`,
        };
      }
      const p = pick(r, [25, 26, 27, 28, 29, 30]);
      const dotted = maskDotted(p);
      return {
        question: `Notasi prefix CIDR /${p} ekuivalen dengan subnet mask bertitik desimal ...`,
        correct: dotted,
        distractors: dist(dotted, [
          maskDotted(p - 1),
          maskDotted(p + 1),
          maskDotted(p + 2),
          maskDotted(Math.max(24, p - 2)),
          "255.255.255.255",
          "255.255.255.0",
        ]),
        explanation:
          `Prefix /${p} berarti ${p} bit pertama bernilai 1 dan ${32 - p} bit sisanya 0. ` +
          `Kelompokkan 32 bit tersebut per 8 bit: ${dotted}.`,
      };
    }),
  },
  {
    topic: "enkapsulasi-osi",
    titleTopic: "Ukuran bingkai hasil enkapsulasi TCP/IP",
    prefix: "soal-jaringan-enkapsulasi-osi",
    tags: ["osi", "tcp-ip", "enkapsulasi"],
    variants: ten((r) => {
      const payload = randInt(r, 420, 1380);
      const total = payload + 58;
      return {
        question:
          `Data aplikasi sebesar ${payload} byte dikirim melalui TCP di atas IPv4 dan Ethernet II tanpa opsi tambahan. ` +
          `Diketahui header TCP 20 byte, header IPv4 20 byte, header Ethernet 14 byte, dan FCS 4 byte. ` +
          `Berapa ukuran total bingkai Ethernet yang dikirim di kabel (tanpa preamble)?`,
        correct: `${total} byte`,
        distractors: dist(`${total} byte`, [
          `${payload + 40} byte`,
          `${payload + 54} byte`,
          `${payload + 38} byte`,
          `${payload + 34} byte`,
          `${payload + 78} byte`,
          `${payload + 18} byte`,
        ]),
        explanation:
          `Enkapsulasi menambahkan header TCP ${20}, header IP ${20}, header Ethernet ${14}, dan FCS ${4} byte. ` +
          `Total tambahan = 20 + 20 + 14 + 4 = 58 byte, sehingga ukuran bingkai = ${payload} + 58 = ${total} byte. ` +
          `Data ${payload} byte merupakan payload dari segmen TCP yang dibungkus ke dalam bingkai tersebut.`,
      };
    }),
  },
  {
    topic: "ttl-hop",
    titleTopic: "Nilai TTL setelah melewati router",
    prefix: "soal-jaringan-ttl-hop",
    tags: ["ttl", "icmp", "routing"],
    variants: ten((r) => {
      const ttl = pick(r, [64, 64, 128, 128, 255, 100]);
      const hops = randInt(r, 4, 24);
      const left = ttl - hops;
      return {
        question:
          `Sebuah paket IP dikirim dengan nilai TTL awal ${ttl}. Paket melewati ${hops} router sebelum tiba di tujuan ` +
          `(setiap router mengurangi TTL tepat 1). Berapa nilai TTL paket ketika diterima di tujuan?`,
        correct: String(left),
        distractors: dist(String(left), [
          String(left + 1),
          String(left - 1),
          String(left + 2),
          String(hops),
          String(ttl - 1),
          String(left - 2),
        ]),
        explanation:
          `Setiap router meneruskan paket sambil mengurangi field TTL sebesar 1. Setelah melewati ${hops} router, ` +
          `TTL tersisa = ${ttl} - ${hops} = ${left}. Jika TTL sempat mencapai 0, router akan membuang paket dan ` +
          `mengirim pesan ICMP Time Exceeded ke pengirim.`,
      };
    }),
  },
  {
    topic: "vlan-frame",
    titleTopic: "Ukuran bingkai Ethernet dengan tag VLAN 802.1Q",
    prefix: "soal-jaringan-vlan-frame",
    tags: ["ethernet", "vlan", "802-1q"],
    variants: ten((r) => {
      const payload = randInt(r, 400, 1400);
      const total = payload + 22;
      return {
        question:
          `Sebuah bingkai Ethernet II membawa payload ${payload} byte dan diberi tag VLAN 802.1Q berukuran 4 byte. ` +
          `Dengan header tujuan dan sumber 12 byte, field EtherType 2 byte, serta FCS 4 byte, berapa ukuran ` +
          `bingkai Ethernet bertag tersebut (tanpa preamble)?`,
        correct: `${total} byte`,
        distractors: dist(`${total} byte`, [
          `${payload + 18} byte`,
          `${payload + 26} byte`,
          `${payload + 14} byte`,
          `${payload + 8} byte`,
          `${payload + 30} byte`,
          `${payload + 4} byte`,
        ]),
        explanation:
          `Header Ethernet II = 12 byte alamat MAC + 2 byte EtherType = 14 byte. Tambahkan tag 802.1Q 4 byte dan FCS 4 byte, ` +
          `sehingga total overhead = 14 + 4 + 4 = 22 byte. Ukuran bingkai = ${payload} + 22 = ${total} byte.`,
      };
    }),
  },
  {
    topic: "ospf-cost",
    titleTopic: "Biaya OSPF antarmuka dari bandwidth",
    prefix: "soal-jaringan-ospf-cost",
    tags: ["ospf", "routing", "metrik"],
    variants: ten((r) => {
      const bw = pick(r, [10, 20, 25, 50, 100]);
      const cost = 100 / bw;
      return {
        question:
          `Sebuah router OSPF menggunakan reference bandwidth 100 Mbps. Antarmuka dengan bandwidth ${bw} Mbps ` +
          `memiliki nilai OSPF cost sebesar ...`,
        correct: fmtInt(cost),
        distractors: dist(String(fmtInt(cost)), [
          fmtInt(cost * 2),
          fmtInt(cost + 1),
          fmtInt(cost * 10),
          fmtInt(bw),
          fmtInt(Math.max(1, cost - 1)),
          fmtInt(cost * 4),
        ]),
        explanation:
          `Rumus metrik OSPF adalah cost = reference bandwidth / bandwidth antarmuka. Dengan nilai acuan 100 Mbps, ` +
          `cost = 100 / ${bw} = ${fmtInt(cost)}. Semakin kecil cost, semakin diutamakan jalur tersebut oleh OSPF.`,
      };
    }),
  },
  {
    topic: "waktu-transfer",
    titleTopic: "Perkiraan waktu transfer berkas",
    prefix: "soal-jaringan-waktu-transfer",
    tags: ["throughput", "bandwidth", "transfer"],
    variants: ten((r) => {
      const rate = pick(r, [8, 16, 24, 40, 48, 80, 96, 120]);
      const dur = randInt(r, 5, 20);
      const size = (rate * dur) / 8;
      return {
        question:
          `Sebuah berkas berukuran ${fmtInt(size)} MB diunduh melalui tautan berkecepatan ${rate} Mbps. ` +
          `Dengan asumsi throughput efektif sama dengan kecepatan tautan (1 byte = 8 bit), waktu unduh yang diperlukan adalah ...`,
        correct: `${dur} detik`,
        distractors: dist(`${dur} detik`, [
          `${dur * 8} detik`,
          `${fmtInt(dur / 2)} detik`,
          `${dur * 2} detik`,
          `${dur + 8} detik`,
          `${fmtInt(size)} detik`,
          `${fmtInt(dur / 4)} detik`,
        ]),
        explanation:
          `Ubah ukuran berkas ke bit: ${fmtInt(size)} MB = ${fmtInt(size)} x 8 = ${fmtInt(size * 8)} Mbit. ` +
          `Waktu transfer = ${fmtInt(size * 8)} Mbit / ${rate} Mbps = ${dur} detik.`,
      };
    }),
  },
  {
    topic: "tcp-bdp",
    titleTopic: "Bandwidth-delay product (BDP) jalur TCP",
    prefix: "soal-jaringan-tcp-bdp",
    tags: ["tcp", "bdp", "window"],
    variants: ten((r) => {
      const bw = pick(r, [8, 16, 24, 40, 80]);
      const rtt = pick(r, [20, 40, 50, 80, 100, 200]);
      const bdpBytes = bw * rtt * 125;
      return {
        question:
          `Sebuah jalur TCP memiliki bandwidth ${bw} Mbps dan round-trip time (RTT) ${rtt} ms. ` +
          `Berapa bandwidth-delay product (BDP) jalur tersebut dalam satuan byte?`,
        correct: `${fmtInt(bdpBytes)} byte`,
        distractors: dist(`${fmtInt(bdpBytes)} byte`, [
          `${fmtInt(bdpBytes * 2)} byte`,
          `${fmtInt(bdpBytes * 10)} byte`,
          `${fmtInt(Math.round(bdpBytes / 2))} byte`,
          `${fmtInt(bw * rtt)} byte`,
          `${fmtInt(bdpBytes * 8)} byte`,
          `${fmtInt(bw + rtt)} byte`,
        ]),
        explanation:
          `BDP = bandwidth x RTT. Samakan satuan: ${bw} Mbps = ${bw} x 10^6 bit/s dan ${rtt} ms = ${rtt / 1000} s. ` +
          `Maka BDP = ${bw * 1e6} x ${rtt / 1000} = ${bw * rtt * 1000} bit, lalu dibagi 8 = ${fmtInt(bdpBytes)} byte.`,
      };
    }),
  },
  {
    topic: "fragmentasi-mtu",
    titleTopic: "Jumlah fragmen IPv4 berdasarkan MTU",
    prefix: "soal-jaringan-fragmentasi-mtu",
    tags: ["mtu", "fragmentasi", "ipv4"],
    variants: ten((r) => {
      const n = randInt(r, 2, 5);
      const payload = 1480 * n - randInt(r, 50, 400);
      const mtuData = 1480;
      const frags = Math.ceil(payload / mtuData);
      return {
        question:
          `Sebuah router menerima paket IPv4 berukuran payload ${fmtInt(payload)} byte yang harus diteruskan lewat ` +
          `tautan ber-MTU 1500 byte (header IPv4 20 byte). Berapa jumlah fragmen IPv4 yang dihasilkan?`,
        correct: `${frags} fragmen`,
        distractors: dist(`${frags} fragmen`, [
          `${frags + 1} fragmen`,
          `${frags + 2} fragmen`,
          `${Math.max(1, frags - 1)} fragmen`,
          `${frags * 2} fragmen`,
          `${frags * 3} fragmen`,
          `${Math.ceil(payload / 1500)} fragmen`,
        ]),
        explanation:
          `MTU 1500 byte dikurangi header IPv4 20 byte menyisakan ${mtuData} byte data per fragmen. ` +
          `Jumlah fragmen = ceil(${fmtInt(payload)} / ${mtuData}) = ${frags} fragmen (pembagian: ${payload}/${mtuData} = ${fmt(payload / mtuData, 2)}).`,
      };
    }),
  },
];

export function generate(): ProblemSeed[] {
  const out: ProblemSeed[] = [];
  for (const def of TOPICS) {
    for (let i = 0; i < def.variants.length; i++) {
      const idx = i + 1;
      const draft = def.variants[i](rngFor(`${def.prefix}-${idx}`), idx);
      out.push(
        buildProblem({
          prefix: def.prefix,
          index: idx,
          category: "jaringan",
          topic: def.topic,
          titleTopic: def.titleTopic,
          difficulty: DIFFICULTY_BY_INDEX[i] ?? "sedang",
          tags: def.tags,
          ...draft,
        }),
      );
    }
  }
  return out;
}
