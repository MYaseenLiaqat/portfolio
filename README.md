# Portfolio, December 2026 redesign

Plain HTML, CSS and JavaScript. No build step, no dependencies, fonts are self-hosted.

## Deploy (GitHub Pages)

1. In your `portfolio` repository, delete the old site files (keep `.git`).
2. Copy in: `index.html`, `styles.css`, `app.js`, `projects.html`, and the `assets/` folder.
3. Commit and push. The site stays at https://myaseenliaqat.github.io/portfolio/

`projects.html` redirects to the new work section, so old links and the old case-study
anchors (`#case-reflct`, `#case-mabros`, `#case-ai-learning`) keep working.

## Share a link that opens for the right reader

- Recruiters: `https://myaseenliaqat.github.io/portfolio/`
- Clients (Upwork, WhatsApp, proposals): `https://myaseenliaqat.github.io/portfolio/?for=client`

## Where to edit things

- Project text: each `<article class="work-item">` in `index.html`. The `data-scores`
  attribute controls how the evidence matcher ranks it.
- Matcher vocabulary and the "not in my shipped work yet" list: `CONCEPTS` and `GAPS` in `app.js`.
- Colours and type: the tokens at the top of `styles.css`.
- Email, phone: `index.html` (contact section) and `EMAIL` in `app.js`.
- Social preview image: `assets/og.png` (1200 x 630).
