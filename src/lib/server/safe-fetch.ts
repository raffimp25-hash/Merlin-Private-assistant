import "server-only";
import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";

const MAX_BYTES = 262_144;
const TIMEOUT_MS = 4000;
const MAX_REDIRECTS = 3;
const ALLOWED_CONTENT = /^(text\/html|application\/xhtml\+xml)/i;

function v4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = ((n << 8) | v) >>> 0;
  }
  return n;
}

function isBlockedV4Int(n: number): boolean {
  const a = (n >>> 24) & 255;
  const b = (n >>> 16) & 255;
  const c = (n >>> 8) & 255;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // private
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
  if (a === 127) return true; // loopback
  if (a === 169 && b === 254) return true; // link-local + cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 0 && c === 0) return true; // IETF protocol assignments
  if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1
  if (a === 192 && b === 168) return true; // private
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // multicast + reserved + broadcast
  return false;
}

function expandIPv6(input: string): number[] | null {
  let ip = input.toLowerCase().split("%")[0];
  if (ip.includes(".")) {
    // embedded IPv4 (e.g. ::ffff:127.0.0.1)
    const lastColon = ip.lastIndexOf(":");
    const v4 = v4ToInt(ip.slice(lastColon + 1));
    if (v4 === null) return null;
    const hi = (v4 >>> 16).toString(16);
    const lo = (v4 & 0xffff).toString(16);
    ip = ip.slice(0, lastColon + 1) + hi + ":" + lo;
  }
  const halves = ip.split("::");
  if (halves.length > 2) return null;
  const parse = (s: string) => (s ? s.split(":").filter((x) => x.length > 0) : []);
  const head = parse(halves[0]);
  const tail = halves.length === 2 ? parse(halves[1]) : [];
  if (halves.length === 1 && head.length !== 8) return null;
  const fill = 8 - head.length - tail.length;
  if (fill < 0) return null;
  const groups = [...head, ...Array(fill).fill("0"), ...tail].map((g) => parseInt(g, 16));
  if (groups.length !== 8 || groups.some((g) => Number.isNaN(g) || g < 0 || g > 0xffff)) return null;
  return groups;
}

function isBlockedIPv6(ip: string): boolean {
  const g = expandIPv6(ip);
  if (!g) return true;
  const [g0, g1, g2, g3, g4, g5, g6, g7] = g;
  if (g.every((x) => x === 0)) return true; // ::
  if (g.every((x, i) => (i === 7 ? x === 1 : x === 0))) return true; // ::1
  // IPv4-mapped ::ffff:0:0/96 and IPv4-compatible ::/96
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && (g5 === 0xffff || g5 === 0)) {
    const v4 = ((g6 << 16) | g7) >>> 0;
    if (isBlockedV4Int(v4)) return true;
  }
  if ((g0 & 0xfe00) === 0xfc00) return true; // ULA fc00::/7
  if ((g0 & 0xffc0) === 0xfe80) return true; // link-local
  if ((g0 & 0xff00) === 0xff00) return true; // multicast
  if (g0 === 0x2001 && g1 === 0x0db8) return true; // documentation
  if (g0 === 0x0064 && g1 === 0xff9b) return true; // NAT64
  if (g0 === 0x0100 && g1 === 0 && g2 === 0 && g3 === 0) return true; // discard-only
  return false;
}

export function isBlockedIp(ip: string): boolean {
  const v = ip.trim();
  const fam = net.isIP(v);
  if (fam === 4) {
    const n = v4ToInt(v);
    return n === null ? true : isBlockedV4Int(n);
  }
  if (fam === 6) return isBlockedIPv6(v);
  return true;
}

export type SafeFetchResult = { ok: true; html: string; finalUrl: string } | { ok: false; reason: string };

interface ParsedTarget {
  url: URL;
  ip: string;
  family: number;
}

async function resolveTarget(raw: string): Promise<{ ok: true; target: ParsedTarget } | { ok: false; reason: string }> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, reason: "INVALID_URL" };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return { ok: false, reason: "SCHEME" };
  if (url.username || url.password) return { ok: false, reason: "CREDENTIALS" };
  if (url.port && url.port !== "80" && url.port !== "443") return { ok: false, reason: "PORT" };
  if (url.port === "80" && url.protocol === "https:") return { ok: false, reason: "PORT" };
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host) return { ok: false, reason: "HOST" };
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return { ok: false, reason: "LOCAL_HOST" };
  }
  if (net.isIP(host)) {
    // WHATWG URL normalizes octal/hex/decimal IPv4 literals to dotted form.
    if (isBlockedIp(host)) return { ok: false, reason: "BLOCKED_IP" };
    return { ok: true, target: { url, ip: host, family: net.isIP(host) } };
  }
  let addrs: { address: string; family: number }[];
  try {
    addrs = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    return { ok: false, reason: "DNS" };
  }
  if (!addrs.length) return { ok: false, reason: "DNS" };
  if (addrs.some((a) => isBlockedIp(a.address))) return { ok: false, reason: "BLOCKED_IP" };
  return { ok: true, target: { url, ip: addrs[0].address, family: addrs[0].family } };
}

function requestOnce(target: ParsedTarget, redirectsLeft: number): Promise<SafeFetchResult> {
  return new Promise((resolve) => {
    const { url, ip, family } = target;
    const mod = url.protocol === "https:" ? https : http;
    let settled = false;
    const finish = (r: SafeFetchResult) => {
      if (!settled) {
        settled = true;
        resolve(r);
      }
    };
    const req = mod.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || (url.protocol === "https:" ? 443 : 80),
        path: url.pathname + url.search,
        method: "GET",
        headers: {
          Host: url.host,
          "User-Agent": "MerlinBot/1.0 (personal link preview)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
          "Accept-Encoding": "identity",
          Connection: "close",
        },
        // Pin the validated IP: Node connects to this address while Host/SNI
        // and certificate validation still use the original hostname.
        lookup: ((_hostname: string, options: unknown, cb: (...args: unknown[]) => void) => {
          if (options && typeof options === "object" && (options as { all?: boolean }).all) {
            cb(null, [{ address: ip, family }]);
          } else {
            cb(null, ip, family);
          }
        }) as never,
        servername: url.protocol === "https:" ? url.hostname : undefined,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          if (redirectsLeft <= 0) {
            finish({ ok: false, reason: "TOO_MANY_REDIRECTS" });
            return;
          }
          let nextUrl: string;
          try {
            nextUrl = new URL(res.headers.location, url).toString();
          } catch {
            finish({ ok: false, reason: "BAD_REDIRECT" });
            return;
          }
          resolveTarget(nextUrl).then((next) => {
            if (!next.ok) {
              finish({ ok: false, reason: next.reason });
              return;
            }
            requestOnce(next.target, redirectsLeft - 1).then(finish);
          });
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          finish({ ok: false, reason: `HTTP_${status}` });
          return;
        }
        const ct = String(res.headers["content-type"] || "");
        if (!ALLOWED_CONTENT.test(ct)) {
          res.resume();
          finish({ ok: false, reason: "CONTENT_TYPE" });
          return;
        }
        const chunks: Buffer[] = [];
        let total = 0;
        res.on("data", (chunk: Buffer) => {
          total += chunk.length;
          if (total > MAX_BYTES) {
            req.destroy();
            finish({ ok: false, reason: "TOO_LARGE" });
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          finish({ ok: true, html: Buffer.concat(chunks).toString("utf8"), finalUrl: url.toString() });
        });
        res.on("error", () => finish({ ok: false, reason: "STREAM" }));
      },
    );
    req.setTimeout(TIMEOUT_MS, () => {
      req.destroy();
      finish({ ok: false, reason: "TIMEOUT" });
    });
    req.on("error", () => finish({ ok: false, reason: "NETWORK" }));
    req.end();
  });
}

/** Fetches an HTML page with SSRF protections (validated + pinned IP, manual redirects, byte cap). */
export async function safeFetchHtml(rawUrl: string): Promise<SafeFetchResult> {
  const resolved = await resolveTarget(rawUrl);
  if (!resolved.ok) return resolved;
  return requestOnce(resolved.target, MAX_REDIRECTS);
}

export interface LinkPreview {
  title: string | null;
  description: string | null;
  siteName: string | null;
}

function decodeEntities(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)));
}

function metaContent(html: string, keys: string[]): string | null {
  for (const key of keys) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*>`,
      "i",
    );
    const tag = html.match(re)?.[0];
    if (!tag) continue;
    const content = tag.match(/content=["']([^"']*)["']/i)?.[1];
    if (content && content.trim()) return decodeEntities(content.trim()).slice(0, 300);
  }
  return null;
}

export function parseLinkPreview(html: string): LinkPreview {
  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const ogTitle = metaContent(html, ["og:title", "twitter:title"]);
  const description =
    metaContent(html, ["og:description", "twitter:description", "description"]) ?? null;
  const siteName = metaContent(html, ["og:site_name"]) ?? null;
  const title = ogTitle ?? (titleTag ? decodeEntities(titleTag.replace(/\s+/g, " ").trim()).slice(0, 300) : null);
  return { title, description, siteName };
}
