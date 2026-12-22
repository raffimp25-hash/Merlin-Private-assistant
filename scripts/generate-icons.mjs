// Generates the Merlin brand assets (warm violet squircle, book-M + star mark).
// Outputs to public/: favicon.svg, favicon.ico (16/32/48), apple-touch-icon.png,
// icon-192.png, icon-512.png, icon-512-maskable.png, og-image.png.
// Run: npm run generate:icons
import { mkdir, writeFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const root = process.cwd();
const pub = path.join(root, "public");
await mkdir(pub, { recursive: true });

const BRAND = "#6D28D9";
const BRAND_DARK = "#7C3AED";

const STAR =
  "M256 98 C260 124 269 132 299 140 C269 148 260 160 256 188 C252 160 243 148 213 140 C243 132 252 124 256 98 Z";
const BOOK_PATHS = [
  "M107 192 V360 Q107 372 121 375 L185 391 Q228 402 256 407 Q284 402 327 391 L391 375 Q405 372 405 360 V192",
  "M256 201 L138 166 V350 Q138 372 160 378 Q210 390 256 402",
  "M256 201 L374 166 V350 Q374 372 352 378 Q302 390 256 402",
  "M181 220 V322 M181 220 L256 282 L331 220 V322",
  "M256 282 V402",
];

/** Full-colour squircle tile with the book-M + star glyph. */
function tileSvg({ size = 512, rx = 112, scale = 0.86, glyphScale = 1, star = true, stroke = 30 } = {}) {
  const g = `translate(256 252) scale(${(glyphScale * scale).toFixed(4)}) translate(-256 -252)`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${rx}" fill="${BRAND}"/>
  <g transform="${g}">
    ${star ? `<path d="${STAR}" fill="#FFFFFF"/>` : ""}
    <g fill="none" stroke="#FFFFFF" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">
      ${BOOK_PATHS.map((d) => `<path d="${d}"/>`).join("")}
    </g>
  </g>
</svg>`;
}

/** Small-size reduction for 16px: drop the star, thicken strokes, enlarge the book-M. */
function smallSvg(size) {
  return tileSvg({ size, rx: 112, scale: 1.02, star: false, stroke: 46 });
}

async function renderPng(svg, out, size) {
  let img = sharp(Buffer.from(svg)).resize(size, size);
  img = img.png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 });
  await img.toFile(out);
  return (await stat(out)).size;
}

// 1. Standalone favicon.svg with dark-mode companion colour.
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <style>
    .merlin-tile { fill: ${BRAND}; }
    @media (prefers-color-scheme: dark) { .merlin-tile { fill: ${BRAND_DARK}; } }
  </style>
  <rect class="merlin-tile" width="512" height="512" rx="112" fill="${BRAND}"/>
  <g transform="translate(256 252) scale(0.86) translate(-256 -252)">
    <path d="${STAR}" fill="#FFFFFF"/>
    <g fill="none" stroke="#FFFFFF" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
      ${BOOK_PATHS.map((d) => `<path d="${d}"/>`).join("")}
    </g>
  </g>
</svg>
`;
await writeFile(path.join(pub, "favicon.svg"), faviconSvg, "utf8");

// 2. Standard PWA icons (rounded squircle, transparent corners).
const sizes = {};
sizes["icon-192.png"] = await renderPng(tileSvg(), path.join(pub, "icon-192.png"), 192);
sizes["icon-512.png"] = await renderPng(tileSvg(), path.join(pub, "icon-512.png"), 512);

// 3. Maskable icon: full-bleed background, glyph kept inside the 288px safe zone (pad >= 112px).
sizes["icon-512-maskable.png"] = await renderPng(
  tileSvg({ rx: 0, scale: 0.56 }),
  path.join(pub, "icon-512-maskable.png"),
  512,
);

// 4. Apple touch icon: full-bleed opaque square (no transparent corners; iOS applies its own mask).
sizes["apple-touch-icon.png"] = await renderPng(
  tileSvg({ rx: 0, scale: 0.86 }),
  path.join(pub, "apple-touch-icon.png"),
  180,
);

// 5. favicon.ico — multi-frame 16/32/48; 16px uses the reduced mark.
const tmpDir = path.join(pub, "_ico_tmp");
await mkdir(tmpDir, { recursive: true });
const icoFiles = [];
const s16 = path.join(tmpDir, "16.png");
const s32 = path.join(tmpDir, "32.png");
const s48 = path.join(tmpDir, "48.png");
await sharp(Buffer.from(smallSvg(16))).resize(16, 16).png({ palette: true, compressionLevel: 9 }).toFile(s16);
await sharp(Buffer.from(tileSvg({ size: 32 }))).resize(32, 32).png({ palette: true, compressionLevel: 9 }).toFile(s32);
await sharp(Buffer.from(tileSvg({ size: 48 }))).resize(48, 48).png({ palette: true, compressionLevel: 9 }).toFile(s48);
icoFiles.push(s16, s32, s48);
const ico = await pngToIco(icoFiles);
await writeFile(path.join(pub, "favicon.ico"), ico);
await rm(tmpDir, { recursive: true, force: true });
sizes["favicon.ico"] = ico.length;

// 6. Open Graph image 1200x630 (warm light canvas, flat brand mark).
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FAF8F5"/>
  <rect x="0" y="0" width="1200" height="10" fill="${BRAND}"/>
  <g transform="translate(80 84) scale(0.19)">
    <rect width="512" height="512" rx="112" fill="${BRAND}"/>
    <g transform="translate(256 252) scale(0.86) translate(-256 -252)">
      <path d="${STAR}" fill="#FFFFFF"/>
      <g fill="none" stroke="#FFFFFF" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
        ${BOOK_PATHS.map((d) => `<path d="${d}"/>`).join("")}
      </g>
    </g>
  </g>
  <text x="208" y="152" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="600" fill="#161411">Merlin</text>
  <text x="80" y="330" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="500" fill="#161411">Asisten &amp; Pustaka Belajar</text>
  <text x="80" y="400" font-family="'Segoe UI', Arial, sans-serif" font-size="30" fill="#5E574E">Catatan, jurnal, Pustaka terkurasi, dan kuis dalam satu ruang belajar.</text>
  <text x="80" y="446" font-family="'Segoe UI', Arial, sans-serif" font-size="30" fill="#5E574E">Bertanya dengan sumber, berlatih dengan try-out dan latihan.</text>
  <rect x="80" y="520" width="1040" height="1" fill="#E6E0D6"/>
  <text x="80" y="570" font-family="'Segoe UI', Arial, sans-serif" font-size="24" fill="#6D28D9">raffii.web.id</text>
  <text x="1120" y="570" text-anchor="end" font-family="'Segoe UI', Arial, sans-serif" font-size="24" fill="#6E665C">Sesi privat · Bahasa Indonesia</text>
</svg>`;
const ogOut = path.join(pub, "og-image.png");
await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9, palette: true, quality: 88, effort: 10 }).toFile(ogOut);
sizes["og-image.png"] = (await stat(ogOut)).size;

// 7. Clean up legacy icon directory and old app icon (single source of truth: public/).
await rm(path.join(pub, "icons"), { recursive: true, force: true });
await rm(path.join(root, "src", "app", "icon.svg"), { force: true });

const total = Object.values(sizes).reduce((a, b) => a + Number(b || 0), 0);
console.log("generate-icons:", sizes, "total bytes:", total);
if (total >= 100 * 1024) console.warn("WARNING: icon set is >= 100 kB");
