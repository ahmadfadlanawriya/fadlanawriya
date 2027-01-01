# CLAUDE.md

Personal portfolio for **Ahmad Fadlan Awriya**, Senior Growth Manager, written for
recruiters and hiring managers. Astro 7, static output, no adapter. Five case studies in
MDX, a CV page, and a homepage built around an interactive isometric career map. The visual
system is documented in `DESIGN.md`, which is authoritative for anything visual. `PRODUCT.md` (gitignored) holds the product reasoning.

## Commands

```
npm run dev       # localhost:4321
npm run build     # also the typecheck — see below
npm run preview   # serve dist/
```

**Do not run `npm run check`.** `astro check` prompts to install its own dependency and
blocks forever in a non-interactive shell. `npm run build` type-checks content collections
and is the check that matters.

## Build traps

These cost real time to find. None are obvious from reading the code.

- **`overrides.satteri: "0.10.5"` in `package.json` is load-bearing.** Astro 7's markdown
  processor pulls satteri 0.10.4, which pins an arm64 binding that was never published to
  npm; without the override `astro sync` dies on Apple Silicon with "Cannot find native
  binding". Do not remove it.
- **`sharp` is a direct dependency on purpose.** It is only an *optional* dependency of
  Astro, so a `--no-optional` install would silently break the image pipeline.
- **Astro scoped `<style>` is unlayered**, so it outranks everything in `src/styles/*.css`,
  which is layered. That is the legitimate way a component overrides the cascade.
- **`src/styles/prose.css:25` caps every list at `--measure`.** Any component that breaks
  the measure needs `max-width: none` in its own scoped styles. This silently confined
  every `Pipeline` on the site until it was caught — the figure was full width while its
  `<ol>` sat at 643px inside it, with no visible symptom.

## Design law

`DESIGN.md` is the authority. The rules most easily broken while editing code, blind:

- **`src/styles/tokens.css` is the only file containing a literal colour, size or
  duration.** Map positions in `src/data/journey.ts` are content coordinates, not design
  values.
- **Never type a character outside the loaded Inter latin subset.** `→` (U+2192) and `①`
  (U+2460) fall through to another typeface. Use `<Arrow />` on buttons and links, `<To />`
  for "X to Y" in prose.
- **No bare markdown images.** `NoBareImage.astro` throws at build time by design; captures
  go through `Wallmap.astro`, which also throws on a missing file, an unannotated
  redaction, or an off-canvas callout.

## The career map

- **`src/data/journey.ts`** holds the badge, one-liner, case study links and position of each
  building. Titles and dates come from `cv.yaml` through `cvKey`. The build throws if a case
  study is not linked from any building.
- **Taktis is a Broom Indonesia business line, not a second job.** It joins to `broom`, is
  named "Taktis, by Broom Indonesia", and takes its start date from its case study.
- **`src/assets/map/*.webp` and `src/data/map-shapes.json` are generated** by
  `scripts/build-map-images.mjs` from full-size artwork kept outside the repo. The script
  trims, strengthens the blues, mirrors Pashouses, fills two empty lots and traces each hover
  outline.
- **Buildings must sit inside their lots.** The positions in `journey.ts` were calculated by
  scaling each ground slab to fit its lot on the base map, parallel to the kerbs. Never place
  one by eye; check a close-up of every edge after changing one.
- **One card, two forms.** The floating card and the mobile bottom sheet are the same markup,
  switched at 48rem in CSS and again in the script's `narrow` query. Change both together.
- **The mobile list opens the map's sheets.** In List view the map panel is collapsed with
  `visibility: hidden`, never `display: none`, or every list card would open nothing.
- **One order everywhere.** `SELECTED` in `journey.ts` leads and the rest sort newest first. That
  order numbers the pins and drives the list, Tab, Prev and Next. The numbers in the artwork's
  file names are the old career order and mean nothing now.
- **Nothing between `.card` and the page may take a `transform`, `filter` or `mask`**, or the
  mobile sheet stops being fixed to the screen.

## The CV page

- **`/cv` is one `RoleCard` per building**, in the map's order, except roles marked `onCv: false` in
  `cv.yaml`. That is ALIEN: Fadlan wants the CV to cover recent roles only, and the PDF agrees. Words come from `cv.yaml`, and the
  number, short name and links from `journey.ts`. `**double asterisks**` in a bullet mark its bold
  lead-in, and the first two bullets of a role with a case study are the ones always on show.
- **Taktis' CV bullets sit under Broom's `lines` in `cv.yaml`**, written from its two case studies
  and not in the PDF. The build throws if a line is missing.
- **`src/assets/map/blueprint.webp` is generated** by `node scripts/build-cv-map.mjs` from the other
  map images and the positions in `journey.ts`. Rerun it after either changes.

## Case studies

- **`src/layouts/CaseStudyLayout.astro` renders all of them** from `src/data/caseStudies.ts`, which
  only assembles: words and figures come from the MDX frontmatter, the number, badge, building and
  plot name from `journey.ts`, the site from `cv.yaml`.
- **A new study needs** `kpis` (exactly 3), `flow` (exactly 3 nodes and a caption), a link from a
  building in `journey.ts`, and that building's `plot`. The build throws without them.
- **Every KPI must already be stated in the body.** It is a repeat, never a new claim.
- **`sectionLabels` is keyed by the exact `##` heading.** Renaming a heading without its key throws.
- **Each `##` must stay a direct child of `.prose`.** The overview hides everything from the second
  `h2` on with a sibling selector, so a wrapper around sections would break it.

## Content authority

- **Fadlan writes the case-study prose elsewhere and pastes it in.** Claude owns
  frontmatter, structure, component placement and encoding repair — not the argument and
  not the numbers. Don't rewrite his copy uninvited.
- **`src/content/cv/cv.yaml` is the sole authority for job titles and employment dates.**
  A case study's `year` is the business-line span, not the employment span. Join work to CV
  on `cvKey`, never on company name (`src/content.config.ts:36`).
- **Confidentiality:** no commission rates, no margin structures, no exact Taktis GMV.
  Ratios and multiples are fine — "roughly double to triple the contribution" survives
  because it is a ratio, not a rate.
- **Never invent a contact detail, date or figure.** Missing values render as a visible red
  pending marker; `profile.md` omits `cv:` for exactly this reason.
- **Redaction is burned into the image file, never CSS.** A CSS overlay ships the original
  pixels to anyone who opens devtools.

## Repo and deploy

- **The repo is public.** `PRODUCT.md` is gitignored for that reason and must never be
  committed. `DESIGN.md` ships deliberately.
- **Git identity is set repo-locally** to the personal address, because the global config
  is an employer address. Don't commit under the global identity.
- **`http.version=HTTP/1.1` is set repo-locally.** Pushes fail with HTTP 400 under HTTP/2
  on this network. Pack size is not the cause, so raising `postBuffer` will not help.
- **Deploy:** push to `main` → `.github/workflows/deploy.yml` builds → a second job force-pushes `dist/`
  to an orphan **`deploy`** branch → Hostinger clones `deploy`. Hostinger never runs a
  build. Each build rewrites the orphan history, so a Hostinger pull that fast-forwards
  will eventually refuse; recloning fixes it.
- **The workflow is two jobs for security.** npm packages run only in `build`, which cannot write to
  the repository. Keep `contents: write` in `publish`, and never run npm there. Actions are pinned to
  commits. Astro 7.5 needs Node 22.23.4 or later.
- **`public/.htaccess` sets the security headers and the 404 page** on Hostinger. `npm run preview`
  ignores it, so test a change behind Apache (`/usr/sbin/httpd` on a Mac, `AllowOverride All`). Its content policy allows
  only this site, GTM and GA4: any other script, font, image or embed is blocked until its host is
  added. GA4 sends hits to `www.google.com/g/collect` as well as its own hosts.
- **Analytics:** GTM container `GTM-5W9MJKST`, feeding GA4 property `G-BMBG4PG5ML`. The
  measurement ID appears **nowhere in this repo** — it lives only in the container's Google
  Tag — so a GA4 problem is almost always a GTM console problem, not a code problem.
  `PUBLIC_GTM_ID` is a repository *variable*, not a secret: it ships in the HTML of every
  page. `Analytics.astro` gates on `PROD && PUBLIC_GTM_ID`, so `npm run dev` ships nothing.
  Changing the variable does **not** trigger a build; use the `workflow_dispatch` button.
- **Consent defaults to denied** for all four storage types. The site pushes those defaults,
  but the GTM tag must be set to *require* `analytics_storage` in its Consent Settings or it
  fires regardless and the banner is decorative. That switch is invisible from this repo.
- **The GTM tag needs two triggers:** Initialization - All Pages, and a Custom Event named
  `consent_granted`, which `ConsentBanner.astro` pushes on Allow. GTM checks consent only when a
  trigger fires, so without the second one a visitor is not counted until their next page.
  Verify in the network panel, not GA4 Realtime: no GA4 request before Allow, and one with
  `gcs=G101` or `gcs=G111` after it.
- **The `<noscript>` GTM iframe is omitted deliberately.** It would fire the container for
  visitors with no JavaScript, who have no way to consent. Don't add it back.

## Artifacts that are generated, not authored

- **`public/share-card.jpg`, `favicon.ico`, `icon-192.png` and `apple-touch-icon.png`** — written by
  `node scripts/build-share-images.mjs <favicon.jpeg> <web-preview.jpeg>` from Fadlan's two drawings,
  kept outside the repo. Tabs get a crop of the head, because the full drawing is unreadable at 16px.
  Apps cache a share card by its address, so give a new one a new file name and update `Seo.astro`.
- **`/sitemap.xml`** — built by `src/pages/sitemap.xml.ts` from the page files and the case studies, so a
  new page joins by itself. `robots.txt` points to it. Search Console holds `fadlanawriya.id` as a Domain
  property, verified by a TXT record at Hostinger that must stay.
- **The homepage's search and preview text** is `description` in `profile.md`, at most 160 characters.

- **`src/assets/avatar/*.webp`** — the footer avatar as two layers, body and hand, written by
  `node scripts/build-avatar.mjs <avatar.webp>` from Fadlan's 2000px cutout, kept outside the repo.
  The coordinates in the script fit that one drawing; a new drawing needs new ones.

- **`public/Ahmad-Fadlan-Awriya-CV.pdf`** — a **phone-free variant**. Verified before
  committing by decoding the text layer through its ToUnicode maps: no digit run of six or
  more anywhere. Re-verify any replacement the same way — a black box drawn over a number
  in a PDF leaves the text extractable underneath, and this repo is public. The CVs Fadlan supplies
  carry his number twice, as text and as a `tel:` link, so take both out before copying one in.

## Still open

- Taktis is the only case study without a capture.
- The CV page has a Taktis card, and lists Make.com and Glide as tools. The CV PDF has neither.
- `fadlanawriya.id` is live on Hostinger and expires on 8 September 2027.
- Six npm advisories remain, all through Astro's `svgo`, with no fix in range. Build-time only.
