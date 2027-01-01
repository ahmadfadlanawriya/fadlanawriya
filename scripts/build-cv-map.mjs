/**
 * Draws the career map as a single-ink blueprint, for the top of the CV.
 *
 *   node scripts/build-cv-map.mjs
 *
 * Reads the map's own images from src/assets/map and the positions in src/data/journey.ts, so
 * run it again after either changes. Writes src/assets/map/blueprint.webp: blue ink on
 * transparent, fading out towards the text and at the foot.
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const MAP = 'src/assets/map';
const W = 1800;
const H = Math.round((W * 9) / 16);
/** --color-route */
const INK = [37, 99, 235];
/** The strongest the ink gets. It sits behind a page, so it stays pale. */
const STRENGTH = 0.62;

const STOP = /art: '([^']+)'[\s\S]*?at: \{ left: ([\d.]+), top: ([\d.]+), width: ([\d.]+) \}, depth: (\d+)/g;
const buildings = [...readFileSync('src/data/journey.ts', 'utf8').matchAll(STOP)]
  .map(([, art, left, top, width, depth]) => ({ art, left: +left, top: +top, width: +width, depth: +depth }))
  .sort((a, b) => a.depth - b.depth);
if (buildings.length !== 8) throw new Error(`Expected 8 buildings in journey.ts, found ${buildings.length}.`);

const layers = await Promise.all(buildings.map(async (b) => ({
  input: await sharp(`${MAP}/${b.art}.webp`).resize({ width: Math.round((b.width / 100) * W) }).toBuffer(),
  left: Math.round((b.left / 100) * W),
  top: Math.round((b.top / 100) * H),
})));
const base = await sharp(`${MAP}/base-2400.webp`).resize(W, H).toBuffer();
const city = await sharp(base).composite(layers).flatten({ background: '#fff' }).png().toBuffer();

const grey = await sharp(city).greyscale().raw().toBuffer();
const soft = await sharp(city).greyscale().blur(9).raw().toBuffer();

const ramp = (x, from, to) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  const foot = 1 - ramp(y / H, 0.6, 0.98);
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    // the linework is what is darker than its surroundings; the fills stay as a faint wash
    const line = Math.max(0, 1 - grey[i] / Math.max(1, soft[i])) * 2.6;
    const wash = Math.max(0, (228 - grey[i]) / 255) * 0.35;
    const fade = ramp(x / W, 0.02, 0.5) * (1 - ramp(x / W, 0.93, 1) * 0.9) * foot;
    out.set([...INK, Math.round(255 * Math.min(1, line + wash) * STRENGTH * fade)], i * 4);
  }
}
const info = await sharp(out, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 60, alphaQuality: 70 })
  .toFile(`${MAP}/blueprint.webp`);
console.log(`blueprint.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
