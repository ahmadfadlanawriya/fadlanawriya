import type { APIRoute } from 'astro';
import { getCaseStudies } from '../data/caseStudies';

/**
 * The list of pages Google reads, at /sitemap.xml. It builds itself: every page file beside this
 * one except the 404, then every case study. Addresses end in a slash to match the canonical
 * link in Seo.astro. There is no <lastmod>, because nothing here records when a page changed.
 */
const pages = Object.keys(import.meta.glob('./*.astro'))
  .map((file) => file.slice(2, -'.astro'.length))
  .filter((name) => name !== '404')
  .map((name) => (name === 'index' ? '/' : `/${name}/`))
  .sort();

export const GET: APIRoute = async ({ site }) => {
  const studies = (await getCaseStudies()).map((study) => `/work/${study.slug}/`);
  const urls = [...pages, ...studies].map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
