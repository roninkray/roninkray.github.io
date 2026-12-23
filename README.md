# Rōnin · things I make

A small personal page that shows the fun projects I make, to share with friends.
Plain HTML, CSS and JavaScript: no framework, no build step, no trackers, nothing loaded from other sites.

Meant for GitHub Pages as the user site `https://roninkray.github.io/` (a repository named `roninkray.github.io`, Pages from `main` / root). DUSK keeps its own site at `https://roninkray.github.io/dusk/`.

## Files
- `index.html` the page. Each project is one `<li class="toy">` in the `<ol class="shelf">`.
- `assets/site.css` the look. `assets/site.js` the small animations (DUSK's video, the tilt, Pairo's hopping dot).
- `assets/` pictures, the DUSK loop video, `social.png` (the 1200×630 picture link previews show), `favicon.svg`.
- `assets/syne-*.woff2`: Syne, under the SIL Open Font License (see `FONTS.txt`).

## Add a project
1. Put its picture (or a short muted `.mp4`) in `assets/`, about 1200 px wide, under ~150 KB.
2. In `index.html`, copy the commented **TEMPLATE** block at the end of the shelf and paste it above "More soon".
3. Change the colours in its `style` (`--bg` background, `--ink` text, `--soft` quieter text, `--accent` the number), the number, name, lines, chips, picture and link.
4. Tiles alternate sides by themselves. Renumber "More soon" (or remove it).

Whenever the name DUSK appears, write it as `<span class="dusk">DUSK</span>` (its wordmark; only on dark backgrounds).

## Try it locally
`python -m http.server 8000` in this folder, then open http://localhost:8000/ .
