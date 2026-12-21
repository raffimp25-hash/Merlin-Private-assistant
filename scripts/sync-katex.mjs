// Copies KaTeX CSS + woff2 fonts into public/katex so the service worker can
// precache them at stable URLs (/katex/fonts/*.woff2). Strips woff/ttf
// fallbacks from the CSS to avoid 404s.
import { mkdir, readFile, readdir, writeFile, copyFile, rm } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const srcDir = path.join(root, "node_modules", "katex", "dist");
const outDir = path.join(root, "public", "katex");
const fontsOut = path.join(outDir, "fonts");

await rm(outDir, { recursive: true, force: true });
await mkdir(fontsOut, { recursive: true });

const cssRaw = await readFile(path.join(srcDir, "katex.min.css"), "utf8");
const css = cssRaw.replace(/src:([^;}]+)/g, (_m, body) => {
  const urls = [...body.matchAll(/url\((?:["']?)(?:fonts\/)?([^)"']+\.woff2)(?:["']?)\)/g)].map(
    (m) => `url(/katex/fonts/${m[1]}) format("woff2")`,
  );
  return `src:${urls.join(",")}`;
});
await writeFile(path.join(outDir, "katex.min.css"), css, "utf8");

const fonts = (await readdir(path.join(srcDir, "fonts"))).filter((f) => f.endsWith(".woff2")).sort();
for (const f of fonts) {
  await copyFile(path.join(srcDir, "fonts", f), path.join(fontsOut, f));
}
await writeFile(
  path.join(outDir, "manifest.json"),
  JSON.stringify(
    {
      version: JSON.parse(await readFile(path.join(root, "node_modules", "katex", "package.json"), "utf8")).version,
      css: "/katex/katex.min.css",
      fonts: fonts.map((f) => `/katex/fonts/${f}`),
    },
    null,
    2,
  ),
);

// Sanity check: no stale woff/ttf references remain.
const leftover = css.match(/\.woff\)|\.ttf\)/g);
if (leftover) {
  console.error("sync-katex: leftover non-woff2 references", leftover);
  process.exit(1);
}
console.log(`sync-katex: ${fonts.length} woff2 fonts + CSS written to public/katex`);
