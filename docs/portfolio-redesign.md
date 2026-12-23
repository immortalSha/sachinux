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
