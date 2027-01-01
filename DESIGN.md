---
name: Fadlan Awriya
description: A career read as a city, for a growth manager trained as an architect.
colors:
  ground: "#ffffff"
  sheet: "#f8fafc"
  ink: "#0f172a"
  ink-quiet: "#475569"
  ink-muted: "#64748b"
  route: "#2563eb"
  badge-ground: "#eff6ff"
  badge-ink: "#1d4ed8"
  rule: "#e2e8f0"
  rule-navy: "#cbd5e1"
  sky: "#60a5fa"
  pending: "#b91c1c"
typography:
  display:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(1.875rem, 1.2rem + 2.4vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.01em"
  mono-label:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
rounded:
  control: "0.5rem"
  plate: "0.75rem"
  sheet: "1rem"
  pill: "999px"
spacing:
  "2xs": "0.25rem"
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2.5rem"
  "2xl": "4rem"
  "3xl": "6rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    padding: "0 1.5rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.route}"
  button-secondary:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  badge:
    backgroundColor: "{colors.badge-ground}"
    textColor: "{colors.badge-ink}"
    rounded: "{rounded.pill}"
  map-card:
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    padding: "1rem"
    width: "18rem"
  plate:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.plate}"
    padding: "1.5rem"
---

# Design System: Fadlan Awriya

## Overview

**Creative North Star: "The Career Map"**

Fadlan trained as an architect, so the career is drawn as a city. Eight buildings on an
isometric map are eight stops in his work. The illustration is the one expressive element;
everything around it is quiet, white and typographic so the map and the writing lead.

The visitor is a recruiter with little time. The first screen must give his name, level and
claim, a way to contact him, and the whole career at a glance.

- White page, near-black ink, one blue. Blue means "part of the route" or "active".
- Inter at 400, 500, 600 and 700 for everything read as a sentence. JetBrains Mono at 500 and
  700 for the drawing's lettering on case studies and the CV, and nowhere else.
- All text is HTML. None is ever baked into an image.
- The map is an enhancement. The same content exists as a plain list on every page load.

## Colors

- **Ink** for text, primary buttons and map pins.
- **Quiet ink** for deks and helper copy, **muted ink** for dates and small labels.
- **Route blue** for links, the active building and its pin.
- **Badge blue** pair for the industry badge and a case study's section pills. Its ground alone
  tints the row that matters in a table.
- **Navy hairline** for case study and CV cards, tags, flow boxes and tables. **Sky** only for the soft glow
  around a case study's building.
- **Sheet** for plates and the footer. **Rule** for hairlines and borders.
- **Pending red** marks a value that has not been supplied, and nothing else.

**The One File Rule.** `src/styles/tokens.css` is the only file with a literal colour, size
or duration. Tints are `color-mix()` of the named colours.

## Typography

Hierarchy comes from size and weight. On the homepage, labels are Inter in sentence case,
and the name and title are the first line of the `h1` itself.

Case studies add the drawing's lettering: JetBrains Mono for plot names, field names, figure
captions, section pills (uppercase) and the three headline figures. The CV uses it only for its
section pills and the numbered pill on each card.

**The Loaded Subset Rule.** Inter ships as the `latin` subset, which has no right arrow and no
circled numerals. Draw them: `<Arrow />` on buttons and links, `<To />` for "X to Y" in prose.

## Layout

Pages use a centred column of up to 74rem. Long reads hold a 68ch measure (about 720px), and only
a capture may outgrow it, up to 54rem.
The homepage map breaks out to the full page width.

**The No-Scroll-Table Rule.** Tables restack into labelled rows below 40rem.

## Elevation

Only what floats has a shadow: the map card, the bottom sheet and the consent banner. Plates
sit flat with a hairline border and a 0.75rem radius.

## Imagery

**The map.** Pale linework with cream and grey-blue fills. The eight buildings carry stronger
blue than the city around them, applied when the images are exported, never with CSS filters.
The base fades to white at its edges. New art must match this style and the same isometric angle.

**Captures** of real systems are quoted on a plate through `Wallmap.astro`, with a source line.
Redaction is burned into the file before it reaches the repo and declared on the plate. Real
records only: nothing retouched, nothing invented.

## Components

### Career map
- One button per building, shaped by a traced outline, with a numbered pin.
- Hover or focus previews; click or tap pins. Escape, an outside click or Close dismisses, and
  focus returns to the building.
- The active building scales to 1.04 with a blue glow, over a white veil that quiets the rest.
- Pins are numbered in reading order, selected work first, not by date. The list, and Prev and
  Next, use the same order. Pin 01 pulses until the first interaction.
- From 48rem the card floats beside its building, on whichever side has room. Below 48rem the
  map is a sideways-scrolling strip and the card is a bottom sheet with Prev and Next. Opening a
  building centres it above the sheet as far as the map allows. The sheet closes by its button,
  or by pulling or flicking its top edge down.
- On a phone the `Map | List` switch floats over the map and steps aside while a sheet is open.

### Journey list
Two groups. **Selected work** leads, in an order Fadlan chose: Taktis, Broom, Pashouses, Beeja,
each with its one-line result and case study headlines as links. **Other roles** follow, newest
first, with only company, role and dates. The CV uses the same order and numbers. The list is
always on the page from 48rem, and behind the `Map | List` switch below it. It is the `#work`
target.

Behind the switch it becomes compact cards (numbered badge, company, role and dates, plus the result for
selected work) under a slim bar with the name. Every card opens the same bottom sheet as its building, so a stop without a case study
still leads somewhere. The cards are flat, with a hairline border and no shadow.

### Case study
One layout for all of them, a tabbed spec sheet: `CaseStudyLayout.astro`, fed by
`src/data/caseStudies.ts`.

- **Top.** Back to Map, which returns to the study's own building through `/?focus=01`, then the
  same numbered badge as its pin, the headline, the subtitle and the `Overview | Deep Dive` switch.
- **Overview** is the default: two cards, then section 01 and a button into the rest. The spec card
  holds exactly three figures, the metadata and the stack. The visual card holds the plot name, the
  building with a soft sky glow, a three-step flow and a one-line caption.
- **Deep Dive** swaps the cards for every section, so the switch always changes the first screen.
  The address keeps it as `?tab=deep-dive`, and a link to a section opens it.
- **Section pills** read `02 · Problem`. A long heading sits beneath its pill; a short one
  ("Context", "My Role") is the pill.
- Tables and flows are hairline boxes. Flow steps wrap, and an arrow never leads a line.
- Prev and Next follow the map's order and wrap around. Taktis has two studies on plot 01.
- The cards sit side by side from 64rem. Below 30rem the three-step flow stacks.
- Without JavaScript there is no switch and everything shows. Print shows everything too.

### CV
A dossier keyed to the map: `cv.astro`, with `RoleCard.astro` and `CvSection.astro`.

- **Top.** Title, one line, email and LinkedIn, then the download as one wide black button. No
  figures here. Behind it the career map is redrawn as a pale blue blueprint, bleeding off the top
  right. It is decoration: hidden from screen readers and from print, and faint on a phone, where
  the text runs over it.
- **Sections** are numbered pills on a hairline, `01 · Experience` to `05 · Languages`.
- **Cards.** One per building, in the map's order, two across from 48rem. ALIEN is on the map but
  not here: the CV covers recent roles only. A numbered pill, and a
  `Case Study` button when there is one. Two highlights with a bold lead-in show; the rest opens
  under `Show full details`. Roles without a case study show everything, except on a phone, where
  they fold down to name, title and dates.
- Certifications, tools and languages are wrapped hairline tags, never text split by dots.
- The toggle is a plain `<details>`, so it works without JavaScript, and print opens them all.

### Contact
Email, LinkedIn and CV, in the footer of every page (`#contact`), with email on its own line.
Fadlan's line-drawn avatar stands at the right, cut off by the foot of the page, waving towards
the text. It is the one figure on the site and appears nowhere else. A missing value renders as a
visible red dashed marker, never a plausible placeholder.

## Motion

Easing is `cubic-bezier(0.22, 1, 0.36, 1)`. Movement belongs to the map: 240ms for a building or
card. The one exception is the footer avatar, whose hand waves once when it comes into view. Only `transform` and `opacity` animate. With reduced motion, buildings and cards fade
without moving, and the pulse and the wave are off.

## Do's and Don'ts

- **Do** take titles and dates from `cv.yaml`.
- **Do** keep touch targets at 44px or more.
- **Don't** add a second accent colour, a third typeface or a gradient.
- **Don't** put cards in the page layout; they belong to the map, its mobile list, the case
  study overview and the CV.
- **Don't** open case studies in a modal. They are pages with their own links.
- **Don't** add anything that only works on hover.
