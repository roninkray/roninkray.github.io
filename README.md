# Rōnin · things I make

Rōnin's personal site, https://roninkray.github.io/ (repository `roninkray/roninkray.github.io`, Pages from `main` / root). Plain HTML, CSS and JavaScript: no framework, no build step, no trackers. The only thing loaded from elsewhere is Ko-fi's own tip panel in the coffee section, fetched when a visitor scrolls near it.

## Pages
- `index.html`: the main page (`assets/site.css`, `assets/site.js`). A poster (signature, portrait, logo), then one full-screen scene per project, then coffee, then the shared footer.
- `wisp/`, `tv/`, `pairo/`: one page per app, each with its own look and its own css/js inside its folder.
- DUSK's page is another repository (`roninkray/dusk`); its source is `DUSK/Publish/Showcase`. It keeps copies of `foot.css`, `ronin-mark.svg` and the DUSK icon: update them there too.

## Shared parts (`assets/`)
- `ronin-mark.svg` the logo (one path), `ronin-sign.svg` the signature (used as the name). `ronin-icon.png`, `ronin-touch.png` the tab and home-screen icons.
- `icon-*.svg/png`, `touch-*.png`: the app icons, one matching set. Use only these.
- `foot.css` + `foot-snippet.html`: the footer every page ends with.
- `me.webp` (computers), `me-m.webp` (phones): the cut-out photo. The logo (mirrored) and the pen paths in index.html are fitted to it by a script; a new photo needs a new fit.
- `social.jpg`: the picture link previews show (1200×630).
- Fonts: Wix Madefor Text everywhere, Syne only for the word DUSK, Onest for WISP (`FONTS.txt`).

## Change things
- "New" lines: each scene has `data-updated="YYYY-MM-DD"` and a `<p class="fresh">`. The line shows for 7 days after the date. When a project changes, write what's new and set the date.
- Add a project: copy an `<i class="at" id="…">` and its `<section class="scene">`, give it its own colours and one thing to play with, then add it to `.rail`, `.toys` and the footer on every page.
- Write DUSK as `<span class="dusk">DUSK</span>`.
- After changing CSS or JS, raise the `?v=` on its links so browsers don't mix old and new files.
- Ko-fi's panel is cropped by fixed numbers in `.kofi-crop` (Ko-fi can't be styled from outside). If Ko-fi changes its page, check them; headless browsers are refused by Ko-fi, so look in a real one.

Try it: `python -m http.server 8000` in this folder.

## Portfolio link
The portfolio is still on Wix. When it gets its own domain, change `https://roninkray.wixsite.com/portfolio` in `index.html` (the closing section and the footer).
