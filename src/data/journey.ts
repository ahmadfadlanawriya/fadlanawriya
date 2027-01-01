/**
 * The eight buildings on the career map. Their numbers come from SELECTED, not from the order
 * they are written in here, nor from the artwork's file names.
 *
 * Titles, companies and dates are NOT here: they are read from cv.yaml through `cvKey`,
 * so the map and the CV cannot disagree. This file holds only what the CV does not:
 * the badge, the one-liner, the case studies and where the building stands.
 */
import type { ImageMetadata } from 'astro';
import { getCv, getWork, type WorkEntry } from '../lib/content';
import shapes from './map-shapes.json';

interface Stop {
  id: string;
  /** The name on a CV card's pill. */
  short: string;
  cvKey: string;
  art: keyof typeof shapes;
  badge: string;
  summary: string;
  /** What stands on the plot, for a case study's drawing label. Needed once it has a study. */
  plot?: string;
  /** Work entry ids. Empty means no "Read more". */
  studies?: { id: string; label?: string }[];
  /** A business line inside an employer: its own name, and its start from the case study. */
  line?: { name: string; startFrom: string };
  /**
   * Top-left corner and width, in percent of the 16:9 map. These are measured, not eyeballed:
   * each building's ground slab is scaled to sit inside its lot, parallel to the kerbs.
   */
  at: { left: number; top: number; width: number };
  /** Paint order, back to front. */
  depth: number;
}

const STOPS: Stop[] = [
  {
    id: 'alien', short: 'ALIEN', cvKey: 'alien', art: '01-alien', badge: 'Architecture',
    summary: 'Led individual pitch projects, developing architectural concepts from user and market research.',
    at: { left: 24.56, top: 4.35, width: 11.25 }, depth: 2,
  },
  {
    id: 'desa-emas', short: 'Desa Emas', cvKey: 'desa-emas', art: '02-desa-emas', badge: 'Product',
    summary: 'Led cross-functional product development across government, enterprise and community stakeholders.',
    at: { left: 42.44, top: 16.27, width: 21.89 }, depth: 1,
  },
  {
    id: 'universitas-indonesia', short: 'UI', cvKey: 'universitas-indonesia', art: '03-ui', badge: 'Education / Data',
    summary: 'Built predictive analytics projects in Python, including an image classifier and a sentiment model.',
    at: { left: 67.74, top: 24.86, width: 18.42 }, depth: 3,
  },
  {
    id: 'pashouses', short: 'Pashouses', cvKey: 'pashouses', art: '04-pashouses', badge: 'PropTech',
    summary: 'Lifted booking rate from ~5% to ~20% with staged show units.',
    plot: 'Pashouses townhouse cluster',
    studies: [{ id: 'pashouses' }],
    at: { left: 24.75, top: 53.17, width: 19.98 }, depth: 5,
  },
  {
    id: 'broom', short: 'Broom', cvKey: 'broom', art: '05-broom', badge: 'Auto FinTech',
    summary: 'Scaled leasing channeling 6x by activating 800+ dealers.',
    plot: 'Broom showroom complex',
    studies: [{ id: 'broom-leasing-channeling' }],
    at: { left: 46.82, top: 37.71, width: 21.27 }, depth: 4,
  },
  {
    id: 'taktis', short: 'Taktis', cvKey: 'broom', art: '06-taktis', badge: 'FinTech / Growth',
    summary: 'Turned a two-week MVP into the operating backbone for 25,000+ users.',
    plot: 'Taktis multi-finance office',
    studies: [
      { id: 'taktis-operating-system', label: 'Operating system' },
      { id: 'taktis-indonesia', label: 'Direct marketing' },
    ],
    line: { name: 'Taktis, by Broom Indonesia', startFrom: 'taktis-operating-system' },
    at: { left: 12.66, top: 59.54, width: 17.36 }, depth: 7,
  },
  {
    id: 'beeja', short: 'Beeja', cvKey: 'beeja', art: '07-beeja', badge: 'Part-time · Systems',
    summary: 'Built the CRM that lets two representatives work a ~10,000-customer database.',
    plot: 'Beeja telesales center',
    studies: [{ id: 'beeja-indonesia' }],
    at: { left: 44.93, top: 65.09, width: 17.00 }, depth: 8,
  },
  {
    id: 'bae', short: 'BAE', cvKey: 'bae', art: '08-bae', badge: 'Advisory · Part-time',
    summary: 'Advised founders on growth strategy, unit economics and early go-to-market experiments.',
    at: { left: 65.36, top: 58.51, width: 25.43 }, depth: 6,
  },
];

/** The work to read first, in Fadlan's order. Everything else follows, newest first. */
const SELECTED = ['taktis', 'broom', 'pashouses', 'beeja'];

const ART = import.meta.glob<ImageMetadata>('/src/assets/map/*.webp', { eager: true, import: 'default' });

export function mapImage(name: string): ImageMetadata {
  const image = ART[`/src/assets/map/${name}.webp`];
  if (!image) throw new Error(`Career map: src/assets/map/${name}.webp is missing. Run scripts/build-map-images.mjs.`);
  return image;
}

/** "Jul 2023" to a month count, so spans can be subtracted. */
export function monthIndex(label: string): number {
  const date = new Date(`1 ${label} UTC`);
  if (Number.isNaN(date.getTime())) throw new Error(`Career map: cannot read the date "${label}".`);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

/** Counts both the first and last month, as LinkedIn does. */
export function tenure(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [
    years && `${years} yr${years > 1 ? 's' : ''}`,
    rest && `${rest} mo${rest > 1 ? 's' : ''}`,
  ].filter(Boolean).join(' ');
}

/** Every stop in reading order. Pins, list, and Prev and Next all take their order from here. */
export async function getJourney() {
  const [cv, work] = await Promise.all([getCv(), getWork()]);
  const now = new Date();
  const thisMonth = now.getUTCFullYear() * 12 + now.getUTCMonth();

  const study = (id: string): WorkEntry => {
    const entry = work.find((w) => w.id === id);
    if (!entry) throw new Error(`Career map: no case study called "${id}".`);
    return entry;
  };

  // Every published study must be reachable from the homepage.
  const linked = new Set(STOPS.flatMap((s) => (s.studies ?? []).map((x) => x.id)));
  const orphan = work.find((w) => !linked.has(w.id));
  if (orphan) throw new Error(`Career map: case study "${orphan.id}" is not linked from any building.`);

  const missing = SELECTED.find((id) => !STOPS.some((s) => s.id === id));
  if (missing) throw new Error(`Career map: selected work "${missing}" is not a building.`);

  const stops = STOPS.map((stop) => {
    const role = cv.data.roles.find((r) => r.key === stop.cvKey);
    if (!role) throw new Error(`Career map: cvKey "${stop.cvKey}" is not in cv.yaml.`);
    const start = stop.line ? study(stop.line.startFrom).data.year.split(' – ')[0] : role.start;
    const current = role.end === 'Present';
    const from = monthIndex(start);
    return {
      ...stop,
      selected: SELECTED.includes(stop.id),
      company: stop.line?.name ?? role.company,
      // the badge already says part-time
      title: role.title.replace(' (Part-time)', ''),
      onCv: role.onCv,
      start,
      end: role.end,
      current,
      from,
      tenure: tenure((current ? thisMonth : monthIndex(role.end)) - from + 1),
      studies: (stop.studies ?? []).map((s) => ({ ...s, headline: study(s.id).data.headline })),
      image: mapImage(stop.art),
      outline: shapes[stop.art].outline.map(([x, y]) => `${x}% ${y}%`).join(', '),
    };
  });

  return [
    ...SELECTED.map((id) => stops.find((s) => s.id === id)!),
    ...stops.filter((s) => !s.selected).sort((a, b) => b.from - a.from),
  ].map((stop, i) => ({ ...stop, number: String(i + 1).padStart(2, '0') }));
}

export type JourneyStop = Awaited<ReturnType<typeof getJourney>>[number];
