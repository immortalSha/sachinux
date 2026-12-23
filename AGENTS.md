# Repository maintenance instructions

- This is a static HTML/CSS/JavaScript portfolio. Keep `index.html` as its sole editable home page; `portfolio.html` is only a compatibility alias.
- Edit presentation in `assets/css/styles.css`; edit interaction code in `assets/js/main.js`. Retain the existing visual language unless the owner requests a redesign.
- Put new visual assets in `assets/images/` or `assets/videos/` and use clear lowercase kebab-case names. Keep the active resume at `assets/resume/sachin-kumar-m.pdf`.
- Verify local references and section IDs, preserve published URLs (or add compatibility redirects), and protect historical assets. Do not change personal claims, project metrics, contact information, or external links without a clear reason and owner direction.
- Before publishing, run `python3 scripts/check-site.py`, `node --check assets/js/main.js` when Node is installed, and preview the site on desktop and mobile. Check the diff and use a feature branch for material changes. Confirm the deployment before claiming it is live.
