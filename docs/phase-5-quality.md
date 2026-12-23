# Phase 5 — portfolio release quality

## Changes and scope

The portfolio remains dependency-free static HTML/CSS/JavaScript. The original black/lime visual identity, portrait, project destinations, résumé path, claims and media are retained. New recruiter shortcuts point to the Design System and Pharmacy case studies, RepTrack, and the working component lab. Case-study and lab footers provide direct résumé and contact navigation. Existing impact figures are explicitly labelled as portfolio-reported, not independently audited.

All six content pages include distinct title/descriptions, canonical links, social cards, a favicon and JSON-LD. The sitemap lists the six production canonical routes; the legacy portfolio alias is excluded and points back to the home page. Preview access remains protected; search visibility is intended for the production site after approved release. These changes do not guarantee rankings or rich results.

## Image budget

| File | Bytes |
| --- | ---: |
| Original portrait (retained; fallback) | 963,090 |
| 480-wide WebP | 36,760 |
| 768-wide WebP | 71,840 |

The responsive derivatives are 96.2% and 92.5% smaller than the original, respectively. Modern browsers can select the appropriate WebP; the original PNG remains available for older browsers, existing links and social metadata. These are asset-size savings, not measured page-load or Core Web Vitals improvements. The Google Fonts request uses the same weight ranges across content pages, and pointer motion is batched to a single scheduled frame per element with cancellations on exit.

## Repeatable regression checks

From repository root:

```sh
python3 scripts/check-site.py
python3 scripts/check-portfolio-quality.py
node --check assets/js/main.js
node scripts/check-design-lab.cjs
```

These cover internal references, compatibility redirects, SEO metadata, sitemap uniqueness, skip-link targets, form controls, ARIA ID references, image budgets, semantic color pairs, dimensions and button configurations. No external network or browser installation is required.

## Manual browser release checklist (still required)

- Inspect homepage and five content pages at desktop, tablet and 320–390px mobile widths. Verify headings, cards, footer links and mobile dock do not overlap, clip or cause horizontal page scrolling.
- Test original tabs, keyboard arrow/Home/End navigation, grid view and direct section anchors.
- Open quick navigation using Ctrl/Cmd+K, filter results, press Enter to navigate and ensure section focus moves. Escape should restore opener focus. Confirm the skip link, visible focus indicators and mobile dock do not obscure focused controls.
- Test reduced-motion and forced-colors preferences; ensure portrait, figures and content remain readable without motion and with JavaScript disabled.
- Test lab theme switch, tokens/copy fallback, button variants, validation, dialogs and contrast presets with screen reader and keyboard. Verify the demo does not submit or store entered data.
- Open and download the two-page résumé; verify all external work links and mail contact.
- Run Lighthouse or equivalent in a real browser, record mobile and desktop results, and fix regressions. Measure LCP, CLS, INP as appropriate with field data when available.
- Inspect production canonical URLs and social sharing snippets only after the owner approves the preview. Do not merge or publish without review.

The automated checks are necessary but not a substitute for manual visual, screen-reader, real-user performance or WCAG conformance testing.
