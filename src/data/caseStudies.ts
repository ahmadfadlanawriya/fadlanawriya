/**
 * Every case study in one shape, for CaseStudyLayout. Nothing is written here: the words and
 * figures come from the MDX frontmatter, the site from cv.yaml, and the number, badge and
 * building from the career map, so a study cannot disagree with its pin.
 */
import type { ImageMetadata } from 'astro';
import { render } from 'astro:content';
import { displayDomain, getCv, getWork } from '../lib/content';
import type { FlowIcon } from './flow-icons';
import { getJourney } from './journey';

interface StudyLink { id: string; title: string; slug: string }

export interface CaseStudy {
  /** The building's number. Taktis has two studies, so two of these can share one. */
  id: string;
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  employer: string;
  buildingImage: ImageMetadata;
  plotLabel: string;
  meta: {
    client: string;
    role: string;
    period: string;
    status: string;
    siteUrl?: string;
    siteLabel?: string;
    stack: string[];
  };
  kpis: { value: string; label: string; sublabel: string }[];
  flowNodes: { title: string; icon: FlowIcon }[];
  flowCaption: string;
  /** The body itself is the layout's slot. `heading` is absent when the label says it all. */
  sections: { slug: string; index: string; label: string; heading?: string }[];
  prevStudy: StudyLink;
  nextStudy: StudyLink;
}

/** In the map's reading order. Prev and Next wrap around, as they do on the map. */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  const [stops, work, cv] = await Promise.all([getJourney(), getWork(), getCv()]);

  const studies = await Promise.all(
    stops.flatMap((stop) => stop.studies.map(async ({ id: slug }) => {
      const entry = work.find((w) => w.id === slug)!;
      const { data } = entry;
      if (!stop.plot) throw new Error(`Case study "${slug}": building "${stop.id}" has no plot name.`);

      const headings = (await render(entry)).headings.filter((h) => h.depth === 2);
      const stray = Object.keys(data.sectionLabels).find((k) => !headings.some((h) => h.text === k));
      if (stray) throw new Error(`Case study "${slug}": sectionLabels has "${stray}", which is not a heading.`);

      // the business line's own site when it has one (Taktis), otherwise the employer's
      const siteUrl = data.clientUrl ?? cv.data.roles.find((r) => r.key === data.cvKey)?.url;

      return {
        id: stop.number,
        slug,
        badge: `${stop.number} \u00b7 ${stop.badge}`,
        title: data.headline,
        subtitle: data.dek,
        employer: data.employer,
        buildingImage: stop.image,
        plotLabel: `Plot ${stop.number} \u00b7 ${stop.plot}`,
        meta: {
          client: [data.employer, data.businessLine].filter(Boolean).join(' \u00b7 '),
          role: data.role,
          period: data.year,
          status: data.status,
          siteUrl,
          siteLabel: siteUrl && displayDomain(siteUrl),
          stack: data.stack,
        },
        kpis: data.kpis,
        flowNodes: data.flow.nodes,
        flowCaption: data.flow.caption,
        sections: headings.map((h, i) => {
          const label = data.sectionLabels[h.text];
          return {
            slug: h.slug,
            index: String(i + 1).padStart(2, '0'),
            label: label ?? h.text,
            heading: label && h.text,
          };
        }),
      };
    })),
  );

  const link = (i: number): StudyLink => {
    const { id, title, slug } = studies[(i + studies.length) % studies.length];
    return { id, title, slug };
  };
  return studies.map((study, i) => ({ ...study, prevStudy: link(i - 1), nextStudy: link(i + 1) }));
}
