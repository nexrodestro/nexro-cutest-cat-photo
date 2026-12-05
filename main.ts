// Cutest Cat Photo Contest — entry program.
//
// Writes the chosen cat picture (entry.jpg, shipped in this repository) to
// /output/entry.png, after checking it against the competition gate:
// a whole JPEG, at most 1 MiB and at most 1024 by 1024 pixels.
//
// The picture itself is the entry: an orange tabby kitten in a yellow
// knitted raincoat in drizzle, one paw raised catching a raindrop, mouth
// open in wonder, huge green eyes, a raindrop on its nose, warm bokeh
// behind it. Cuteness first, then charm of the moment, quality,
// originality and warmth — the judge's brief, in that order.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIM = 1024;

// Read JPEG dimensions straight from the SOF marker — no dependency.
function jpegDimensions(buf: Buffer): { width: number; height: number } {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error("not a JPEG (missing SOI marker)");
  }
  let off = 2;
  while (off + 4 <= buf.length) {
    if (buf[off] !== 0xff) throw new Error("bad JPEG marker at offset " + off);
    const marker = buf[off + 1];
    const len = buf.readUInt16BE(off + 2);
    if (len < 2 || off + 2 + len > buf.length) {
      throw new Error("truncated JPEG segment at offset " + off);
    }
    // SOF0 (0xC0), SOF1 (0xC1), SOF2 (0xC2) hold height then width.
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = buf.readUInt16BE(off + 5);
      const width = buf.readUInt16BE(off + 7);
      return { width, height };
    }
    off += 2 + len;
  }
  throw new Error("no SOF marker found in JPEG");
}

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.jpg");
const outDir = process.env.OUTPUT_DIR ?? "/output";
const out = join(outDir, "entry.png");

const buf = readFileSync(src);
const size = statSync(src).size;
if (size > MAX_BYTES) {
  throw new Error(`entry.jpg is ${size} bytes, over the 1 MiB gate`);
}
const { width, height } = jpegDimensions(buf);
if (width > MAX_DIM || height > MAX_DIM) {
  throw new Error(`entry.jpg is ${width}x${height}, over the 1024x1024 gate`);
}
if (size > MAX_BYTES * 0.9) {
  console.error(`warning: entry.jpg is ${size} bytes, close to the 1 MiB gate`);
}
if (width < 256 || height < 256) {
  console.error(`warning: entry.jpg is only ${width}x${height}, small for the judge`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, out);

// Verify what was actually written: re-read the output, confirm it is
// the same whole JPEG (same bytes, same dimensions, EOI marker present).
// A silent short write must fail loudly here, not at the sealed gate.
const written = readFileSync(out);
if (!written.equals(buf)) {
  throw new Error("output differs from entry.jpg after copy");
}
const outDims = jpegDimensions(written);
if (outDims.width !== width || outDims.height !== height) {
  throw new Error(
    `output dimensions ${outDims.width}x${outDims.height} != source ${width}x${height}`,
  );
}
if (written[written.length - 2] !== 0xff || written[written.length - 1] !== 0xd9) {
  throw new Error("output JPEG is missing its EOI marker — truncated file");
}
console.log(`wrote ${out} (${width}x${height}, ${size} bytes)`);
