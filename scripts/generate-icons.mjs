// Generates PWA icons from a neutral geometric mark (no letters, so renaming
// the app never invalidates the icons). Uses sharp + png-to-ico.
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const root = process.cwd();
const iconsDir = path.join(root, "public", "icons");
await mkdir(iconsDir, { recursive: true });

const ACCENT = "#2547E0";
// Geometric compass-needle mark (diamond star) — neutral, no glyph.
const mark = (pad, size = 512) => {
  const c = size / 2;
  const r = (size / 2 - pad) * 0.66;
  const w = r * 0.42;
  const pts = [
    [c, c - r],
    [c + w, c],
    [c, c + r],
    [c - w, c],
  ]
    .map((p) => p.join(","))
    .join(" ");
  const inner = [
    [c + r * 0.72, c],
    [c, c + w * 0.72],
    [c - r * 0.72, c],
    [c, c - w * 0.72],
  ]
    .map((p) => p.join(","))
    .join(" ");
  return { pts, inner };
};

const svgFor = ({ maskable }) => {
  const size = 512;
  const { pts, inner } = mark(maskable ? 112 : 88, size);
  const bg = `<rect width="${size}" height="${size}" rx="${maskable ? 0 : 112}" fill="${ACCENT}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${bg}
  <polygon points="${pts}" fill="#FFFFFF"/>
  <polygon points="${inner}" fill="${ACCENT}" fill-opacity="0.92"/>
  <circle cx="256" cy="256" r="26" fill="#FFFFFF"/>
</svg>`;
};

const render = async (svg, out, size) => {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(out);
};

const standard = svgFor({ maskable: false });
const maskableSvg = svgFor({ maskable: true });

await render(standard, path.join(iconsDir, "icon-192.png"), 192);
await render(standard, path.join(iconsDir, "icon-512.png"), 512);
await render(maskableSvg, path.join(iconsDir, "icon-maskable-512.png"), 512);
await render(standard, path.join(iconsDir, "apple-touch-icon-180.png"), 180);

// Source SVG for Next.js metadata (src/app/icon.svg is the single favicon).
await writeFile(path.join(root, "src", "app", "icon.svg"), standard, "utf8");

// favicon.ico (16/32/48) generated from the 48px png — placed only in public/icons
// (referenced via metadata.icons), never duplicated in src/app.
const tmp48 = path.join(iconsDir, "_tmp-48.png");
await render(standard, tmp48, 48);
const ico = await pngToIco(tmp48);
await writeFile(path.join(iconsDir, "favicon.ico"), ico);
const { rm } = await import("node:fs/promises");
await rm(tmp48, { force: true });

// Remove old favicon.ico in src/app if present (single source of truth).
await rm(path.join(root, "src", "app", "favicon.ico"), { force: true });

console.log("generate-icons: wrote public/icons/* + src/app/icon.svg");
