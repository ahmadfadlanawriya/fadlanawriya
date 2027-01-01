# Career map redesign: spec v2

Revises `portfolio-landing-page-design-specification.md` (v1). Where the two differ, this file wins.
Built. `DESIGN.md` now describes the result and wins over this file.

## 1. Scope

- **Homepage:** replaced by a header band and an interactive isometric career map.
- **Rest of the site:** takes the new colours, font, header and footer. Case study layouts and prose stay as they are.
- **Stack:** Astro, CSS and a small vanilla script. No React, no Framer Motion.
- **Kept:** consent banner, analytics, every existing URL.

## 2. Header copy

| Element | Copy |
|---|---|
| Intro (part of the `h1`) | Fadlan Awriya, Senior Growth Manager |
| Headline (`h1`) | I find the constraint, then build the system that removes it. |
| Helper, desktop | Hover any building to explore the journey. |
| Helper, touch | Swipe and tap a building |
| Primary button | Contact me (goes to the footer contact block: email, LinkedIn, CV) |
| Secondary button | View CV (goes to `/cv`, which offers the PDF) |

Arrows are drawn with the existing `<To />` component, not typed.

## 3. Buildings

| # | Badge | Name | Role | Period | One-liner | Read more |
|---|---|---|---|---|---|---|
| 01 | FinTech / Growth | Taktis, by Broom Indonesia | Senior Growth Manager | Jul 2024 – Present | Turned a two-week MVP into the operating backbone for 25,000+ users. | `/work/taktis-operating-system` and `/work/taktis-indonesia` |
| 02 | Auto FinTech | Broom Indonesia | Senior Growth Manager | Jul 2023 – Present | Scaled leasing channeling 6x by activating 800+ dealers. | `/work/broom-leasing-channeling` |
| 03 | PropTech | Pashouses | Product Growth Manager | Jul 2021 – Jul 2023 | Lifted booking rate from ~5% to ~20% with staged show units. | `/work/pashouses` |
| 04 | Part-time · Systems | Beeja Indonesia | Founding Growth & Systems Lead | Mar 2026 – Present | Built the CRM that lets two representatives work a ~10,000-customer database. | `/work/beeja-indonesia` |
| 05 | Advisory · Part-time | BAE | Growth Advisor | Jul 2023 – Nov 2023 | Advised founders on growth strategy, unit economics and early go-to-market experiments. | None |
| 06 | Education / Data | Universitas Indonesia | Facilitator & Data Analyst | Jun 2020 – Jul 2021 | Built predictive analytics projects in Python, including an image classifier and a sentiment model. | None |
| 07 | Product | Desa Emas Indonesia | Product Manager | Dec 2019 – Jun 2020 | Led cross-functional product development across government, enterprise and community stakeholders. | None |
| 08 | Architecture | ALIEN Design Consultant | Junior Architect | Sep 2019 – Mar 2020 | Led individual pitch projects, developing architectural concepts from user and market research. | None |

- Roles and dates are read from `cv.yaml`, joined on `cvKey`. Taktis joins to `broom` and takes its start date from the case study, as a business-line span.
- Buildings without a case study show no "Read more" button.
- "Read more" goes to the existing page, never a modal.
- Tenure for current roles is calculated in the browser, with a build-time fallback.

## 4. Placement

The live positions are in `src/data/journey.ts`. Each building's ground slab is scaled to fit
inside its own lot, parallel to the kerbs, in the arrangement of the reference image.
Pashouses is mirrored so its row runs along the block, as in the reference. Beeja sits lower
and further left than in the reference, because that is where the base map has a free lot.

## 5. Images

- Trim each building's transparent margin and export WebP at 2x its display size (about 0.55 MB for all eight). The base map adds about 0.3 MB.
- Strengthen building colour at export (saturation about 1.7, contrast about 1.25) so the eight stand out from the pale base, as in the reference. Do not do this with CSS filters.
- Two lots left of centre stay empty. Fill them with two faded filler buildings, or with park.
- Load the base map eagerly at high priority. Reserve every image's space to prevent layout shift.

## 6. Layout

**Desktop (768px and up).** Header band, then map. The map is sized by whichever is smaller, page width or remaining viewport height, with a 560px minimum height. Its edges fade to white, so a narrower map has no visible border.

**Mobile (below 768px).** Header, then the map with a `Map | List` switch floating on it.
- Map: a horizontally scrolling strip using native scrolling. Vertical swipes scroll the page. Starts centred on Broom.
- Tapping a building centres it above a bottom sheet with a drag handle, Prev and Next.
- List: a slim bar with the name and switch, then compact cards that open the same sheets.

**Order, map and list.** Selected work (Taktis, Broom, Pashouses, Beeja), then Other roles, newest first.

The list is real HTML on every screen size, so the content works without JavaScript and for search engines.

## 7. Interaction

| State | Behaviour |
|---|---|
| Default | All eight at full opacity, each with a numbered pin |
| Hover or focus | Building scales to 1.04 from its base with a blue outline; others fade to 0.45; card appears |
| Click or tap | Card stays open. Escape, an outside click or the close button dismisses it |
| Reduced motion | No scale, pulse or slide; short opacity fades only |

- Each building is one real `<button>` with an accessible name; no separate SVG hit areas. Hit shapes use `clip-path` where neighbours overlap (Desa Emas with Broom).
- Pins are decorative and belong to the button. Touch area is at least 44 by 44px.
- The card flips side near the edges so it never leaves the stage.
- Animate only `transform` and `opacity`. The glow is a separate layer that fades in.
- One pulse on pin 01, ending at the first interaction.

## 8. Visual tokens

Colours, type sizes and card styling follow v1 sections 3 and 6, with these limits:
- All values live in `src/styles/tokens.css`.
- One font family, Inter, self-hosted. No second heading font.
- Easing is `cubic-bezier(0.22, 1, 0.36, 1)`.

## 9. Also needs updating

`DESIGN.md`, the visual rules in `CLAUDE.md`, the share image `public/og.png`, the favicon, and the CV PDF, which does not list ALIEN yet.

## 10. Done when

- `npm run build` passes and every existing URL still works.
- Checked at 390, 768, 1440 and 1920px wide, by mouse, touch and keyboard.
- All text matches section 3 and the CV.
- Homepage images total under 1 MB.
