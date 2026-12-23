# Initial homepage design

This branch is a preview of a recruiter-focused portfolio redesign. Production should remain
on the existing main branch until the owner approves the preview.

## Direction

A dark editorial foundation, lime accent, real profile image, understated glass navigation,
clear typography and a responsive two-column case-study grid. Project visuals are clearly labelled
illustrative interface studies—not claims about actual client screens.

## Resource inspiration

The owner's supplied UI resource list informed the visual pattern choices:

- [Aceternity UI spotlight](https://ui.aceternity.com/components/spotlight) — pointer-responsive lighting.
- [Aceternity UI floating dock](https://ui.aceternity.com/components/floating-dock) — compact mobile navigation.
- [Magic UI bento grid](https://magicui.design/docs/components/bento-grid) — modular project and capability cards.
- [React Bits](https://reactbits.dev/) — restrained text and entrance motion ideas.

These are independently implemented HTML/CSS/JavaScript patterns, not imported library components,
paid templates, or copies of the example pages. React, Tailwind, GSAP, Spline and third-party
animation packages are not required for this initial static-site iteration.

## Interactions and accessibility

- Native details controls reveal brief project approaches.
- All project destinations remain normal links.
- The quick-navigation dialog supports Ctrl/Cmd+K, search, keyboard focus, Enter and Escape.
- Section navigation tracks scrolling. A mobile dock makes key sections easy to reach.
- The page remains readable without JavaScript; effects respect reduced motion preferences.
- The active résumé path, legacy redirect configuration, original assets and major section IDs are preserved.
- External case-study links are existing portfolio or repository deployments; no production claims were added.

## Review before merging

Run local reference and syntax checks, inspect desktop/mobile viewports, test keyboard navigation,
and verify actual case-study links, résumé download, and Vercel preview. Confirm whether the owner
wants supplied Figma screenshots or original project media substituted for the illustrative visuals.

Review the carried-forward project figures before production. They are existing portfolio figures,
not independently substantiated measurements by this redesign.

## Phase 2: Personal identity and motion

Owner feedback: retain the original site's personality while improving its interactions.
Restored the original "Hey, I'm Sachin" headline, logo, #C5F135 accent, hero grid, portrait,
tagline, skills marquee, detailed project tabs, original impact and AI copy, six-step process,
about text, and self-assessed skills. The first-phase four-project overview is available via
Grid view; Razorpay remains a clearly labelled concept case study.

New interactions: bounded portrait tilt, native-cursor accent, localized pointer lighting,
colored CSS pixel fields on process cards (not a continuous canvas loop), one-shot counters
and skill bars, active navigation, scroll progress, keyboard-accessible project tabs,
pause/play skills marquee, and the retained searchable quick navigation dialog. Touch users
can read all descriptions without hovering. Motion respects reduced-motion preferences.
Without JavaScript all full case studies remain visible, while optional controls stay hidden.

No extra framework or animation dependency. These are independently authored enhancements.
The original project figures are retained as provided by the owner, not independently verified.
No binary assets or production URLs are changed. Review the preview before merging.

## Phase 3: Detailed cases and evidence

- Four portfolio-native pages in `case-studies/`: Pharmacy Management System, Healthcare
  Design System, RepTrack, and Razorpay Checkout Redesign.
- Shared namespaced case-study styles in `assets/css/styles.css`; standard semantic HTML,
  breadcrumbs, section navigation, scope metadata, accessible explanatory visuals,
  decision comparisons, validation notes, original project links and cross-project links.
  No new dependencies, no runtime framework, no changes to the owner's homepage visual language.
- Homepage project tab CTAs, grid artwork/title/link and quick search link to the new pages.
  The original tab IDs, external case-study destinations, résumé and other assets are preserved.
- Project-source references: published source of the Pharmacy-system, Design-System and
  RazorCaseStudy GitHub repositories; Pharmacy-system feature/pharmacy-prototype-prd mini-PRD
  (prototype preview and source linked); the existing portfolio's RepTrack narrative and
  original Behance link. The Behance content could not be independently retrieved at build time.
- The source repositories did not contain original project screenshot files; the new
  interface panels are explanatory HTML mockups, not actual Figma or production screenshots.
  Generic healthcare component examples intentionally exclude internal client data.
- Razorpay's original source labels its numbers illustrative, and its case page makes that
  distinction explicit. RepTrack's 73% figure is described as a reported brief claim, not a
  verified or measured result. Pharmacy's original source plus mini-PRD distinguish designed
  flows and a synthetic prototype from a production MVP; homepage wording changed from shipped
  flows to designed flows. Existing enterprise scope claims are attributed to the owner’s
  portfolio rather than independently audited. No new measured impact figures were invented.
- Before merging: inspect the protected preview on desktop and mobile, confirm source links,
  review all project claims and replace explanatory mockups with owner-approved actual project
  imagery where available.

## Phase 4: Interactive Design System Lab

- Public portfolio-native page at `/design-system/index.html`, linked from the homepage
  design-system tab, project grid, quick-navigation search, and healthcare case study.
- The nine primitive reference colors come from the public Design-System repository stylesheet.
  The seventeen semantic role pairs, two theme mappings, spacing/radius/type scale and example
  component aliases are authored for this portfolio lab, not internal Cigna tokens.
- Shared namespaced styles in `assets/css/styles.css` and guarded, page-specific logic in
  `assets/js/main.js` preserve the previous homepage interactions and all published URLs.
- Theme controls, copyable token swatches, downloadable JSON, live button properties including
  disabled/loading states, local fictional-email validation, selectable density/archive/review
  controls, explicit status chips, native dialog, and contrast-ratio calculator with presets.
- Contrast calculator evaluates WCAG 2.2 AA minimum text ratios, using unrounded comparison.
  Source: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html .
  This is not a full WCAG conformance audit or proof of enterprise accessibility.
- No sensitive client data, network writes, analytics, external libraries, private Figma files,
  actual transactions or production integration. The portfolio demo is distinct from the public
  original project case study and does not claim to reproduce its full component library.
- Use `node scripts/check-design-lab.cjs` for token/style parity, contrast benchmarks,
  component configuration checks and semantic pair checks; use the existing reference checker.
  Browser-level validation, real assistive-technology review and actual project artwork remain
  review tasks before merging.
