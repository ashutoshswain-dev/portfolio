import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ASSETS_DIR = path.resolve("public/assets");
const TEXTURES_DIR = path.resolve("public/textures");
const BACKUP_DIR = path.resolve("raw-assets/pre-mobile-vram");
fs.mkdirSync(BACKUP_DIR, { recursive: true });

// 1. Move unused rocket-cutout.png out of public/assets/
const unusedRocket = path.join(ASSETS_DIR, "rocket-cutout.png");
if (fs.existsSync(unusedRocket)) {
  fs.renameSync(unusedRocket, path.join(BACKUP_DIR, "rocket-cutout.png"));
  console.log("Moved unused rocket-cutout.png -> raw-assets/pre-mobile-vram/");
}

// 2. Generate tiny 128x128 monochrome noise tile PNG and emit base64 for globals.css
const noiseSize = 128;
const noiseRaw = Buffer.alloc(noiseSize * noiseSize * 4);
let seed = 1337;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
for (let i = 0; i < noiseSize * noiseSize; i++) {
  const v = Math.round(rand() * 255);
  noiseRaw[i * 4] = v;
  noiseRaw[i * 4 + 1] = v;
  noiseRaw[i * 4 + 2] = v;
  noiseRaw[i * 4 + 3] = 255;
}
const noisePng = await sharp(noiseRaw, { raw: { width: noiseSize, height: noiseSize, channels: 4 } })
  .png({ palette: true, colours: 16, compressionLevel: 9 })
  .toBuffer();
fs.writeFileSync(path.join(BACKUP_DIR, "grain-tile.b64.txt"), noisePng.toString("base64"));
console.log("Generated 128x128 grain PNG:", noisePng.length, "bytes");

// 3. Resize cutouts safely (keep aspect ratio, alpha, and clean edges; back up originals once)
const targets = [
  // Rocket stages stay identically sized so assembly seams match to 0px
  { dir: ASSETS_DIR, name: "rocket-stage-1.png", w: 600, h: 800, fmt: "png" },
  { dir: ASSETS_DIR, name: "rocket-stage-2.png", w: 600, h: 800, fmt: "png" },
  { dir: ASSETS_DIR, name: "rocket-stage-3.png", w: 600, h: 800, fmt: "png" },
  // Primary hero cutouts
  { dir: ASSETS_DIR, name: "astronaut-cutout.png", w: 675, h: 900, fmt: "png" },
  { dir: ASSETS_DIR, name: "capsule-parachute-cutout.png", w: 675, h: 900, fmt: "png" },
  // Secondary intermission characters
  { dir: ASSETS_DIR, name: "ai-drone-cutout.png", w: 540, h: 720, fmt: "png" },
  { dir: ASSETS_DIR, name: "astronaut-blown-cutout.png", w: 540, h: 720, fmt: "png" },
  { dir: ASSETS_DIR, name: "space-cat-cutout.png", w: 540, h: 720, fmt: "png" },
  // Vahana horizontal cutouts
  { dir: ASSETS_DIR, name: "vahana-surya-cutout.png", w: 960, h: 540, fmt: "png" },
  { dir: ASSETS_DIR, name: "vahana-kartikeya-cutout.png", w: 960, h: 540, fmt: "png" },
  { dir: ASSETS_DIR, name: "vahana-vishnu-cutout.png", w: 960, h: 540, fmt: "png" },
  { dir: ASSETS_DIR, name: "vahana-ganesha-cutout.png", w: 960, h: 540, fmt: "png" },
  // Earth maps (4x VRAM reduction on day + specular)
  { dir: TEXTURES_DIR, name: "earth-day.jpg", w: 1024, h: 512, fmt: "jpg" },
  { dir: TEXTURES_DIR, name: "earth-specular.jpg", w: 1024, h: 512, fmt: "jpg" },
  { dir: TEXTURES_DIR, name: "earth-clouds.png", w: 1024, h: 512, fmt: "png" },
];

let totalVram = 0;
let totalDisk = 0;
for (const t of targets) {
  const filePath = path.join(t.dir, t.name);
  const backupPath = path.join(BACKUP_DIR, t.name);
  if (!fs.existsSync(backupPath)) fs.copyFileSync(filePath, backupPath);

  const pipe = sharp(backupPath).resize(t.w, t.h, {
    fit: "inside",
    withoutEnlargement: true,
  });

  if (t.fmt === "jpg") {
    await pipe.jpeg({ quality: 82, mozjpeg: true }).toFile(filePath);
  } else {
    await pipe.png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(filePath);
  }

  const m = await sharp(filePath).metadata();
  const bytes = fs.statSync(filePath).size;
  const vram = m.width * m.height * 4;
  totalDisk += bytes;
  totalVram += vram;
  console.log(`  ${t.name.padEnd(30)} ${String(m.width + "x" + m.height).padEnd(10)} disk=${(bytes / 1024).toFixed(0).padStart(4)}KB  VRAM=${(vram / 1048576).toFixed(2).padStart(5)}MB`);
}

// Include capsule-only-cutout.png in total
const capOnly = path.join(ASSETS_DIR, "capsule-only-cutout.png");
const cm = await sharp(capOnly).metadata();
totalDisk += fs.statSync(capOnly).size;
totalVram += cm.width * cm.height * 4;

console.log(`NEW TOTAL disk=${(totalDisk / 1048576).toFixed(2)} MiB  NEW TOTAL decoded RGBA VRAM=${(totalVram / 1048576).toFixed(2)} MiB`);
