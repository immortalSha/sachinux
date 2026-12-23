# Sachin Kumar M — UX portfolio

A dependency-free static portfolio for UX, product design and design systems. The main page is `index.html`; there is no framework, package installation or build step required.

## Repository structure

```text
index.html                        # Single source of truth for homepage content
case-studies/                     # Dedicated, linked portfolio case studies
  pharmacy.html
  design-system.html
  reptrack.html
  razorpay.html
portfolio.html                    # Backward-compatible link to the home page
assets/
  css/styles.css                  # Design tokens, layout and responsive styles
  js/main.js                      # Tabs, grid view, spotlight, motion, navigation and command dialog
  images/profile-photo.png        # Profile image
  videos/                         # Original video assets (retained)
  resume/
    sachin-kumar-m.pdf             # Active resume (previously the 10.07.2026 PDF)
    archive/                      # Other resume versions
docs/
  legacy/Hero.tsx                 # Archived, unused React fragment
scripts/check-site.py             # Local-path and redirect checks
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
| Colors, spacing, typography, layout or breakpoints | `assets/css/styles.css` |
| Interactive behavior | `assets/js/main.js` |
| Profile picture | `assets/images/profile-photo.png` |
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
```

1. Create a feature branch for the change.
2. Update the relevant source file, preview the page, and test navigation, the command dialog, project links and downloads.
3. Review the diff and merge the branch to `main` after the checks pass.
4. If Vercel is connected to `main`, verify the resulting deployment and inspect the live portfolio.

The existing static hosting layout is retained with `index.html` at the root. `vercel.json` contains temporary redirects from previous asset URLs to the reorganized paths, plus a link for the former RepTrack local page. The `portfolio.html` alias remains usable on static hosts. Asset redirects require Vercel or equivalent host-side rules; old raw GitHub links can still be accessed from the original commit.

No prior project content or media has been intentionally discarded. The archived `Hero.tsx` fragment is not required to run this site.

## Initial redesign

The design direction, inspiration references and implementation decisions are documented in [docs/portfolio-redesign.md](docs/portfolio-redesign.md).
