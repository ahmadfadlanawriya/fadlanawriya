/**
 * Writes the browser icons and the share card from Fadlan's two drawings, kept outside the repo:
 *
 *   node scripts/build-share-images.mjs <favicon.jpeg> <web-preview.jpeg>
 *
 * The coordinates below fit those two drawings (2048x2048 and 2688x1512). New ones need new numbers.
 * Colours are read from the drawings, never typed.
 */
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const [faceFile, cardFile, out = 'public'] = process.argv.slice(2);
if (!faceFile || !cardFile) throw new Error('Usage: build-share-images.mjs <favicon.jpeg> <web-preview.jpeg>');

const expect = async (file, w, h) => {
  const m = await sharp(file).metadata();
  if (m.width !== w || m.height !== h) throw new Error(`${file} is ${m.width}x${m.height}, expected ${w}x${h}`);
};
await expect(faceFile, 2048, 2048);
await expect(cardFile, 2688, 1512);

const colourAt = async (file, left, top) => {
  const [r, g, b] = await sharp(file).extract({ left, top, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
  return `rgb(${r},${g},${b})`;
};

/* ---- Icons -------------------------------------------------------------------------- */

const ringColour = await colourAt(faceFile, 1024, 215);

/** The drawing cut to a circle, with the blue ring redrawn to suit the crop. */
async function face({ cx, cy, r, ring }) {
  const size = r * 2;
  // Greyscale, so the drawing's own blue ring cannot show beside the redrawn one.
  const art = await sharp(faceFile).extract({ left: cx - r, top: cy - r, width: size, height: size }).greyscale().png().toBuffer();
  const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`);
  return sharp(art)
    .toColourspace('srgb')
    .composite([
      { input: svg(`<circle cx="${r}" cy="${r}" r="${r - ring / 2}" fill="none" stroke="${ringColour}" stroke-width="${ring}"/>`) },
      { input: svg(`<circle cx="${r}" cy="${r}" r="${r - 1}"/>`), blend: 'dest-in' },
    ])
    .png()
    .toBuffer();
}

// A tab icon is 16 to 48 pixels, where the full drawing turns to grey, so tabs and search results
// get the head alone. The phone home screen has room for the whole drawing.
const small = await face({ cx: 1024, cy: 842, r: 500, ring: 62 });
const full = await face({ cx: 1024, cy: 1024, r: 819, ring: 30 });

const png = (art, size) => sharp(art).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();

/** An .ico is a short directory in front of ordinary PNGs. */
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

await writeFile(`${out}/favicon.ico`, ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(small, size) })))));
await writeFile(`${out}/icon-192.png`, await png(small, 192));

// iPhones round the corners themselves and turn transparency black, so this one is a full white square.
await sharp(await png(full, 164))
  .extend({ top: 8, bottom: 8, left: 8, right: 8, background: 'white' })
  .flatten({ background: 'white' })
  .png({ compressionLevel: 9 })
  .toFile(`${out}/apple-touch-icon.png`);

/* ---- Share card ----------------------------------------------------------------------- */

// The drawing is 16:9 and a share card is 1200x630, so a plain crop would cut into the frame.
// Instead the inside of the frame is widened where it is empty, left of the figure and between
// the figure and the city, and the frame is drawn again at an even margin.
const W = 1200, H = 630, MARGIN = 24, LINE = 2;
const inner = { left: 57, top: 57, width: 2573, height: 1397 };
const box = { width: W - 2 * (MARGIN + LINE), height: H - 2 * (MARGIN + LINE) };
const wide = Math.round((inner.height * box.width) / box.height);
const extra = wide - inner.width;
const extraLeft = Math.round(extra * 0.4);
const column = (left, right) => sharp(cardFile).extract({ left, top: inner.top, width: right - left, height: inner.height });
const right = inner.left + inner.width;
const parts = [
  await column(inner.left, 157).resize(157 - inner.left + extraLeft, inner.height, { fit: 'fill' }).png().toBuffer(),
  await column(157, 1156).png().toBuffer(),
  await column(1156, 1192).resize(1192 - 1156 + extra - extraLeft, inner.height, { fit: 'fill' }).png().toBuffer(),
  await column(1192, right).png().toBuffer(),
];
let x = 0;
const placed = [];
for (const input of parts) {
  placed.push({ input, left: x, top: 0 });
  x += (await sharp(input).metadata()).width;
}
const scene = await sharp({ create: { width: x, height: inner.height, channels: 3, background: 'white' } }).composite(placed).png().toBuffer();
const frame = await colourAt(cardFile, 672, 53);
await sharp({ create: { width: W, height: H, channels: 3, background: await colourAt(cardFile, 168, 94) } })
  .composite([
    { input: await sharp(scene).resize(box.width, box.height, { fit: 'fill' }).png().toBuffer(), left: MARGIN + LINE, top: MARGIN + LINE },
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="${MARGIN + LINE / 2}" y="${MARGIN + LINE / 2}" width="${W - 2 * MARGIN - LINE}" height="${H - 2 * MARGIN - LINE}" fill="none" stroke="${frame}" stroke-width="${LINE}"/></svg>`) },
  ])
  .jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true })
  .toFile(`${out}/share-card.jpg`);
