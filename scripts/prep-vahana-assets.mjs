import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const sharp = require("sharp");

const ASSETS_DIR = path.join(process.cwd(), "public/assets");

const JOBS = [
  { src: "vahana-surya-source.png", out: "vahana-surya-cutout.png", maxDim: 1280, dist: 24, lum: 42, sat: 20, featherBg: true },
  { src: "vahana-kartikeya-source.png", out: "vahana-kartikeya-cutout.png", maxDim: 1280, dist: 22, lum: 36, sat: 18, featherBg: true },
  { src: "vahana-vishnu-source.png", out: "vahana-vishnu-cutout.png", maxDim: 1280, dist: 22, lum: 36, sat: 18, featherBg: true },
  { src: "vahana-ganesha-source.png", out: "vahana-ganesha-cutout.png", maxDim: 1280, dist: 22, lum: 36, sat: 18, featherBg: true },
  { src: "astronaut-blown-source.png", out: "astronaut-blown-cutout.png", maxDim: 1100, dist: 24, lum: 38, sat: 20, featherBg: true },
];

async function processAsset(job) {
  const srcPath = path.join(ASSETS_DIR, job.src);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source file: ${srcPath}`);
  }
  const outPath = path.join(ASSETS_DIR, job.out);

  const meta = await sharp(srcPath).metadata();
  const resizeOpts =
    (meta.width ?? 0) >= (meta.height ?? 0)
      ? { width: job.maxDim, withoutEnlargement: true }
      : { height: job.maxDim, withoutEnlargement: true };

  const { data, info } = await sharp(srcPath)
    .resize(resizeOpts)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const total = W * H;
  const out = Buffer.from(data);

  // Sample actual 4 corners (purest studio backdrop)
  const cornerPts = [
    [4, 4], [W - 5, 4], [4, H - 5], [W - 5, H - 5],
  ];
  let sumR = 0, sumG = 0, sumB = 0;
  for (const [cx, cy] of cornerPts) {
    const i = (cy * W + cx) * 4;
    sumR += data[i];
    sumG += data[i + 1];
    sumB += data[i + 2];
  }
  const bgR = sumR / cornerPts.length;
  const bgG = sumG / cornerPts.length;
  const bgB = sumB / cornerPts.length;

  // Erase bottom-right Gemini diamond watermark cleanly
  const wmX0 = Math.floor(W * 0.89);
  const wmY0 = Math.floor(H * 0.86);
  for (let y = wmY0; y < H; y++) {
    for (let x = wmX0; x < W; x++) {
      out[(y * W + x) * 4 + 3] = 0;
    }
  }

  function isSmoothBg(idx, refIdx) {
    const i = idx * 4;
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const distCorner = Math.hypot(r - bgR, g - bgG, b - bgB);
    if (distCorner < job.dist && lum < job.lum && sat < job.sat) return true;
    // Gradient-following rule for smooth dark studio floor/vignette transitions
    if (refIdx >= 0 && lum < job.lum + 2 && sat < job.sat - 2) {
      const ri = refIdx * 4;
      const stepDist = Math.hypot(r - out[ri], g - out[ri + 1], b - out[ri + 2]);
      return stepDist < 3.1;
    }
    return false;
  }

  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  function trySeed(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const idx = y * W + x;
    if (isBg[idx]) return;
    if (out[idx * 4 + 3] === 0 || isSmoothBg(idx, -1)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  }

  for (let x = 0; x < W; x++) { trySeed(x, 0); trySeed(x, H - 1); }
  for (let y = 0; y < H; y++) { trySeed(0, y); trySeed(W - 1, y); }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % W;
    const y = (idx - x) / W;
    const neighbors = [
      x > 0 ? idx - 1 : -1,
      x < W - 1 ? idx + 1 : -1,
      y > 0 ? idx - W : -1,
      y < H - 1 ? idx + W : -1,
    ];
    for (const n of neighbors) {
      if (n < 0 || isBg[n]) continue;
      if (out[n * 4 + 3] === 0 || isSmoothBg(n, idx)) {
        isBg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const matte = new Uint8Array(total);
  for (let i = 0; i < total; i++) matte[i] = isBg[i] ? 0 : 255;

  const { data: fMatte, info: fInfo } = await sharp(Buffer.from(matte), {
    raw: { width: W, height: H, channels: 1 },
  }).blur(1.0).raw().toBuffer({ resolveWithObject: true });

  const fc = fInfo.channels;
  for (let i = 0; i < total; i++) {
    let a = fMatte[i * fc];
    if (isBg[i]) a = 0;
    else if (a < 235) a = Math.max(0, Math.min(255, Math.round(((a - 40) / 195) * 255)));
    const x = i % W;
    const y = (i - x) / W;
    if (x >= wmX0 && y >= wmY0) a = 0;
    out[i * 4 + 3] = a;
  }

  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  console.log(`✓ ${job.out} (${W}x${H}, bg=${bgR.toFixed(0)},${bgG.toFixed(0)},${bgB.toFixed(0)})`);
}

for (const job of JOBS) {
  await processAsset(job);
}
