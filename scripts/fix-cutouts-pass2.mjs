import sharp from "sharp";

const saveOpt = async (buf, w, h, outPath) => {
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toFile(outPath);
};

// Erase bottom-right Gemini diamond watermark before flood fill
function eraseWatermark(rgba, w, h) {
  const x0 = Math.floor(w * 0.9);
  const y0 = Math.floor(h * 0.9);
  const idx0 = (y0 * w + x0) * 4;
  const br = rgba[idx0], bg = rgba[idx0 + 1], bb = rgba[idx0 + 2];
  for (let y = y0; y < h; y++) {
    for (let x = x0; x < w; x++) {
      const i = (y * w + x) * 4;
      rgba[i] = br; rgba[i + 1] = bg; rgba[i + 2] = bb;
      rgba[i + 3] = 0;
    }
  }
}

// Gradient-aware border flood-fill with optional iterative dark-fringe choke
function borderFloodFill(rgba, w, h, isBgPixel, maxStepDist, chokePasses = 0, chokeMaxLuma = 48) {
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0, tail = 0;

  const trySeed = (x, y) => {
    const p = y * w + x;
    if (visited[p]) return;
    const i = p * 4;
    if (isBgPixel(rgba[i], rgba[i + 1], rgba[i + 2], x, y)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) { trySeed(x, 0); trySeed(x, h - 1); }
  for (let y = 0; y < h; y++) { trySeed(0, y); trySeed(w - 1, y); }

  const dirs = [1, -1, w, -w];
  while (head < tail) {
    const p = queue[head++];
    const px = p % w;
    const py = (p - px) / w;
    const pi = p * 4;
    const pr = rgba[pi], pg = rgba[pi + 1], pb = rgba[pi + 2];

    for (let d = 0; d < 4; d++) {
      const np = p + dirs[d];
      if (np < 0 || np >= w * h || visited[np]) continue;
      if (d === 0 && px === w - 1) continue;
      if (d === 1 && px === 0) continue;
      const nx = np % w;
      const ny = (np - nx) / w;
      const ni = np * 4;
      const nr = rgba[ni], ng = rgba[ni + 1], nb = rgba[ni + 2];
      if (!isBgPixel(nr, ng, nb, nx, ny)) continue;
      const step = Math.hypot(nr - pr, ng - pg, nb - pb);
      if (step <= maxStepDist) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  for (let p = 0; p < w * h; p++) {
    if (visited[p]) rgba[p * 4 + 3] = 0;
  }

  // Iterative dark-fringe choke: peel dark pixels touching transparency
  for (let pass = 0; pass < chokePasses; pass++) {
    const peel = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const i = p * 4;
        if (rgba[i + 3] === 0) continue;
        const luma = (rgba[i] + rgba[i + 1] + rgba[i + 2]) / 3;
        if (luma > chokeMaxLuma) continue;
        if (
          rgba[(p - 1) * 4 + 3] === 0 ||
          rgba[(p + 1) * 4 + 3] === 0 ||
          rgba[(p - w) * 4 + 3] === 0 ||
          rgba[(p + w) * 4 + 3] === 0
        ) {
          peel.push(p);
        }
      }
    }
    for (const p of peel) rgba[p * 4 + 3] = 0;
  }

  // 1px soft alpha feather on silhouette boundary
  const origA = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) origA[p] = rgba[p * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (origA[p] === 0) continue;
      let tCount = 0;
      if (origA[p - 1] === 0) tCount++;
      if (origA[p + 1] === 0) tCount++;
      if (origA[p - w] === 0) tCount++;
      if (origA[p + w] === 0) tCount++;
      if (tCount > 0) {
        rgba[p * 4 + 3] = Math.round(origA[p] * (1 - tCount * 0.16));
      }
    }
  }
}

async function loadRGBA(srcPath, targetW, targetH) {
  const { data, info } = await sharp(srcPath)
    .resize(targetW, targetH, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { rgba: new Uint8Array(data), w: info.width, h: info.height };
}

async function fixAstronaut() {
  const { rgba, w, h } = await loadRGBA("public/assets/astronaut-source.png", 1050, 1400);
  eraseWatermark(rgba, w, h);
  // Tight dark studio halo removal (stops cleanly outside dark inner glove palm)
  borderFloodFill(
    rgba, w, h,
    (r, g, b, x, y) => {
      const mx = Math.max(r, g, b);
      const sat = mx - Math.min(r, g, b);
      // Protect inner glove palm shadow
      if (x > w * 0.72 && x < w * 0.9 && y > h * 0.25 && y < h * 0.4) {
        return mx <= 32 && sat <= 18;
      }
      return mx <= 44 && sat <= 24;
    },
    13,
    2,
    46
  );
  await saveOpt(rgba, w, h, "public/assets/astronaut-cutout.png");
  console.log("✓ astronaut-cutout.png");
}

async function fixRocketAndStages() {
  const { rgba, w, h } = await loadRGBA("public/assets/rocket-source.png", 1050, 1400);
  eraseWatermark(rgba, w, h);
  // Remove dark fuselage right-edge shadow blobs while keeping bottom titanium nozzles 100% solid
  borderFloodFill(
    rgba, w, h,
    (r, g, b, _x, y) => {
      const mx = Math.max(r, g, b);
      const sat = mx - Math.min(r, g, b);
      const cap = y > h * 0.83 ? 28 : 52;
      return mx <= cap && sat <= 18;
    },
    18,
    2,
    44
  );
  await saveOpt(rgba, w, h, "public/assets/rocket-cutout.png");

  // Re-slice exact aligned stages matching AstronautScene.tsx:
  // stage 3: y=[0, 412], stage 2: y=[413, 636], stage 1: y=[637, 1399]
  const sliceStage = async (yMin, yMax, out) => {
    const copy = new Uint8Array(rgba);
    for (let y = 0; y < h; y++) {
      if (y < yMin || y > yMax) {
        for (let x = 0; x < w; x++) copy[(y * w + x) * 4 + 3] = 0;
      }
    }
    await saveOpt(copy, w, h, out);
  };
  await sliceStage(0, 412, "public/assets/rocket-stage-3.png");
  await sliceStage(413, 636, "public/assets/rocket-stage-2.png");
  await sliceStage(637, h - 1, "public/assets/rocket-stage-1.png");
  console.log("✓ rocket-cutout.png + rocket-stage-1/2/3.png");
}

async function fixCapsuleParachute() {
  const { rgba, w, h } = await loadRGBA("public/assets/capsule-parachute-source.png", 1050, 1400);
  eraseWatermark(rgba, w, h);
  borderFloodFill(
    rgba, w, h,
    (r, g, b) => Math.max(r, g, b) <= 44 && (Math.max(r, g, b) - Math.min(r, g, b)) <= 16,
    20,
    2,
    44
  );

  // Open the trapped uniform dark charcoal wedge between the parachute canopy and capsule dome
  // while preserving every bright silver/white vertical shroud line!
  const yStart = Math.floor(h * 0.30);
  const yEnd = Math.floor(h * 0.695);
  const xStart = Math.floor(w * 0.16);
  const xEnd = Math.floor(w * 0.84);
  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const i = (y * w + x) * 4;
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
      const mx = Math.max(r, g, b);
      const sat = mx - Math.min(r, g, b);
      if (mx <= 48 && sat <= 14) {
        // Soft anti-aliased ramp against shroud lines
        rgba[i + 3] = 0;
      } else if (mx <= 62 && sat <= 14) {
        const t = (mx - 48) / 14;
        rgba[i + 3] = Math.round(rgba[i + 3] * t);
      }
    }
  }
  await saveOpt(rgba, w, h, "public/assets/capsule-parachute-cutout.png");
  console.log("✓ capsule-parachute-cutout.png");
}

async function fixKartikeya() {
  const { rgba, w, h } = await loadRGBA("public/assets/vahana-kartikeya-source.png", 1280, 720);
  eraseWatermark(rgba, w, h);
  // Remove cool dark studio backdrop cleanly with zero rectangular artifacts
  borderFloodFill(
    rgba, w, h,
    (r, g, b) => {
      const mx = Math.max(r, g, b);
      const sat = mx - Math.min(r, g, b);
      return r <= 28 && g <= 32 && b <= 40 && sat <= 14 && (b - r) >= 2;
    },
    9,
    0,
    24
  );
  await saveOpt(rgba, w, h, "public/assets/vahana-kartikeya-cutout.png");
  console.log("✓ vahana-kartikeya-cutout.png");
}

async function fixSurya() {
  const { rgba, w, h } = await loadRGBA("public/assets/vahana-surya-source.png", 1280, 720);
  eraseWatermark(rgba, w, h);
  // Clean studio background with tight step, then fade only low-sat floor band at very bottom
  borderFloodFill(
    rgba, w, h,
    (r, g, b, _x, y) => {
      const mx = Math.max(r, g, b);
      const sat = mx - Math.min(r, g, b);
      const cap = y > h * 0.855 ? 58 : 30;
      return mx <= cap && sat <= 11;
    },
    9,
    1,
    28
  );
  await saveOpt(rgba, w, h, "public/assets/vahana-surya-cutout.png");
  console.log("✓ vahana-surya-cutout.png");
}

(async () => {
  await fixAstronaut();
  await fixKartikeya();
  await fixSurya();
})();
