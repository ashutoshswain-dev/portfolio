import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const GLB_PATH = path.resolve("public/models/space-shuttle/scene.glb");
const BACKUP_PATH = path.resolve("raw-assets/scene-original.glb");

if (!fs.existsSync(BACKUP_PATH)) {
  fs.mkdirSync(path.dirname(BACKUP_PATH), { recursive: true });
  fs.copyFileSync(GLB_PATH, BACKUP_PATH);
  console.log(`Backed up original GLB -> ${BACKUP_PATH}`);
}

const srcBuf = fs.readFileSync(BACKUP_PATH);
const magic = srcBuf.readUInt32LE(0);
const version = srcBuf.readUInt32LE(4);
if (magic !== 0x46546c67 || version !== 2) {
  throw new Error("Expected valid glTF 2.0 binary (.glb)");
}

const jsonLen = srcBuf.readUInt32LE(12);
const jsonType = srcBuf.readUInt32LE(16);
if (jsonType !== 0x4e4f534a) throw new Error("Chunk 0 is not JSON");

const jsonText = srcBuf.toString("utf8", 20, 20 + jsonLen);
const gltf = JSON.parse(jsonText);

const binHeaderOffset = 20 + jsonLen;
const binLen = srcBuf.readUInt32LE(binHeaderOffset);
const binType = srcBuf.readUInt32LE(binHeaderOffset + 4);
if (binType !== 0x004e4942) throw new Error("Chunk 1 is not BIN");

const srcBin = srcBuf.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binLen);

// Map bufferView index -> list of image indices referencing it
const bvToImages = new Map();
for (let i = 0; i < (gltf.images?.length || 0); i++) {
  const img = gltf.images[i];
  if (img.bufferView == null) continue;
  if (!bvToImages.has(img.bufferView)) bvToImages.set(img.bufferView, []);
  bvToImages.get(img.bufferView).push(i);
}

// Track any bufferView referenced by non-image accessors so we never mutate geometry buffers
const accessorBvs = new Set();
for (const acc of gltf.accessors || []) {
  if (acc.bufferView != null) accessorBvs.add(acc.bufferView);
  if (acc.sparse?.indices?.bufferView != null) accessorBvs.add(acc.sparse.indices.bufferView);
  if (acc.sparse?.values?.bufferView != null) accessorBvs.add(acc.sparse.values.bufferView);
}

async function optimizeImage(bytes, imgName) {
  const lower = (imgName || "").toLowerCase();
  const isLowPriority = /interior|instrument|spec|rough|metal|norm|55555|seat|dash|wheel|tire/.test(lower);
  const maxDim = isLowPriority ? 384 : 640;

  const meta = await sharp(bytes).metadata();
  let usesAlpha = false;
  if (meta.hasAlpha) {
    const raw = await sharp(bytes).ensureAlpha().raw().toBuffer();
    let transp = 0;
    for (let p = 3; p < raw.length; p += 4) {
      if (raw[p] < 245) transp++;
    }
    usesAlpha = transp / (raw.length / 4) > 0.01;
  }

  const pipeline = sharp(bytes).resize(maxDim, maxDim, {
    fit: "inside",
    withoutEnlargement: true,
  });

  if (usesAlpha) {
    const out = await pipeline
      .png({ palette: true, quality: 70, colours: 64, effort: 10, compressionLevel: 9 })
      .toBuffer();
    return { out, mimeType: "image/png" };
  }
  const out = await pipeline
    .flatten({ background: "#000000" })
    .jpeg({ quality: isLowPriority ? 64 : 72, mozjpeg: true })
    .toBuffer();
  return { out, mimeType: "image/jpeg" };
}

const chunks = [];
let cursor = 0;
let savedBytes = 0;
let jpegCount = 0;
let pngCount = 0;

for (let bvIdx = 0; bvIdx < gltf.bufferViews.length; bvIdx++) {
  const bv = gltf.bufferViews[bvIdx];
  const origStart = bv.byteOffset || 0;
  const origSlice = srcBin.subarray(origStart, origStart + bv.byteLength);

  let nextData = origSlice;
  const imgIndices = bvToImages.get(bvIdx);
  if (imgIndices && !accessorBvs.has(bvIdx)) {
    const imgName = gltf.images[imgIndices[0]]?.name || `img_${bvIdx}`;
    const { out, mimeType } = await optimizeImage(origSlice, imgName);
    if (out.length < origSlice.length) {
      nextData = out;
      savedBytes += origSlice.length - out.length;
      for (const imgIdx of imgIndices) {
        gltf.images[imgIdx].mimeType = mimeType;
      }
      if (mimeType === "image/jpeg") jpegCount++;
      else pngCount++;
    }
  }

  // 4-byte alignment required by glTF 2.0 spec
  const pad = (4 - (cursor % 4)) % 4;
  if (pad > 0) {
    chunks.push(Buffer.alloc(pad));
    cursor += pad;
  }

  bv.byteOffset = cursor;
  bv.byteLength = nextData.length;
  chunks.push(nextData);
  cursor += nextData.length;
}

const finalBinPad = (4 - (cursor % 4)) % 4;
if (finalBinPad > 0) {
  chunks.push(Buffer.alloc(finalBinPad));
  cursor += finalBinPad;
}

const newBin = Buffer.concat(chunks, cursor);
gltf.buffers[0].byteLength = newBin.length;

let newJsonBuf = Buffer.from(JSON.stringify(gltf), "utf8");
const jsonPad = (4 - (newJsonBuf.length % 4)) % 4;
if (jsonPad > 0) {
  newJsonBuf = Buffer.concat([newJsonBuf, Buffer.alloc(jsonPad, 0x20)]);
}

const totalLength = 12 + 8 + newJsonBuf.length + 8 + newBin.length;
const outHeader = Buffer.alloc(12);
outHeader.writeUInt32LE(0x46546c67, 0);
outHeader.writeUInt32LE(2, 4);
outHeader.writeUInt32LE(totalLength, 8);

const jsonChunkHeader = Buffer.alloc(8);
jsonChunkHeader.writeUInt32LE(newJsonBuf.length, 0);
jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4);

const binChunkHeader = Buffer.alloc(8);
binChunkHeader.writeUInt32LE(newBin.length, 0);
binChunkHeader.writeUInt32LE(0x004e4942, 4);

const finalGlb = Buffer.concat([outHeader, jsonChunkHeader, newJsonBuf, binChunkHeader, newBin]);
fs.writeFileSync(GLB_PATH, finalGlb);

console.log({
  beforeMiB: +(srcBuf.length / 1048576).toFixed(2),
  afterMiB: +(finalGlb.length / 1048576).toFixed(2),
  afterMB: +(finalGlb.length / 1e6).toFixed(2),
  savedMiB: +(savedBytes / 1048576).toFixed(2),
  jpegCount,
  pngCount,
});
