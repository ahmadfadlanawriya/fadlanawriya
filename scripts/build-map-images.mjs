/**
 * Builds the career map's web images from the full-size artwork, which is not in the repo.
 *
 *   node scripts/build-map-images.mjs "/path/to/Landing Page Image"
 *
 * Writes src/assets/map/*.webp and src/data/map-shapes.json (image ratios and the outline
 * each building responds to). Positions live in src/data/journey.ts.
 */
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Pass the folder holding map-base.jpg.jpeg and the building PNGs.');
const OUT = 'src/assets/map';

/** Export width in px: twice the building's width on a 1600px-wide map. */
const BUILDINGS = {
  '01-alien': 330, '02-desa-emas': 840, '03-ui': 800, '04-pashouses': 690,
  '05-broom': 750, '06-taktis': 524, '07-beeja': 530, '08-bae': 930,
};

/** Drawn facing along the wrong street for its lot, so it is mirrored. */
const MIRRORED = new Set(['04-pashouses']);

/** Strengthens the blues so the eight stand out from the pale base; creams are left alone. */
function strengthen(data) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const grey = 0.3 * r + 0.59 * g + 0.11 * b;
    const blue = Math.max(0, Math.min(1, (b - r) / 24));
    const saturation = 1 + 0.8 * blue;
    const contrast = 1 + 0.25 * blue;
    [r, g, b].forEach((v, c) => {
      const s = grey + (v - grey) * saturation;
      data[i + c] = Math.max(0, Math.min(255, 255 - (255 - s) * contrast));
    });
  }
}

/** Convex outline of the opaque pixels, as percentages of the image box. */
function outline(data, width, height) {
  const points = [];
  for (let y = 0; y < height; y += 2) {
    let min = -1, max = -1;
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 40) { if (min < 0) min = x; max = x; }
    }
    if (min >= 0) points.push([min, y], [max, y]);
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const hull = [];
    for (const p of list) {
      while (hull.length > 1 && cross(hull.at(-2), hull.at(-1), p) <= 0) hull.pop();
      hull.push(p);
    }
    return hull.slice(0, -1);
  };
  const hull = [...half(points), ...half([...points].reverse())];
  const kept = hull.filter((p, i) => {
    const q = hull[(i + 1) % hull.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > width * 0.015;
  });
  return kept.map(([x, y]) => [+(x / width * 100).toFixed(1), +(y / height * 100).toFixed(1)]);
}

const shapes = {};
for (const [name, width] of Object.entries(BUILDINGS)) {
  const trimmed = await sharp(join(source, `${name}.png`)).trim({ threshold: 10 })
    .flop(MIRRORED.has(name)).png().toBuffer();
  const { data, info } = await sharp(trimmed).resize(width).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  shapes[name] = { width, height: info.height, outline: outline(data, width, info.height) };
  strengthen(data);
  await sharp(data, { raw: info }).webp({ quality: 82 }).toFile(`${OUT}/${name}.webp`);
}

/*
 * Pieces cut from the base map and reused on it, so their style matches exactly: a
 * background building for each of two empty lots, and planting for the front of the Desa
 * Emas lot. Units are a 1600x900 map. `anchor` in the cut lands on `at`.
 */
const PIECES = [
  { from: [40, 140], unit: 115 / 780, scale: 1.4, anchor: [372, 485], at: [473, 478],
    shape: [[218,118],[385,205],[535,135],[690,220],[690,492],[448,620],[300,620],[55,478],[55,202]] },
  { from: [155, 770], unit: 150 / 780, scale: 1.3, anchor: [375, 414], at: [351, 535],
    shape: [[285,65],[682,280],[682,468],[427,597],[302,530],[302,487],[68,360],[68,178]] },
  // two trees from the university lot's planting strip; `edge` closes the cut end
  { from: [0, 0], unit: 1, scale: 1, anchor: [1108, 367], at: [764, 359], edge: [[1040,357],[1054,350.3]],
    shape: [[1040,357],[1055,349],[1053,338],[1057,332],[1063,329],[1070,335],[1073,349],[1078,338],[1083,338],[1090,346],[1092,358],[1109,368],[1086,382]] },
];
const base = join(source, 'map-base.jpg.jpeg');
const { width: W } = await sharp(base).metadata();
const px = W / 1600;
const layers = [];
for (const { from, unit, at, anchor, scale, shape, edge } of PIECES) {
  const pts = shape.map(([x, y]) => [(from[0] + x * unit) * px, (from[1] + y * unit) * px]);
  const left = Math.floor(Math.min(...pts.map((p) => p[0])));
  const top = Math.floor(Math.min(...pts.map((p) => p[1])));
  const width = Math.ceil(Math.max(...pts.map((p) => p[0]))) - left;
  const height = Math.ceil(Math.max(...pts.map((p) => p[1]))) - top;
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon points="${
      pts.map(([x, y]) => `${x - left},${y - top}`).join(' ')}"/></svg>`);
  const cut = await sharp(base).extract({ left, top, width, height }).ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }, ...(edge ? [{ input: Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polyline fill="none" stroke="#4a6283" stroke-width="1.6" points="${
        edge.map(([x, y]) => `${x * px - left},${y * px - top}`).join(' ')}"/></svg>`) }] : [])])
    .png().toBuffer();
  layers.push({
    input: await sharp(cut).resize(Math.round(width * scale)).png().toBuffer(),
    left: Math.round(at[0] * px - ((from[0] + anchor[0] * unit) * px - left) * scale),
    top: Math.round(at[1] * px - ((from[1] + anchor[1] * unit) * px - top) * scale),
  });
}
const filled = await sharp(base).composite(layers).png().toBuffer();
for (const width of [1280, 2400]) {
  await sharp(filled).resize(width).webp({ quality: 74 }).toFile(`${OUT}/base-${width}.webp`);
}

await writeFile('src/data/map-shapes.json', `${JSON.stringify(shapes)}\n`);
