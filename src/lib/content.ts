import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type WorkEntry = CollectionEntry<'work'>;
export type CvEntry = CollectionEntry<'cv'>;
export type CvRole = CvEntry['data']['roles'][number];

const isProd = import.meta.env.PROD;

/** Drafts are visible while developing and hidden from the built site. */
const shipped = <T extends { data: { draft?: boolean } }>(e: T) => !isProd || !e.data.draft;

export async function getProfile() {
  const entry = await getEntry('profile', 'profile');
  if (!entry) throw new Error('src/content/profile/profile.md is missing.');
  return entry;
}

export async function getCv() {
  const entry = await getEntry('cv', 'main');
  if (!entry) throw new Error('src/content/cv/cv.yaml is missing or has no `main` entry.');
  return entry;
}

/** Case studies, unordered. src/data/journey.ts owns the reading order. */
export async function getWork(): Promise<WorkEntry[]> {
  return (await getCollection('work')).filter(shipped);
}

/** "https://broom.id/" -> "broom.id". The bare domain is its own external-link indicator. */
export function displayDomain(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
