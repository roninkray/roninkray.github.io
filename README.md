# Rōnin · things I make

A small personal page that shows the fun projects I make, to share with friends.
Plain HTML, CSS and JavaScript: no framework, no build step, no trackers, nothing loaded from other sites.

Meant for GitHub Pages as the user site `https://roninkray.github.io/` (a repository named `roninkray.github.io`, Pages from `main` / root). DUSK keeps its own site at `https://roninkray.github.io/dusk/`.

## Files
- `index.html` the page. Each project is one `<li class="toy">` in the `<ol class="shelf">`.
- `assets/site.css` the look. `assets/site.js` the small animations (the two looping clips, play only when on screen and never with reduced motion; the tilt). `assets/pairo-loop.mp4` + `pairo-poster.jpg`: Pairo's real phone page with made-up content (a stand-in server), 9.6 s, 540×1080.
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

## The "New" sticker
Each tile has `data-updated="YYYY-MM-DD"`. For 7 days after that date the tile shows a small "New" sticker next to its number. When a project changes, set its date to today.
