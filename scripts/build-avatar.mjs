/**
 * Splits the footer avatar into a body and a waving hand.
 *
 *   node scripts/build-avatar.mjs <avatar.webp>
 *
 * The source is a 2000px cutout waving on its left. The footer wants the hand beside the text,
 * so the body is mirrored; the head is not, or the hair would part on the wrong side. The hand
 * becomes its own layer, and the body is drawn in where the hand used to cover it.
 * All coordinates are pixels in the source.
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const [source] = process.argv.slice(2);
if (!source) throw new Error('Usage: node scripts/build-avatar.mjs <avatar.webp>');

const SIZE = 2000;
const OUT = 'src/assets/avatar';
const INK = '#1a1a1a';
const STROKE = 20;
/** Around the hand, along the outer edge of its outline, and across the wrist. */
const HAND = [
  [1360, 960], [1480, 780], [1850, 780], [1850, 1010], [1760, 1190], [1720, 1270], [1694, 1291],
  [1676, 1305], [1656, 1316], [1640, 1300], [1540, 1300], [1530, 1312], [1496, 1303], [1445, 1256],
  [1424, 1224], [1403, 1160], [1360, 1040],
];
/** The head is put back unmirrored above this row, where only the neck crosses it. */
const NECK = 1100;
const HEAD = { left: 630, right: 1364 };
/** The finished picture, after mirroring. */
const CROP = { left: 170, top: 262, width: 1590, height: SIZE - 262 };
const HEIGHT = 900;

const svg = (inner) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">${inner}</svg>`);
const png = (image) => image.png().toBuffer();
const layer = (inputs) => png(sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: '#0000' } }).composite(inputs));

const art = await png(sharp(source).ensureAlpha());
const meta = await sharp(art).metadata();
if (meta.width !== SIZE || meta.height !== SIZE) throw new Error(`Expected ${SIZE}px square, got ${meta.width}x${meta.height}.`);

const shape = svg(`<polygon points="${HAND.join(' ')}" fill="#fff"/>`);
const hand = await layer([{ input: await png(sharp(art).composite([{ input: shape, blend: 'dest-in' }])) }]);
const rest = await png(sharp(art).composite([{ input: shape, blend: 'dest-out' }]));

// what the hand covered: the end of the shoulder, and the top of the forearm
const under = svg(`
  <polygon points="1430,1225 1530,1268 1680,1275 1690,1330 1440,1330" fill="#fff"/>
  <g stroke="${INK}" stroke-width="${STROKE}" stroke-linecap="round" fill="none">
    <path d="M1405 1214 1535 1270"/><path d="M1508 1310 1504 1288"/><path d="M1686 1310 1680 1284"/>
  </g>`);
const body = await layer([{ input: under }, { input: rest }]);

/** The middle of the ink either side of the neck, so the two halves meet. */
const { data } = await sharp(art).extract({ left: 0, top: NECK, width: SIZE, height: 1 }).raw().toBuffer({ resolveWithObject: true });
const ink = [...Array(SIZE).keys()].filter((x) => x > HEAD.left && x < HEAD.right && data[x * 4 + 3] > 128 && data[x * 4] < 100);
const axis = (ink[0] + ink.at(-1)) / 2;
const shift = Math.round(2 * axis - (SIZE - 1));

const size = { width: HEAD.right - HEAD.left, height: NECK };
const head = await png(sharp(art).extract({ left: HEAD.left, top: 0, ...size }));
const flipped = await png(sharp(body).flop());
const mirroredHeadLeft = SIZE - HEAD.right;
const erase = svg(`<rect x="${mirroredHeadLeft}" y="0" width="${size.width}" height="${NECK}" fill="#fff"/>`);
const headless = await png(sharp(flipped).composite([{ input: erase, blend: 'dest-out' }]));
const whole = await layer([{ input: headless }, { input: head, left: HEAD.left - shift, top: 0 }]);

mkdirSync(OUT, { recursive: true });
for (const [name, image] of [['body', whole], ['hand', await png(sharp(hand).flop())]]) {
  const info = await sharp(image).extract(CROP).resize({ height: HEIGHT }).webp({ quality: 90, alphaQuality: 100 }).toFile(`${OUT}/${name}.webp`);
  console.log(`${name}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
}
// the wrist, for the hand's transform-origin
console.log(`wrist at ${(((SIZE - 1590 - CROP.left) / CROP.width) * 100).toFixed(1)}% ${(((1296 - CROP.top) / CROP.height) * 100).toFixed(1)}%, axis ${axis}, shift ${shift}`);
