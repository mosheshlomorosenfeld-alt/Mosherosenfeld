# Rosenfeld Productions Website

Official static website for Moshe Rosenfeld / Rosenfeld Productions.

## Sections
- Artist landing page
- Music streaming links
- Music production services
- Recording & vocal services
- Artist development / creative direction
- Bio
- Bandsintown live-show link
- Instagram + TikTok
- Social/follower statistics
- Booking/contact CTA

## Publishing
The repository includes a GitHub Pages Actions workflow at `.github/workflows/pages.yml` that deploys the `main` branch.

After GitHub Pages is enabled for the repository, pushes to `main` automatically publish the site.

## Editing
- Artist copy, links and the track list live in `index.html` and `script.js`.
- Spotify and Apple Music point at the verified artist profiles.
- The track files in `audio/` are short instrumental beds so the player works. Replace them with the real masters using the same file names.
- All cover art is drawn in CSS in `styles.css` (`.sleeve--mind`, `.cover--hope`, `.cover--fun`), so nothing depends on a stock photo.
- Fonts are self-hosted in `fonts/`.
