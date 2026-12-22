/**
 * Verifies that every external source_url in content/pustaka is reachable.
 * Usage: npm run verify:sources [-- --only-fail] [-- --type=thesis_ref] [-- --timeout=20]
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ quiet: true });
import { loadContent, type ContentItem } from "./lib/pustaka";

interface CheckResult {
  slug: string;
  type: string;
  url: string;
  status: number | null;
  contentType: string | null;
  finalUrl: string | null;
  error: string | null;
  ms: number;
}

async function checkUrlOnce(url: string, timeoutMs: number): Promise<Omit<CheckResult, "slug" | "type" | "url">> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; MerlinSourceCheck/1.0; +https://github.com/)",
        accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "accept-language": "id-ID,id;q=0.9,en;q=0.8",
      },
    });
    // Some servers reject GET with range or are slow; retry once with HEAD only when 405/403.
    if (res.status === 405 || res.status === 403) {
      const headController = new AbortController();
      const headTimer = setTimeout(() => headController.abort(), timeoutMs);
      try {
        res = await fetch(url, {
          method: "HEAD",
          redirect: "follow",
          signal: headController.signal,
          headers: { "user-agent": "Mozilla/5.0 (compatible; MerlinSourceCheck/1.0)" },
        });
      } finally {
        clearTimeout(headTimer);
      }
    }
    // Drain/cancel the body so the connection can be reused and sockets are freed.
    await res.body?.cancel().catch(() => undefined);
    return {
      status: res.status,
      contentType: (res.headers.get("content-type") ?? "").split(";")[0].trim() || null,
      finalUrl: res.url || null,
      error: null,
      ms: Date.now() - started,
    };
  } catch (e) {
    return {
      status: null,
      contentType: null,
      finalUrl: null,
      error: e instanceof Error ? (e.name === "AbortError" ? `timeout ${timeoutMs}ms` : e.message) : String(e),
      ms: Date.now() - started,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Network-level failures (TLS resets, transient DNS, timeouts) are retried; HTTP statuses are not. */
async function checkUrl(url: string, timeoutMs: number): Promise<Omit<CheckResult, "slug" | "type" | "url">> {
  let last = await checkUrlOnce(url, timeoutMs);
  for (let attempt = 1; attempt <= 2 && last.status == null; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
    const next = await checkUrlOnce(url, timeoutMs);
    last = { ...next, ms: last.ms + next.ms };
  }
  return last;
}

async function pool<T, R>(items: T[], concurrency: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function run() {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await worker(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return results;
}

async function main() {
  const onlyFail = process.argv.includes("--only-fail");
  const typeArg = process.argv.find((a) => a.startsWith("--type="))?.slice("--type=".length);
  const timeoutArg = process.argv.find((a) => a.startsWith("--timeout="))?.slice("--timeout=".length);
  const timeoutMs = Math.max(5, Number(timeoutArg ?? process.env.VERIFY_SOURCES_TIMEOUT ?? 25) || 25) * 1000;

  const { items, loadErrors } = loadContent();
  if (loadErrors.length) {
    for (const e of loadErrors) console.error(`ERROR ${e.file}: ${e.message}`);
    process.exit(1);
  }
  const targets = items.filter((it): it is ContentItem & { source_url: string } => {
    if (!it.source_url) return false;
    if (typeArg && it.type !== typeArg) return false;
    return true;
  });
  const uniqueUrls = new Map<string, ContentItem[]>();
  for (const it of targets) {
    const list = uniqueUrls.get(it.source_url) ?? [];
    list.push(it);
    uniqueUrls.set(it.source_url, list);
  }
  console.log(`Memeriksa ${uniqueUrls.size} URL unik dari ${targets.length} item…\n`);

  const urlList = [...uniqueUrls.keys()];
  const results = await pool(urlList, 4, async (url): Promise<CheckResult> => {
    const r = await checkUrl(url, timeoutMs);
    const first = uniqueUrls.get(url)![0];
    return { slug: first.slug, type: first.type, url, ...r };
  });

  const ok = results.filter((r) => r.status != null && r.status >= 200 && r.status < 400);
  const bad = results.filter((r) => !ok.includes(r));
  const shown = onlyFail ? bad : results;
  for (const r of shown) {
    const mark = ok.includes(r) ? "OK  " : "FAIL";
    console.log(`${mark} ${String(r.status ?? "---").padEnd(3)} ${r.type.padEnd(11)} ${r.slug}  (${r.ms}ms)${r.error ? ` ${r.error}` : ""}`);
    if (!ok.includes(r) && r.finalUrl && r.finalUrl !== r.url) console.log(`     → ${r.finalUrl}`);
    void r.url;
  }

  for (const r of bad) {
    console.log(`\nGAGAL: ${r.url}\n  ${r.error ?? `HTTP ${r.status}`}${r.finalUrl ? ` → ${r.finalUrl}` : ""}`);
  }
  console.log(`\nSelesai: ${ok.length} OK, ${bad.length} gagal dari ${results.length} URL.`);
  if (bad.length) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
