# Rōnin · things I make

A small personal page that shows the things I make for fun, to share with friends: DUSK, Pairo, UNTZ, WISP and Rōnin TV.
Plain HTML, CSS and JavaScript: no framework, no build step, no trackers, nothing loaded from other sites (Ko-fi only opens when someone clicks "Buy me a coffee").

Meant for GitHub Pages as the user site `https://roninkray.github.io/` (a repository named `roninkray.github.io`, Pages from `main` / root). DUSK keeps its own site at `https://roninkray.github.io/dusk/`.

## Files
- `index.html` the main page. Each project is one `<li class="toy">` in the `<ol class="shelf">`, with an `id` the "On the shelf" links in the header jump to.
- `pairo/index.html` Pairo's own page (`https://roninkray.github.io/pairo/`). It uses the shared files with `../assets/...`, its look is `assets/pairo.css`, its link preview `assets/pairo-social.png`, its tab icon `assets/pairo-icon.svg`.
- `assets/site.css` the main page's look. `assets/site.js` the small animations for both pages (the looping clips play only when on screen and never with reduced motion; the tilt; the "New" sticker).
- `assets/dusk-loop.mp4` + `dusk-poster.jpg`, `assets/pairo-loop.mp4` + `pairo-poster.jpg` (Pairo's real phone page with made-up content, 9.6 s, 540×1080).
- `assets/untz-icon.png`, `wisp-icon.png`, `tv-icon.png`: each project's own icon. The UNTZ, WISP and TV pictures on the tiles are drawn in CSS (no screenshots, no real content).
- `assets/social.png` the 1200×630 picture link previews show (all five projects). `favicon.svg`, `ronin-icon.png`, `ronin-touch.png`.
- `assets/syne-*.woff2`: Syne, under the SIL Open Font License (see `FONTS.txt`).
- Keep every asset as a flat file in `assets/` (GitHub's upload page can't make new folders inside it).

## Add a project
1. Put its icon (and a picture or a short muted `.mp4`, about 1200 px wide, under ~150 KB) in `assets/`.
2. In `index.html`, copy the commented **TEMPLATE** block at the end of the shelf and paste it as the last tile.
3. Change the colours in its `style` (`--bg` background, `--ink` text, `--soft` quieter text, `--accent` the number and the "New" sticker), the number, name, lines, chips, picture and link. Give it an `id`, and add a link to it under "On the shelf" in the header.
4. Only link a site that is public and meant for everyone. Otherwise use `<p class="private">Private for now</p>` (or "Coming soon") instead of the button.
5. Tiles alternate sides by themselves. Update the descriptions in the `<head>` and remake `social.png` if you like.
6. After changing CSS or JS, raise the `?v=` number on their links in both pages, so browsers don't mix old and new files.

Whenever the name DUSK appears, write it as `<span class="dusk">DUSK</span>` (its wordmark; on light or orange backgrounds it needs a solid or deeper colour, see the CSS).

## The Pairo page
- Pairo has no download of its own yet: it comes built into DUSK, so "Get Pairo (comes with DUSK)" downloads DUSK from its GitHub releases (`https://github.com/roninkray/dusk/releases/latest/download/Dusk.exe`). When a standalone Pairo exists, change that button and remove "Standalone Pairo: coming soon".
- Keep its facts honest: tested on iPhone, Android never tried on a real phone; away from home it needs Tailscale on the PC.

## Try it locally
`python -m http.server 8000` in this folder, then open http://localhost:8000/ (and http://localhost:8000/pairo/).

## The "New" sticker
Each tile has `data-updated="YYYY-MM-DD"`. For 7 days after that date the tile shows a small "New" sticker next to its number. When a project changes, set its date to today.
