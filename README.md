# Sachin Kumar M — UX portfolio

A dependency-free static portfolio for UX, product design and design systems. The main page is `index.html`; there is no framework, package installation or build step required.

## Repository structure

```text
index.html                        # Single source of truth for homepage content
design-system/                    # Interactive portfolio design-system lab
  index.html                      # Showcase page
  tokens.json                     # Versioned semantic and foundation tokens
case-studies/                     # Dedicated, linked portfolio case studies
  pharmacy.html
  design-system.html
  reptrack.html
  razorpay.html
portfolio.html                    # Backward-compatible link to the home page
assets/
  css/styles.css                  # Design tokens, layout and responsive styles
  js/main.js                      # Tabs, grid view, spotlight, motion, navigation and command dialog
  images/profile-photo.png        # Original profile image and social preview
  images/profile-photo-*.webp     # Responsive performance versions
  images/favicon.png              # Portfolio monogram
  videos/                         # Original video assets (retained)
  resume/
    sachin-kumar-m.pdf             # Active resume (previously the 10.07.2026 PDF)
    archive/                      # Other resume versions
docs/
  legacy/Hero.tsx                 # Archived, unused React fragment
scripts/check-site.py             # Local-path and redirect checks
scripts/check-design-lab.cjs       # Token parity, contrast and configuration tests
scripts/check-portfolio-quality.py # SEO, ARIA references, labels and image budgets
robots.txt / sitemap.xml           # Public canonical routes
vercel.json                       # Redirects for legacy asset URLs
AGENTS.md                         # Maintenance guidelines
```

## Local preview

From the repository root, run:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`. Stop the server with Ctrl+C.

## Common updates

| Change | File or folder |
| --- | --- |
| Hero, biography, contact, skills, homepage project summaries | `index.html` |
| Detailed project stories and evidence | `case-studies/*.html` |
| Interactive design system and token reference | `design-system/index.html`, `design-system/tokens.json` |
| Colors, spacing, typography, layout or breakpoints | `assets/css/styles.css` |
| Interactive behavior | `assets/js/main.js` |
| Profile picture | `assets/images/profile-photo.png` and responsive WebP derivatives |
| Search/social previews | HTML head metadata, `robots.txt`, `sitemap.xml` |
| Resume replacement | `assets/resume/sachin-kumar-m.pdf` |
| New images or videos | `assets/images/` or `assets/videos/` |

When updating the resume, replace the active PDF at its stable path after checking its content. All résumé buttons and the quick-navigation entry point to that file. The undated PDF is kept separately; do not assume it is newer. You can archive replaced versions using descriptive filenames if needed.

### Adding a case study

The Selected Work section defaults to the original detailed case-study tabs. Add a tab and panel,
an overview article, and a quick-navigation entry in `index.html`. Create a dedicated static
page in `case-studies/`, following the existing accessible chapter structure, and update the
cross-project navigation. Keep the existing tab anchors and original project URLs stable.
Each case study includes challenge, approach, designs, validation, and clear project context.
Label explanatory mockups, synthetic data, and illustrative metrics; use owner-approved
screenshots only. Check both homepage views, direct links, mobile reflow and keyboard access.

### Checking and publishing

```sh
python3 scripts/check-site.py
node --check assets/js/main.js   # Optional; requires Node.js
node scripts/check-design-lab.cjs # Theme/token parity and utility checks
python3 scripts/check-portfolio-quality.py # Metadata, sitemap, accessibility structure, image budget
```

1. Create a feature branch for the change.
2. Update the relevant source file, preview the page, and test navigation, the command dialog, project links and downloads.
3. Review the diff and merge the branch to `main` after the checks pass.
4. If Vercel is connected to `main`, verify the resulting deployment and inspect the live portfolio.

The existing static hosting layout is retained with `index.html` at the root. `vercel.json` contains temporary redirects from previous asset URLs to the reorganized paths, plus a link for the former RepTrack local page. The `portfolio.html` alias remains usable on static hosts. Asset redirects require Vercel or equivalent host-side rules; old raw GitHub links can still be accessed from the original commit.

No prior project content or media has been intentionally discarded. The archived `Hero.tsx` fragment is not required to run this site.

## Initial redesign

The design direction, inspiration references and implementation decisions are documented in [docs/portfolio-redesign.md](docs/portfolio-redesign.md).


## Interactive design system lab

Open `/design-system/index.html` from the healthcare case study, the homepage's Design System tab,
project grid or quick search. The scope is a public demonstration, not a production client library.
`design-system/tokens.json` documents the public reference palette, light/dark semantic color
map, dimensions, typography, and component aliases. When editing values, mirror semantic colors
and dimensions into the `.ds-lab` CSS variables, update the corresponding static labels as needed,
and run the Node parity checks. All examples use a shared set of namespaced CSS classes and
native controls with client-side logic in `assets/js/main.js`. No backend or storage is required.

The lab sidebar adapts the owner-supplied React Bits BranchedMenu behavior to native
HTML `details` / `summary`, a single neutral sidebar rail, and JavaScript active-section tracking.
Both groups start open, each group can be folded independently, and native hash links
remain usable without JavaScript. When adding a lab section, update the menu link and
section ID together, then run the lab tests. Only the active label turns lime green;
there are no decorative branch lines. The menu stays dark when the demo surface theme changes.

## Phase 5 — maintenance and release quality

- Homepage links lead directly to relevant recruiter case studies and the interactive lab.
- The original portrait stays at its published path. Update the responsive WebP files together
  when replacing it; the 480px and 768px versions must stay below the automated budgets.
  With ImageMagick installed, regenerate them from the original:
  `magick assets/images/profile-photo.png -strip -resize 480x -quality 84 assets/images/profile-photo-480.webp`
  and `magick assets/images/profile-photo.png -strip -resize 768x -quality 84 assets/images/profile-photo-768.webp`.
  Update the image dimensions and social metadata if the source dimensions change.
- Public SEO canonical URLs intentionally reference https://sachinuxportfolio.vercel.app/,
  not the protected preview. Each indexable page has its own description, sharing metadata
  and structured data. Keep the sitemap synchronized when adding or renaming pages.
- Run all four checks above before publishing. Refer to [the release checklist](docs/phase-5-quality.md)
  for manual desktop, mobile and keyboard review. A successful deployment or static test does not
  constitute a complete accessibility or performance audit.
