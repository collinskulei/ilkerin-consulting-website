// Generates favicon / app icons from the brand logo.
// Crops the leading "i" + orange leaf glyph from public/brand/logo-color.png
// and centres it on a white square.  Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "public/brand/logo-color.png");

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const colHasInk = (x) => {
  for (let y = 0; y < height; y++) if (data[(y * width + x) * channels + 3] > 16) return true;
  return false;
};

// First glyph = first run of non-transparent columns.
let start = 0;
while (start < width && !colHasInk(start)) start++;
let end = start;
while (end < width && colHasInk(end)) end++;
const glyphWidth = end - start;
console.log(`glyph columns ${start}..${end} (${glyphWidth}px) of ${width}x${height}`);

const glyph = await sharp(src)
  .extract({ left: start, top: 0, width: glyphWidth, height })
  .trim()
  .toBuffer();

async function makeIcon(size, file, { padding = 0.1, background = "#ffffff" } = {}) {
  const inner = Math.round(size * (1 - padding * 2));
  const resized = await sharp(glyph)
    .resize({ width: inner, height: inner, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: resized, gravity: "center" }])
    .png()
    .toFile(path.join(root, file));
  console.log("wrote", file);
}

await makeIcon(512, "src/app/icon.png");
await makeIcon(180, "src/app/apple-icon.png", { padding: 0.18 });
