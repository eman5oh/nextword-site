# nextword-site

Marketing and download site for NextWord — on-device autocomplete for
macOS and Windows. Static HTML/CSS/JS, no build step.

## Local preview

    python3 -m http.server 8080

Then open http://localhost:8080.

## Deploy

Pushes to `main` deploy to GitHub Pages via `.github/workflows/pages.yml`.

Download buttons resolve the latest release assets client-side from the
public repo `eman5oh/nextword-releases`; with JS disabled they fall back
to the releases page.
