// Puts the original company logos of public/images/logos into one picture for each strip on the home page, so a visitor loads 3 files and not 79.
// Companies are normally changed in the admin panel. To change the originals: save the logo in public/images/logos (up to 300 x 116), add it in src/lib/content/companies.js and run: node scripts/logos.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { companies, logoGrid } from "../src/lib/content/companies.js";

const [w, h] = logoGrid.cell, out = new URL("../public/images/logos/joined/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const [key, list] of Object.entries(companies)) {
  const cells = await Promise.all(list.map(async ([file], i) => {
    const b = await sharp(new URL(`../${file}.webp`, out).pathname.replace(/^\/([A-Z]:)/i, "$1")).resize(w, h, { fit: "inside" }).png().toBuffer({ resolveWithObject: true });
    return { input: b.data, left: (i % logoGrid.cols) * w + Math.round((w - b.info.width) / 2), top: Math.floor(i / logoGrid.cols) * h + Math.round((h - b.info.height) / 2) };
  }));
  const info = await sharp({ create: { width: w * logoGrid.cols, height: h * Math.ceil(list.length / logoGrid.cols), channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(cells).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(new URL(`${key}.webp`, out).pathname.replace(/^\/([A-Z]:)/i, "$1"));
  console.log(key, list.length, "logos", `${info.width} x ${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
