/* Homemade TV's page: the clock, the set, and the parts of the app you can try. */
(function () {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { clamp, mix, ease, rnd, floor, INK } = window.TVkit, SHOWS = window.SHOWS, Pen = window.TVPen;
const tr = window.tr, lang = document.documentElement.lang, HEBREW = /[\u0590-\u05FF]/, FOREIGN = /[\u0400-\u04FF\u0590-\u05FF]/;
const HEAVY = lang === "he" ? "700" : "800";   // heavier Hebrew falls back to a serif
const byId = Object.fromEntries(SHOWS.map(s => [s.id, s]));
const calm = matchMedia("(prefers-reduced-motion: reduce)"), wide = matchMedia("(min-width: 1000px)");
const now = () => Date.now() / 1000;
const rtl = document.documentElement.dir === "rtl";
/* a change of language loads the page again: S is what the visitor had done, settling holds until the place is found again */
const swapped = document.documentElement.classList.contains("swapped"), S = window.LangSwap && window.LangSwap.tv;
let settling = swapped; if (swapped) addEventListener("load", () => setTimeout(() => { settling = false; }, 250));
const hm = ts => new Date(ts * 1000).toTimeString().slice(0, 5);
const mmss = s => { s = Math.max(0, floor(s)); return floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const day = ts => { const a = new Date(), b = new Date(ts * 1000), d = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); return d === 0 ? tr("Today") : d === 1 ? tr("Tomorrow") : b.toLocaleDateString({ he: "he-IL", ru: "ru-RU" }[lang] || "en-GB", { weekday: "long" }); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ── the station: channels, and a schedule made the way the app makes it ──
   Weights and "never the same show twice in a row" are scheduler.py's rules. */
const LEVELS = ["Rarely", "Less", "Normal", "More", "Lots"].map(w => tr(w)), WEIGHTS = [.25, .5, 1, 2, 4];
const station = {
  brand: "Homemade TV",
  level: Object.fromEntries(SHOWS.map(s => [s.id, 2])),
  channels: [
    { no: 1, name: tr("Saturday Morning"), shows: ["snail", "olga"] },
    { no: 2, name: tr("Wind and Water"), shows: ["mop", "kevin"] },
    { no: 3, name: tr("After Dark"), shows: ["crumb", "moon"] },
    { no: 4, name: tr("Nothing Much"), shows: ["fish", "bus"] },
    { no: 5, name: tr("My channel"), shows: [], mine: true },
  ],
};
const HOUR = 3600, AHEAD = 49 * HOUR;
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function fill(ch, list, cursor, until, rand) {
  let last = list.length ? list[list.length - 1].show : null; const recent = list.slice(-14).map(a => a.show + a.ep);
  if (!ch.shows.length) return list;
  while (cursor < until) {
    let pool = ch.shows.filter(s => s !== last); if (!pool.length) pool = ch.shows;
    let total = pool.reduce((n, s) => n + WEIGHTS[station.level[s]], 0), r = rand() * total, id = pool[pool.length - 1];
    for (const s of pool) { r -= WEIGHTS[station.level[s]]; if (r <= 0) { id = s; break; } }
    const s = byId[id], fresh = s.eps.map((_, i) => i).filter(i => !recent.slice(-9).includes(id + i));
    const ep = fresh.length ? fresh[floor(rand() * fresh.length)] : floor(rand() * s.eps.length);
    const dur = s.mins[ep % s.mins.length] * 60 + floor(rnd(ep * 7 + id.length) * 50);
    list.push({ show: id, ep, start: cursor, end: cursor + dur }); recent.push(id + ep); last = id; cursor += dur;
  }
  return list;
}
function schedule(ch) {                       // default channels: the same for everybody, all day
  if (ch.mine) { ch.plan = ch.plan || []; return; }
  const anchor = floor(now() / 86400) * 86400 - 7 * HOUR;
  ch.plan = fill(ch, [], anchor + ch.no * 411, now() + AHEAD, rng(anchor / 60 + ch.no * 7919));
}
let turns = 0;
function replan(ch) {                         // the programme on air finishes first, unless its show was taken off
  const t = now(), cur = airing(ch, t), keep = cur && ch.shows.includes(cur.show);
  const past = (ch.plan || []).filter(a => a.end <= t && a.end > t - 6 * HOUR);
  if (cur && !keep) past.push(Object.assign({}, cur, { end: t }));
  if (keep) past.push(cur);
  ch.plan = fill(ch, past, keep ? cur.end : floor(t), t + AHEAD, rng(floor(t) + ++turns * 97));
}
function airing(ch, t) { const p = ch.plan; let a = 0, b = p.length - 1; while (a <= b) { const m = (a + b) >> 1; if (p[m].end <= t) a = m + 1; else if (p[m].start > t) b = m - 1; else return p[m]; } return null; }
const after = (ch, a) => ch.plan[ch.plan.indexOf(a) + 1];
station.channels.forEach(schedule);
const chan = n => station.channels[n - 1];

/* ── the logo, from logos.py ── */
function wordmark(name) {
  const base = name.replace(/\s*(tv|טלוויזיה|тв)\s*$/i, "").trim() || "TV"; let out = "";
  for (const w of base.toUpperCase().split(/\s+/)) { if (out.length + w.length + (out ? 1 : 0) > 12) break; out = (out + " " + w).trim(); }
  return out || base.toUpperCase().slice(0, 12);
}
const BLACK = "'Segoe UI Black','Arial Black',TVText,Impact,sans-serif";
const TILES = [["#ffb21a", "#ff3d7f", "#ff4d6d"], ["#22c1ee", "#2a5bd7", "#2a5bd7"], ["#3d8bff", "#0038b8", "#0038b8"], ["#7b2ff7", "#c2185b", "#8e24aa"], ["#2b2b2b", "#c1121f", "#c1121f"]];   // one per channel number
function drawLogo(c, S, no, name, pill, k = 1) {   // k: how much of the ring has been brushed in
  const [c1, c2, accent] = TILES[no - 1];
  c.clearRect(0, 0, S, S); c.save(); c.beginPath(); c.roundRect(0, 0, S, S, S * .186); c.clip();
  const paint = () => { const g = c.createLinearGradient(S, 0, 0, S); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; };
  c.fillStyle = paint(); c.fillRect(0, 0, S, S);
  const gl = c.createRadialGradient(S * .25, S * .1, 0, S * .25, S * .1, S * .62); gl.addColorStop(0, "rgba(255,255,255,.27)"); gl.addColorStop(.6, "rgba(255,255,255,.16)"); gl.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gl; c.fillRect(0, 0, S, S);
  const cx = S / 2, cy = S * .36, r = S * .215, u = S / 1024;
  c.fillStyle = "#fff"; const n = Math.round(151 * clamp(k * 1.5, 0, 1));
  for (let i = 0; i < n; i++) { const w = (44 - 22 * i / 151) * u, a = (28 + i * 2) * Math.PI / 180; c.beginPath(); c.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), w / 2, 0, 7); c.fill(); }
  const s = ease((k - .55) / .2);
  c.direction = "ltr";
  { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + (1 - s) * 2, q = r * .52 * s * (i % 2 ? .45 : 1); c.lineTo(cx + q * Math.cos(a), cy + 6 * u + q * Math.sin(a)); } c.fill(); }
  const z = ease((k - .72) / .14);
  if (z > 0) {
    c.save(); c.beginPath(); c.arc(cx, cy, r + 40 * u, 0, 7); c.clip(); c.lineCap = "butt"; c.strokeStyle = paint(); c.lineWidth = 34 * u; c.beginPath(); c.moveTo(cx - r * 1.45, cy + r * 1.05); c.lineTo(cx - r * 1.45 + r * 2.9 * z, cy + r * 1.05 - r * 2.1 * z); c.stroke(); c.restore();
    c.strokeStyle = "#fff"; c.lineWidth = 9 * u; c.beginPath(); c.moveTo(cx - r * 1.38, cy + r); c.lineTo(cx - r * 1.38 + r * 2.76 * z, cy + r - r * 2 * z); c.stroke();
  }
  const f = ease((k - .8) / .2); c.globalAlpha = f;
  const word = wordmark(name), rtl = /[\u0590-\u06FF]/.test(word); let size = 168, gap = 16, total;
  for (;;) { c.font = (rtl ? "700 " + size * u + "px Arial,sans-serif" : "900 " + size * u + "px " + BLACK); total = rtl ? c.measureText(word).width : [...word].reduce((w, ch) => w + c.measureText(ch).width, 0) + gap * u * (word.length - 1); if (total <= S * .86 || size <= 60) break; size -= 8; gap = Math.max(4, gap - 1); }
  c.direction = rtl ? "rtl" : "ltr"; c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; const by = S * .60 + size * u * 1.08;
  if (rtl) { c.textAlign = "center"; c.fillText(word, cx, by); c.textAlign = "left"; }
  else { c.textAlign = "left"; let x = (S - total) / 2; for (const ch of word) { c.fillText(ch, x, by); x += c.measureText(ch).width + gap * u; } }
  c.direction = HEBREW.test(pill) ? "rtl" : "ltr"; let label = pill.toUpperCase(); const pf = n => { c.font = "700 " + n * u + (HEBREW.test(pill) ? "px Arial,sans-serif" : "px 'Segoe UI',TVText,sans-serif"); }; pf(74);
  if (c.measureText(label).width > S * .78) { pf(54); while (c.measureText(label).width > S * .78) label = label.replace(/…$/, "").slice(0, -1).trimEnd() + "…"; }
  const pw = c.measureText(label).width + 110 * u, ph = 122 * u;
  c.beginPath(); c.roundRect((S - pw) / 2, S * .815, pw, ph, ph / 2); c.fill(); c.fillStyle = accent; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, cx, S * .815 + ph / 2 + 3 * u);
  c.restore();
}

/* ── the set ── */
const set = $("#set"), stage = $("#stage"), tvc = $("#tv"), cx = tvc.getContext("2d", { alpha: false }), pen = new Pen(cx);
const tv = { on: true, ch: 1, vol: 0, mode: "tv", free: false, switched: -9, osd: 0, volAt: -9, note: "", noteAt: -9, left: {}, offAt: 0, sleep: 0, sleepEnd: 0, sleepAt: -9, asleep: false, ang: 0, frac: 0 };
const live = $("#live"), say = s => { live.textContent = s; };
const osd = () => performance.now() / 1000;
const NOISE = [0, 1, 2, 3].map(() => { const c = document.createElement("canvas"); c.width = 160; c.height = 120; const d = c.getContext("2d"), im = d.createImageData(160, 120); for (let i = 0; i < im.data.length; i += 4) { const v = 42 + Math.random() * 92; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v + 8; im.data[i + 3] = 255; } d.putImageData(im, 0, 0); return c; });
let noiseI = 0;
function hiss() { cx.imageSmoothingEnabled = false; const n = NOISE[++noiseI % 4]; cx.save(); if (noiseI % 3) { cx.translate(640, 0); cx.scale(-1, 1); } cx.drawImage(n, 0, 0, 640, 480); cx.restore(); cx.imageSmoothingEnabled = true; const y = (osd() * 260) % 620 - 140; cx.fillStyle = "rgba(255,255,255,.08)"; cx.fillRect(0, y, 640, 110); }

function programme(p, ch, t) {
  const a = airing(ch, t); if (!a) return testcard(p, ch, t);
  const s = byId[a.show], e = t - a.start; p.frame(e);
  s.draw(p, e, { i: a.ep, dur: a.end - a.start });
  if (e < 5) { p.wash(s.col); p.wash("rgba(0,0,0,.28)"); p.text(s.name, 320, 176, 46, "#fff", { align: "center", edge: INK, max: 560, dance: 5, t: e }); p.text(s.eps[a.ep], 320, 262, 22, "#fff", { align: "center", edge: INK, max: 540 }); }
}
function testcard(p, ch, t) {
  p.frame(t); p.wash("#1a1f2b"); const cols = ["#f0ede6", "#FFB547", "#5FA9A4", "#7DBE74", "#B25BA0", "#E5533D", "#31598F"];
  cols.forEach((c, i) => p.wash(c, i * 640 / 7, 0, 640 / 7 + 1, 118)); cols.slice().reverse().forEach((c, i) => p.wash(c, i * 640 / 7, 118, 640 / 7 + 1, 16));
  p.oval(320, 222, 54, 54, "#efe5d2", INK, 5); p.eye(302, 214, 10, Math.sin(t * .7), -.6, t); p.eye(338, 214, 10, Math.sin(t * .7), -.6, t); p.line([[302, 246], [320, 240], [338, 246]], INK, 4);
  p.text(here === "top" ? tr("Nothing on yet") : tr("Channel {0} is empty", ch.no), 320, 312, 30, "#fff", { align: "center", max: 560 }); p.text(tv.mode === "mine" && (here === "shows" || here === "top") ? "Add a show and it starts" : "Give it a show", 320, 366, 19, "#FFB547", { align: "center" });
}
function lane(ch, t, from, span, y, h, x0, x1, big, sel) {
  const pool = ch.plan; cx.save(); cx.beginPath(); cx.rect(x0, y, x1 - x0, h); cx.clip();
  let any = false; const X = ts => x0 + (ts - from) / span * (x1 - x0);
  for (const a of pool) {
    if (a.end <= from) continue; if (a.start >= from + span) break; any = true;
    const l = X(a.start), r = X(a.end), s = byId[a.show], on = sel === a;
    cx.fillStyle = on ? "#ffb547" : "#222838"; cx.beginPath(); cx.roundRect(l + 1.5, y, r - l - 3, h, 7); cx.fill();
    cx.fillStyle = on ? "rgba(0,0,0,.35)" : s.col; cx.fillRect(l + 1.5, y, 5, h);
    cx.save(); cx.beginPath(); cx.rect(l + 8, y, r - l - 14, h); cx.clip(); const tx = Math.max(l, x0) + 14;
    cx.fillStyle = on ? "#1d1404" : "#f0ede6"; cx.textAlign = "left"; cx.textBaseline = "alphabetic"; const fs = big ? 22 : 15; cx.font = "700 " + fs + "px TVText,sans-serif"; const room = Math.min(r, x1) - tx - 8, rows = [""];
    for (const w of s.name.split(" ")) { const l = rows[rows.length - 1]; if (l && !big && rows.length < 2 && cx.measureText(l + w).width > room) rows.push(w + " "); else rows[rows.length - 1] = l + w + " "; }
    const back = HEBREW.test(s.name); if (back) cx.textAlign = "right";   // Hebrew starts at the block's right edge
    if (room > 34) rows.forEach((l, i) => cx.fillText(l.trim(), back ? Math.min(r, x1) - 8 : tx, y + h / 2 + fs * .36 + (i - (rows.length - 1) / 2) * fs * 1.12));
    cx.restore();
  }
  if (!any) { cx.fillStyle = "#1a1f2b"; cx.beginPath(); cx.roundRect(x0 + 1.5, y, x1 - x0 - 3, h, 7); cx.fill(); cx.fillStyle = "#8b93a7"; cx.font = "400 " + (big ? 21 : 14) + "px TVText,sans-serif"; cx.fillText(tr("Nothing scheduled yet"), x0 + 14, y + h * .6); }
  cx.restore();
}
const guide = { off: 0, row: 1 };
const guideAt = () => now() + guide.off * 60;
function guideScreen(p, t) {
  const big = !wide.matches, at = guideAt(), ch = chan(guide.row), sel = airing(ch, at), span = (big ? 40 : 58) * 60, from = at - span * .16;
  p.wash("#0f1219"); const sw = big ? 236 : 220, sh = sw * .75;
  cx.save(); cx.beginPath(); cx.roundRect(640 - sw - 22, 22, sw, sh, 8); cx.clip(); cx.translate(640 - sw - 22, 22); cx.scale(sw / 640, sw / 640); if (sel) { p.frame(at - sel.start); byId[sel.show].draw(p, at - sel.start, { i: sel.ep, dur: sel.end - sel.start }); } else testcard(p, ch, t); cx.restore();
  cx.textAlign = "left"; cx.textBaseline = "alphabetic"; const w = 640 - sw - 22 - 24 - 20;
  const wrap = (str, x, y, lh, lines) => { let l = "", n = 0; if (HEBREW.test(str)) { x += w; cx.textAlign = "right"; } else cx.textAlign = "left"; for (const word of str.split(" ")) { if (cx.measureText(l + word).width > w && l) { cx.fillText(l.trim(), x, y + n * lh); l = ""; if (++n >= lines) return n; } l += word + " "; } cx.fillText(l.trim(), x, y + n * lh); return n + 1; };
  cx.fillStyle = "#ffb547"; cx.font = "700 " + (big ? 22 : 15) + "px TVText,sans-serif"; cx.fillText(station.brand.slice(0, 26), 24, big ? 46 : 42);
  cx.fillStyle = "#f0ede6"; cx.font = HEAVY + " " + (big ? 31 : 27) + "px TVText,sans-serif";
  if (sel) { const s = byId[sel.show], n = wrap(s.name, 24, big ? 88 : 80, big ? 34 : 31, 2); cx.fillStyle = "#c4c8d3"; cx.font = "400 " + (big ? 21 : 15.5) + "px TVText,sans-serif"; cx.textAlign = "left"; cx.fillText(tr("{0} to {1}", hm(sel.start), hm(sel.end)), 24, (big ? 94 : 82) + n * (big ? 34 : 31) - (big ? 4 : 6)); if (!big) wrap(s.desc, 24, 82 + n * 31 + 20, 21, 2); cx.textAlign = "left"; } else cx.fillText(tr("Nothing yet"), 24, 84);
  const top = 22 + sh + (big ? 40 : 38), rows = 5, rh = (480 - top - 12) / rows, x0 = big ? 62 : 178;
  cx.fillStyle = "#a9b0c2"; cx.font = "600 " + (big ? 19 : 13) + "px TVText,sans-serif"; const step = big ? 1200 : 900;
  for (let k = Math.ceil(from / step) * step; k < from + span; k += step) { const x = x0 + (k - from) / span * (640 - x0); if (x < 600) { cx.fillText(hm(k), x + 4, top - 9); } cx.fillStyle = "#252b3a"; cx.fillRect(x, top - 20, 1.5, 480 - top); cx.fillStyle = "#a9b0c2"; }
  station.channels.forEach((c, i) => { const y = top + i * rh, h = rh - 5, on = c.no === guide.row;
    cx.fillStyle = on ? "#f0ede6" : "#8b93a7"; cx.font = HEAVY + " " + (big ? 25 : 17) + "px TVText,sans-serif"; cx.fillText(c.no, 22, y + h * .64); if (!big) { cx.font = (on ? 700 : 500) + " 13.5px TVText,sans-serif"; cx.fillText(c.name.slice(0, 17), 44, y + h * .62); }
    lane(c, t, from, span, y, h, x0, 640, big, on ? sel : null); });
  const X = x0 + (now() - from) / span * (640 - x0); if (X > x0 && X < 640) { cx.fillStyle = "#ff6a45"; cx.fillRect(X - 1.5, top - 6, 3, 480 - top); }
}
let identAt = 0; const logoBuf = document.createElement("canvas"); logoBuf.width = logoBuf.height = 420; const lbx = logoBuf.getContext("2d");
const IDENT = [["#FFE3B0", "#FFD488", INK], ["#CDEBF7", "#B2DDF0", INK], ["#122349", "#1B3266", "#fff"], ["#241238", "#34194f", "#fff"]];
function ident(p, t) {
  const e = calm.matches ? 3 : osd() - identAt, no = 1 + floor(Math.max(0, e) / 7) % 4, [wall, rays, ink] = IDENT[no - 1], k = clamp((e % 7) / 1.7, 0, 1); p.frame(t);
  p.wash(wall);
  cx.save(); cx.translate(320, 200); cx.rotate(calm.matches ? 0 : e * .06); cx.fillStyle = rays; for (let i = 0; i < 12; i++) { cx.rotate(Math.PI / 6); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(620, -76); cx.lineTo(620, 76); cx.fill(); } cx.restore();
  drawLogo(lbx, 420, no, station.brand, chan(no).name, k); const s = 268 + Math.sin(Math.min(1, k * 1.2) * Math.PI) * 18; cx.save(); cx.shadowColor = "rgba(0,0,0,.35)"; cx.shadowBlur = 26; cx.shadowOffsetY = 12; cx.drawImage(logoBuf, 320 - s / 2, 190 - s / 2, s, s); cx.restore();
  if (k > .8) p.text(tr("You're watching"), 320, 356, 17, ink, { align: "center" });
  if (k > .9) { if (/[^\x20-\x7eŌō]/.test(station.brand) && !FOREIGN.test(station.brand)) { cx.fillStyle = ink; cx.font = HEAVY + " 38px TVText,sans-serif"; cx.textAlign = "center"; cx.fillText(station.brand, 320, 426, 560); } else p.text(station.brand || "My TV", 320, 390, 32, ink, { align: "center", max: 560 }); }
}
const link = { step: 0, text: "" }, ADDRESS = "http://192.168.1.25:8000/tv";
function connect(p, t) {
  const F = (w, s) => { cx.font = w + " " + s + "px TVText,sans-serif"; }; cx.textAlign = "left"; cx.textBaseline = "alphabetic";
  if (link.step === 2) {
    const a = chan(clamp(tv.ch, 1, 4)); p.wash("#0f1219"); cx.save(); cx.beginPath(); cx.roundRect(296, 66, 320, 240, 10); cx.clip(); cx.translate(296, 66); cx.scale(.5, .5); programme(p, a, now()); cx.restore();
    cx.fillStyle = "#ffb547"; F(+HEAVY, 24); cx.fillText(station.brand.slice(0, 22), 24, 44); const g = airing(a, now());
    station.channels.forEach((c, i) => { const y = 66 + i * 74, on = c === a; cx.fillStyle = on ? "#222838" : "#141821"; cx.beginPath(); cx.roundRect(20, y, 256, 66, 11); cx.fill(); cx.drawImage(tiles[i], 28, y + 8, 50, 50); cx.fillStyle = "#f0ede6"; F(700, 17); cx.fillText(c.no + "  " + c.name, 90, y + 29, 178); const n = airing(c, now()); cx.fillStyle = "#a9b0c2"; F(400, 14.5); cx.fillText(n ? byId[n.show].name : tr("Nothing on yet"), 90, y + 50, 178); });
    cx.fillStyle = "#f0ede6"; F(+HEAVY, 23); cx.fillText(byId[g.show].name, 298, 344, 320); cx.fillStyle = "#c4c8d3"; F(400, 17); cx.fillText(tr("{0}, until {1}", byId[g.show].eps[g.ep], hm(g.end)), 298, 370, 320); const n = after(a, g); cx.fillStyle = "#a9b0c2"; F(400, 16); cx.fillText(tr("Next: {0}", byId[n.show].name), 298, 400, 320); return;
  }
  if (link.step === 1) {
    p.wash("#16233c"); cx.fillStyle = "#fff"; F(+HEAVY, 32); cx.fillText(tr("Add a playlist"), 48, 92); cx.fillStyle = "#b9c6de"; F(400, 19); cx.fillText(tr("Playlist address"), 48, 152);
    cx.fillStyle = "#0d1628"; cx.beginPath(); cx.roundRect(48, 168, 544, 66, 10); cx.fill(); cx.strokeStyle = "#5ad1ff"; cx.lineWidth = 3; cx.stroke(); cx.fillStyle = "#fff"; cx.font = "600 27px ui-monospace,Consolas,Menlo,monospace"; const s = link.text.slice(-34); cx.fillText(s, 66, 210); if (t % 1 < .55) cx.fillRect(68 + cx.measureText(s).width, 184, 3, 34);
    const ok = link.text === ADDRESS; cx.fillStyle = ok ? "#5ad1ff" : "#2b3d5f"; cx.beginPath(); cx.roundRect(48, 262, 190, 58, 10); cx.fill(); cx.fillStyle = ok ? "#0d1628" : "#93a3c0"; F(750, 21); cx.textAlign = "center"; cx.fillText(tr(ok ? "Loading" : "Add"), 143, 298, 176); cx.textAlign = "left"; if (link.text && !ADDRESS.startsWith(link.text)) { cx.fillStyle = "#ffb3a0"; F(500, 18); cx.fillText(tr("Check that against your computer"), 262, 298, 340); } return;
  }
  p.wash("#101b30"); cx.fillStyle = "#fff"; F(+HEAVY, 30); cx.fillText(tr("Your apps"), 44, 84); cx.fillStyle = "#b9c6de"; F(500, 19); cx.textAlign = "right"; cx.fillText(hm(now()), 596, 82); cx.textAlign = "left";
  const pulse = 1 + Math.max(0, Math.sin(t * 2.4)) * .05; [["#7a4dc4"], ["#2b8f7f"], ["#5ad1ff", 1], ["#c9574a"], ["#38517d"], ["#38517d"]].forEach((a, i) => { const x = 44 + i % 3 * 190, y = 116 + floor(i / 3) * 142, on = a[1]; cx.save(); cx.translate(x + 86, y + 58); if (on) cx.scale(pulse, pulse); cx.fillStyle = a[0]; cx.beginPath(); cx.roundRect(-86, -58, 172, 116, 13); cx.fill(); if (on) { cx.strokeStyle = "#fff"; cx.lineWidth = 5; cx.stroke(); cx.fillStyle = "#0d1628"; cx.beginPath(); cx.moveTo(-14, -34); cx.lineTo(20, -14); cx.lineTo(-14, 6); cx.fill(); F(750, 20); cx.textAlign = "center"; cx.fillText(tr("IPTV app"), 0, 38, 160); cx.textAlign = "left"; } else { cx.fillStyle = "rgba(255,255,255,.2)"; i % 2 ? cx.fillRect(-22, -22, 44, 44) : (cx.beginPath(), cx.arc(0, 0, 25, 0, 7), cx.fill()); } cx.restore(); });
  cx.fillStyle = "#b9c6de"; F(400, 18); cx.fillText(tr("Installed. Press OK to open it."), 44, 440);
}
function night(p, t) {
  p.frame(t); p.wash("#17142e"); for (let i = 0; i < 40; i++) p.wash(rnd(i) > .7 && Math.sin(t * 1.6 + i) > 0 ? "#fff" : "#7d74b5", rnd(i) * 640, rnd(i + 70) * 330, 2.6, 2.6);
  p.oval(486, 116, 44, 44, "#F6E9C8", INK, 5); p.oval(504, 104, 38, 38, "#17142e", 0, 0);
  p.blob([[-40, 420], [120, 356], [300, 388], [470, 350], [700, 400], [700, 540], [-40, 540]], "#2C2653", INK, 5);
  p.at(214, 388, 1, () => { p.poly([[-62, 0], [-62, -56], [0, -98], [62, -56], [62, 0]], "#4B3F86"); p.box(-16, -44, 32, 28, t % 9 > 7 ? "#2C2653" : "#FFC871"); p.line([[30, -76], [30, -122]], INK, 5, false); p.line([[10, -112], [50, -112]], INK, 5, false); p.line([[16, -124], [44, -124]], INK, 5, false); });
  p.text(tr("That's all from us"), 320, 180, 30, "#fff", { align: "center", max: 520 }); p.text(tr("Good night"), 320, 234, 22, "#FFB547", { align: "center" }); if (!/[^\x20-\x7eŌō]/.test(station.brand) || FOREIGN.test(station.brand)) p.text(station.brand, 320, 430, 17, "#B7A9E8", { align: "center", max: 500 });
}
const tiles = station.channels.map(() => { const c = document.createElement("canvas"); c.width = c.height = 128; return c; });

function picture() {
  const t = now(), o = osd(), p = pen; pen.still = calm.matches; cx.setTransform(tvc.width / 640, 0, 0, tvc.height / 480, 0, 0);
  const mode = tv.free ? "tv" : tv.mode, sw = o - tv.switched;
  if (!calm.matches && sw < .34) hiss();
  else if (mode === "guide") guideScreen(p, t); else if (mode === "ident") ident(p, t); else if (mode === "connect") connect(p, t); else if (mode === "night") night(p, t);
  else programme(p, chan(tv.ch), t);
  if (here === "top" && mode === "mine" && tv.ch === 5 && five.shows.length && sw > .34) { cx.save(); cx.globalAlpha = .92; cx.drawImage($("#mk-logo"), 532, 24, 84, 84); cx.restore(); }   // your logo, in the corner like a station's
  else if ((mode === "tv" || mode === "mine") && o < tv.osd) {
    const c = chan(tv.ch), a = airing(c, t); p.frame(t); p.text(tv.ch, 606, 26, 56, INK, { align: "right", w: 19 }); p.k = 0; p.text(tv.ch, 606, 26, 56, "#FFB547", { align: "right", w: 9 }); p.text(c.name || tr("Channel {0}", c.no), 604, 100, 18, "#fff", { align: "right", edge: INK });
    if (a) p.text(tr("Until {0}", hm(a.end)), 604, 130, 14, "#fff", { align: "right", edge: INK });
  }
  if ((mode === "tv" || mode === "mine") && o - tv.noteAt < 4.6 && sw > .34) { p.k = 5; const w = Math.min(590, p.measure(tv.note.toUpperCase(), 18)) + 44; p.box(320 - w / 2, 352, w, 50, "#FFB547"); p.text(tv.note, 320, 368, 18, INK, { align: "center", max: 560 }); }
  if (o - tv.volAt < 2) { p.frame(t); p.wash("rgba(10,10,14,.72)", 24, 26, 292, 48); p.text(tr("Vol"), 38, 41, 18, "#fff", { max: 60 }); for (let i = 0; i < 10; i++) p.wash(i < tv.vol ? "#FFB547" : "rgba(255,255,255,.22)", 104 + i * 20, 38, 13, 24); }
  sleepNote(p, t);
}

/* the sleep timer's writing, over whatever is on */
function sleepNote(p, t) {
  const left = Math.ceil(tv.sleepEnd - t), last = tv.sleepEnd && left <= 10; if (!last && osd() - tv.sleepAt > 4) return;
  const y = osd() - tv.volAt < 2 ? 82 : 20, a = last ? tr("Sleep {0}", "0:" + String(Math.max(0, left)).padStart(2, "0")) : tv.sleep ? tr("Sleep {0}", tv.sleep) : tr("Sleep off"), b = tv.sleep && !last ? tr("Off at {0}", hm(tv.sleepEnd)) : "";
  p.frame(t); p.wash("rgba(10,10,14,.94)", 22, y, Math.max(214, p.measure(a.toUpperCase(), 32), p.measure(b.toUpperCase(), 18)) + 36, b ? 92 : 62); p.text(a, 40, y + 15, 32, "#FFB547", { w: 5.4 }); if (b) p.text(b, 40, y + 60, 18, "#fff");
}

/* the light it throws on the wall */
const glow = $("#glow"), gx = glow.getContext("2d"), tiny = document.createElement("canvas"); tiny.width = 8; tiny.height = 6; const tx = tiny.getContext("2d", { willReadFrequently: true }); let lit = [30, 30, 40];
function light() {
  if (!wide.matches) return; let r = 0, g = 0, b = 0;
  if (tv.on) { tx.drawImage(tvc, 0, 0, 8, 6); const d = tx.getImageData(0, 0, 8, 6).data; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } r /= 48; g /= 48; b /= 48; }
  lit = lit.map((v, i) => mix(v, [r, g, b][i], .3)); const c = lit.map(Math.round).join(); gx.clearRect(0, 0, 48, 42); const q = gx.createRadialGradient(22, 21, 3, 24, 21, 21); q.addColorStop(0, "rgba(" + c + ",.55)"); q.addColorStop(.5, "rgba(" + c + ",.2)"); q.addColorStop(1, "rgba(" + c + ",0)"); gx.fillStyle = q; gx.fillRect(0, 0, 48, 42);
}

/* ── controls ── */
const kc = $("#k-ch"), kv = $("#k-vol"), kp = $("#k-pow");
function turnKnobs() { kc.style.setProperty("--a", tv.ang + "deg"); kv.style.setProperty("--a", tv.vol * 27 - 135 + "deg"); kc.setAttribute("aria-valuenow", tv.ch); kv.setAttribute("aria-valuenow", tv.vol); kv.setAttribute("aria-valuetext", tv.vol ? tr("Volume {0}", tv.vol) : tr("Muted")); const a = airing(chan(tv.ch), now()); kc.setAttribute("aria-valuetext", a ? tr("Channel {0}, {1}, {2}", tv.ch, chan(tv.ch).name, byId[a.show].name) : tr("Channel {0}, {1}, empty", tv.ch, chan(tv.ch).name)); }
function tune(n, dir, quiet) {
  n = (n + 4) % 5 + 1; const o = osd();
  if (n === tv.ch && !quiet) { tv.osd = o + 3; return; }
  const away = tv.left[n] ? now() - tv.left[n] : 0; tv.left[tv.ch] = now();
  tv.ang += (((n - tv.ch) * 72 + 540) % 360 - 180) || 0; tv.ch = n; tv.switched = o; tv.osd = o + 4; tv.noteAt = -9;
  if (!tv.on && !(quiet && tv.asleep)) power(true, true);   // scrolling past doesn't wake a set that fell asleep
  const a = airing(chan(n), now());
  if (!quiet && away > 2.5 && a) { tv.note = away < 100 ? tr("You missed {0} seconds", Math.round(away)) : tr("You missed {0} minutes", Math.round(away / 60)); tv.noteAt = o; say(tr("{0} of channel {1}.", tv.note, n)); }
  if (!quiet) { tv.free = tv.mode !== "tv" && tv.mode !== "mine" ; }
  turnKnobs(); airList(true); sound.click();
}
function step(d) {
  if (tv.on && tv.mode === "guide" && !tv.free) { guide.row = (guide.row + d + 4) % 5 + 1; tv.ang += d * 72; sound.click(); kc.style.setProperty("--a", tv.ang + "deg"); picked(); return; }
  if (tv.on && tv.mode === "connect" && link.step === 2 && !tv.free) { const n = (tv.ch + d + 3) % 4 + 1; tv.ang += d * 72; tv.ch = n; sound.click(); turnKnobs(); return; }
  tune(tv.ch + d, d);
}
function volume(v) { if (tv.asleep) power(true, true); v = clamp(Math.round(v), 0, 10); if (v !== tv.vol) { tv.vol = v; turnKnobs(); } tv.volAt = osd(); sound.volume(); }
function power(on, silent) {
  if (tv.on === on) return; tv.on = on; tvc.style.animation = tvc.style.opacity = ""; tv.asleep = false; setSleep(0); tv.sleepAt = -9; set.classList.remove("slept"); set.classList.toggle("off", !on); set.classList.toggle("on", on); kp.setAttribute("aria-pressed", on); sound.click(); sound.volume();
  if (!on) tv.offAt = now(); else if (!silent) { const s = Math.round(now() - tv.offAt); tv.osd = osd() + 4; if (s > 1 && airing(chan(tv.ch), now())) { tv.note = s < 100 ? tr(s === 1 ? "Off for {0} second. It carried on" : "Off for {0} seconds. It carried on", s) : tr("Off for {0} minutes. It carried on", Math.round(s / 60)); tv.noteAt = osd() + .3; } }
  say(tr(on ? "Television on." : "Television off. The channels carry on."));
}
/* the sleep timer: off, 15, 30, 60. It's a real one, so it goes by the clock even when this tab is in the background */
const ks = $("#k-sleep"), lamps = $$(".lamps circle"), room = document.documentElement.classList, NAPS = [0, 15, 30, 60];
function setSleep(min) {
  tv.sleep = min; tv.sleepEnd = min ? now() + min * 60 : 0; tv.sleepAt = osd(); room.toggle("sleepy", !!min); room.remove("late");
  lamps.forEach((l, i) => l.classList.toggle("lit", NAPS[i + 1] === min)); ks.classList.toggle("lit", !!min); ks.setAttribute("aria-label", min ? tr("Sleep timer, {0} minutes", min) : tr("Sleep timer, off"));
}
ks.addEventListener("click", () => {
  if (tv.asleep) { power(true); return; }
  const min = tv.on ? NAPS[(NAPS.indexOf(tv.sleep) + 1) % 4] : 15; if (!tv.on) power(true, true);
  setSleep(min); sound.click(); say(min ? tr("Sleep timer set to {0} minutes.", min) : tr("Sleep timer off.")); if (calm.matches) picture();
});
function nod() {
  const left = tv.sleepEnd - now(); if (left < 60) room.add("late"); if (left > 0) return;
  power(false); tv.asleep = true; room.add("sleepy", "late"); set.classList.add("slept"); say(tr("The sleep timer switched the television off. Press anything to wake it."));
}
document.addEventListener("click", () => { if (tv.asleep) power(true); });
document.addEventListener("keydown", e => { if (tv.asleep && e.key === "Escape") power(true); });

function knob(el, get, opts) {
  let from, last, acc, moved, start;
  const angle = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  el.addEventListener("pointerdown", e => { if (e.button) return; el.setPointerCapture(e.pointerId); last = angle(e); acc = 0; moved = 0; from = get(); start = [e.clientX, e.clientY]; el.classList.add("held"); });
  el.addEventListener("pointermove", e => { if (last === undefined) return; const a = angle(e); let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a; if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 5 && !moved) return; moved += Math.abs(d); acc += d; opts.drag(acc, from, el); });
  const end = e => { if (last === undefined) return; last = undefined; el.classList.remove("held"); if (moved < 6 && e.type === "pointerup") opts.tap(e); turnKnobs(); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  let wheelAt = 0, sum = 0; el.addEventListener("wheel", e => { e.preventDefault(); sum += e.deltaY; const t = performance.now(); if (Math.abs(sum) < 30 || t - wheelAt < opts.gap) return; opts.step(sum > 0 ? 1 : -1); wheelAt = t; sum = 0; }, { passive: false });
  el.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowUp: opts.up, ArrowLeft: -1, ArrowDown: -opts.up }[e.key]; if (d) { e.preventDefault(); opts.step(d); } else if (/^[1-5]$/.test(e.key) && el === kc) tune(+e.key); else if (e.key === "Home" || e.key === "End") { e.preventDefault(); el === kc ? tune(e.key === "Home" ? 1 : 5) : volume(e.key === "Home" ? 0 : 10); } });
}
let clicks = 0;
knob(kc, () => { clicks = 0; return tv.ang; }, { up: 1, gap: 170, step, tap: () => step(1),
  drag(acc, from) { const n = Math.round(acc / 40); while (clicks < n) { clicks++; step(1); } while (clicks > n) { clicks--; step(-1); } kc.style.setProperty("--a", from + acc * 1.8 + "deg"); } });
knob(kv, () => tv.vol, { up: 1, gap: 30, step: d => volume(tv.vol + d), tap: () => volume(tv.vol >= 10 ? 0 : tv.vol ? tv.vol + 2 : 4), drag: (acc, from) => volume(from + acc / 27) });
kp.addEventListener("click", () => power(!tv.on));

/* ── sound: off until somebody turns it up. Every show has its own little tune, and that runs by the clock too ── */
const sound = (() => {
  let ac, out, timer, next = 0;
  const open = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createGain(); out.gain.value = 0; const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2300; out.connect(lp).connect(ac.destination); } if (ac.state === "suspended") ac.resume(); return true; };
  const level = () => tv.on && !document.hidden && shown ? Math.pow(tv.vol / 10, 1.6) * .32 * (tv.sleepEnd ? clamp((tv.sleepEnd - now()) / 30, 0, 1) : 1) : 0;   // it goes quiet before it goes off
  function pump() {
    if (!ac || !level()) return; const a = airing(chan(tv.ch), now()), m = tv.free ? "tv" : tv.mode; if (!a || (m !== "tv" && m !== "mine")) return;
    const [bpm, wave, notes] = byId[a.show].tune, len = 30 / bpm, lead = now() + .22; let i = Math.ceil((Math.max(next, now()) - a.start) / len);
    for (; a.start + i * len < lead; i++) { const at = ac.currentTime + a.start + i * len - now(); next = a.start + (i + .5) * len; const lift = floor(i / 32) % 2 ? 5 : 0;
      [[notes[i % notes.length], wave, .5, len * .9, 1], i % 4 ? null : [notes[floor(i / 4) * 4 % notes.length], "triangle", .55, len * 1.7, .5]].forEach(n => { if (!n || n[0] === null || n[0] === undefined) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = n[1]; o.frequency.value = 220 * Math.pow(2, (n[0] + lift) / 12) * n[4]; const v = n[2] * (n[1] === "square" ? .35 : 1); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(.001, at + n[3]); o.connect(g).connect(out); o.start(at); o.stop(at + n[3] + .02); }); }
  }
  return {
    volume() { if (tv.vol && !open() || !ac) return; out.gain.setTargetAtTime(level(), ac.currentTime, .03); if (!timer) timer = setInterval(() => { out.gain.setTargetAtTime(level(), ac.currentTime, .05); pump(); }, 90); },
    click() { if (!ac || !tv.vol) return; next = 0; const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .22, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .3 * (1 - i / d.length); n.buffer = b; n.connect(out); n.start(); },
  };
})();

/* ── the set moves between the empty spots left for it in the layout ── */
const secs = $$(".sec"); let spots = [], B = 600, here = "", shown = true;
function measure() {
  if (!wide.matches) { set.style.transform = ""; set.style.removeProperty("--B"); return; }
  const base = $(".show").getBoundingClientRect().left;
  spots = secs.map(s => { const r = $(".spot", s).getBoundingClientRect(), q = s.getBoundingClientRect(); return { x: r.left - base, w: r.width, y: Math.round((innerHeight - r.width * .87) / 2 + innerHeight * .01), sec: s }; });
  B = Math.ceil(Math.max(...spots.map(s => s.w))); set.style.setProperty("--B", B + "px"); place();
}
const copies = $$(".sec .copy");
function place() {
  const vh = innerHeight, mid = wide.matches ? vh * .5 : vh * .72; let cur = secs[0], tops = secs.map(s => s.getBoundingClientRect().top);
  tops.forEach((t, i) => { if (t < mid) cur = secs[i]; });
  if (cur.id !== here) enter(cur);
  if (!wide.matches || !spots.length) { copies.forEach(c => c.style.opacity = ""); return; }
  let i = 0; tops.forEach((t, k) => { if (t <= vh * .92) i = k; }); const a = spots[Math.max(0, i - 1)], b = spots[i]; let k = i ? clamp((vh * .92 - tops[i]) / (vh * .84), 0, 1) : 1; k = calm.matches ? (k > .5 ? 1 : 0) : ease(k);
  const w = mix(a.w, b.w, k), x = mix(a.x, b.x, k), y = mix(a.y, b.y, k); set.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + (w / B).toFixed(4) + ")";
  copies.forEach(c => { const r = c.getBoundingClientRect(), over = Math.min(r.right, x + w * .985) - Math.max(r.left, x + w * .015); c.style.opacity = c.contains(document.activeElement) ? "" : 1 - clamp((over - 12) / 70, 0, 1); });   // words step aside while the set walks past
}
function enter(sec) {
  const first = !here || settling; here = sec.id; tv.mode = sec.dataset.mode; tv.free = settling && !!(S && S.free); stage.dataset.m = tv.mode; identAt = osd() - (settling ? 1.7 : 0); tv.noteAt = -9;
  if (first) return; tv.switched = osd();
  if (tv.mode === "mine" && tv.ch !== 5) { tune(5, 1, true); } else if (here === "live-tv" && tv.ch === 5) tune(1, 1, true);
  if (tv.mode === "guide") { guide.row = tv.ch; picked(); }
}
let ticking = false; addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; place(); }); } }, { passive: true });
addEventListener("resize", measure); wide.addEventListener("change", measure);
new IntersectionObserver(e => { shown = e[0].isIntersecting; }).observe(stage);

/* ── on air ── */
const air = $("#air"), minis = [];
station.channels.slice(0, 4).forEach(c => {
  const b = document.createElement("button"); b.type = "button"; b.className = "ch"; b.innerHTML = '<canvas width="192" height="144" aria-hidden="true"></canvas><span><span class="ch-t"><b>' + c.no + '</b><span>' + c.name + '</span><span></span></span><span class="ch-n"></span><span class="bar"><i></i></span><span class="ch-x"></span></span>';
  b.onclick = () => { if (tv.ch === c.no) { tv.osd = osd() + 3; } else tune(c.no); }; air.append(b); const k = $("canvas", b).getContext("2d", { alpha: false }); k.scale(.3, .3); minis.push({ b, c, p: new Pen(k), key: "" });
});
function airList(only) { const t = now(); minis.forEach(m => { const a = airing(m.c, t); m.b.classList.toggle("tuned", tv.on && tv.ch === m.c.no); if (only === true) return; const s = byId[a.show], key = a.start; if (m.key !== key) { m.key = key; const n = after(m.c, a); $(".ch-n", m.b).innerHTML = esc(s.name) + " <small>" + esc(s.eps[a.ep]) + "</small>"; $(".ch-x", m.b).textContent = tr("Next at {0}, {1}", hm(n.start), byId[n.show].name); } $(".ch-t span:last-child", m.b).textContent = mmss(t - a.start) + " / " + mmss(a.end - a.start); $(".bar i", m.b).style.transform = "scaleX(" + (t - a.start) / (a.end - a.start) + ")"; }); }
let miniI = 0; function mini() { const m = minis[miniI++ % 4], t = now(), a = airing(m.c, t); m.p.still = calm.matches; m.p.frame(t - a.start); byId[a.show].draw(m.p, t - a.start, { i: a.ep, dur: a.end - a.start }); }
let airSeen = false; new IntersectionObserver(e => { airSeen = e[0].isIntersecting; if (airSeen) for (let i = 0; i < 4; i++) mini(); }).observe(air);

/* ── the guide ── */
const ahead = $("#ahead");
function picked() { const t = guideAt(), c = chan(guide.row), a = airing(c, t), s = a && byId[a.show]; $("#ahead-out").textContent = guide.off < 1 ? tr("Now") : tr("{0}, {1}", day(t), hm(t)); ahead.setAttribute("aria-valuetext", $("#ahead-out").textContent); $("#picked").innerHTML = a ? "<b>" + esc(s.name) + "</b><span>" + esc(s.eps[a.ep]) + "</span><span>" + tr("{0}, {1} to {2} on {3}, {4}", day(a.start), hm(a.start), hm(a.end), c.no, esc(c.name)) + "</span>" : "<b>" + esc(c.name) + "</b><span>" + tr("Nothing scheduled yet. You'll fill this one further down.") + "</span>"; }
ahead.addEventListener("input", () => { guide.off = +ahead.value; tv.free = false; picked(); });
(() => { const scr = $("#scr"); let x, o; scr.addEventListener("pointerdown", e => { if (tv.mode !== "guide" || tv.free || !tv.on) return; x = e.clientX; o = guide.off; scr.setPointerCapture(e.pointerId); scr.classList.add("drag"); });
  scr.addEventListener("pointermove", e => { if (x === undefined) return; guide.off = clamp(o - (e.clientX - x) / scr.getBoundingClientRect().width * 125, 0, 2880); ahead.value = guide.off; picked(); });
  const end = () => { x = undefined; scr.classList.remove("drag"); }; scr.addEventListener("pointerup", end); scr.addEventListener("pointercancel", end); })();

/* ── posters ── */
function poster(s, w = 174) { const c = document.createElement("canvas"); c.width = w; c.height = w * 4 / 3; c.setAttribute("aria-hidden", "true"); const x = c.getContext("2d"), p = new Pen(x), [t, px, py, pw] = s.poster, k = w / pw; x.scale(k, k); x.translate(pw / 2 - px, pw * 2 / 3 - py); p.frame(t); p.still = true; const say = p.say; p.say = () => {}; s.draw(p, t, { i: 0, dur: 600 }); p.say = say; return c; }

/* ── the empty library ── */
const lib = [], five = chan(5), q = $("#q"), found = $("#found"), libEl = $("#lib");
function search() {
  const v = q.value.trim().toLowerCase(), hit = SHOWS.filter(s => s.name.toLowerCase().includes(v) || s.en.toLowerCase().includes(v)).sort((a, b) => lib.includes(a.id) - lib.includes(b.id)).slice(0, innerHeight < 700 || !wide.matches ? 3 : 4); found.textContent = "";
  if (!hit.length) { found.innerHTML = '<p class="fine">' + tr("Nothing by that name on this page. Try “fish”, “bus” or “soup”.") + '</p>'; return; }
  hit.forEach(s => { const r = document.createElement("div"); r.className = "res"; r.append(poster(s, 88)); const d = document.createElement("div"); d.innerHTML = "<b>" + s.name + "</b><span>" + s.desc + "</span>"; r.append(d); if (lib.includes(s.id)) { const e = document.createElement("em"); e.textContent = tr("Added"); r.append(e); } else { const b = document.createElement("button"); b.type = "button"; b.textContent = tr("Add"); b.setAttribute("aria-label", tr("Add {0}", s.name)); b.onclick = () => { add(s.id); const nx = $("button", found); nx && nx.focus({ preventScroll: true }); }; r.append(b); } found.append(r); });
}
function shelf() { if (!lib.length) { libEl.textContent = tr("Your library is empty. Search above to add a show."); return; } const have = $$("canvas", libEl).length; if (!have) libEl.textContent = ""; lib.slice(have).forEach(id => { const c = poster(byId[id], 114); c.removeAttribute("aria-hidden"); c.setAttribute("role", "img"); c.setAttribute("aria-label", byId[id].name); libEl.append(c); }); }
function add(id) { if (!lib.includes(id)) lib.push(id); shelf(); search(); if (!five.shows.includes(id)) toggle(id); }
q.addEventListener("input", search);

/* ── channel five ── */
const cards = $("#cards"), cardOf = {};
function toggle(id, on = !five.shows.includes(id)) { const was = five.shows.length; if (on === five.shows.includes(id)) return; five.shows = on ? five.shows.concat(id) : five.shows.filter(s => s !== id); replan(five); for (let i = 0; on && i < 40 && !soon().some(a => a.show === id); i++) replan(five);   // a new show turns up in the guide straight away
  if (tv.mode === "mine" && !tv.free) { if (tv.ch !== 5) tune(5, 1, true); else if (!was || !five.shows.length) tv.switched = osd(); tv.osd = osd() + 4; } paintCards(); upNext(); strip(); turnKnobs(); }
function level(id, d) { station.level[id] = clamp(station.level[id] + d, 0, 4); replan(five); paintCards(); strip(); upNext(); say(tr("{0}: {1}", byId[id].name, LEVELS[station.level[id]])); }
SHOWS.forEach(s => {
  const el = document.createElement("div"); el.className = "card"; el.style.setProperty("--card", s.col); el.append(poster(s)); const b = document.createElement("b"); b.textContent = s.name; el.append(b);
  const hit = document.createElement("button"); hit.type = "button"; hit.className = "card-b"; hit.setAttribute("aria-label", tr("{0} on channel 5", s.name)); el.append(hit);
  const f = document.createElement("div"); f.className = "freq"; f.innerHTML = '<button type="button" aria-label="' + esc(tr("Show {0} less", s.name)) + '">−</button><span class="meter" role="img">' + [7, 10, 13, 16, 19].map(h => '<i style="height:' + h / 19 * 100 + '%"></i>').join("") + '</span><button type="button" aria-label="' + esc(tr("Show {0} more", s.name)) + '">+</button>'; el.append(f);
  const [less, more] = $$("button", f); less.onclick = () => level(s.id, -1); more.onclick = () => level(s.id, 1); cards.append(el); cardOf[s.id] = el;
  let st, ghost, moved = false, hold;
  const move = e => { ghost.style.transform = "translate(" + (e.clientX - 48) + "px," + (e.clientY - 70) + "px) rotate(-4deg)"; set.classList.toggle("wants", over(e)); };
  const over = e => { const r = set.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
  const lift = e => { moved = true; ghost = poster(s, 192); ghost.className = "ghost"; document.body.append(ghost); el.classList.add("gone"); move(e); };
  const drop = e => { clearTimeout(hold); if (ghost) { if (e.type === "pointerup" && over(e)) toggle(s.id, true); ghost.remove(); ghost = null; } el.classList.remove("gone"); set.classList.remove("wants"); st = null; };
  hit.addEventListener("pointerdown", e => { if (e.button) return; st = [e.clientX, e.clientY]; moved = false; if (e.pointerType === "touch") hold = setTimeout(() => { if (st) { hit.setPointerCapture(e.pointerId); lift(e); navigator.vibrate && navigator.vibrate(12); } }, 260); });
  hit.addEventListener("pointermove", e => { if (!st) return; if (ghost) { move(e); return; } if (Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 7) { if (e.pointerType === "touch") { clearTimeout(hold); st = null; } else { hit.setPointerCapture(e.pointerId); lift(e); } } });
  hit.addEventListener("pointerup", drop); hit.addEventListener("pointercancel", drop); hit.addEventListener("touchmove", e => { if (ghost) e.preventDefault(); }, { passive: false }); hit.addEventListener("contextmenu", e => { if (ghost) e.preventDefault(); });
  hit.addEventListener("click", () => { if (moved) { moved = false; return; } toggle(s.id); });
});
function paintCards() { picks.forEach(b => b.setAttribute("aria-pressed", five.shows.includes(b.dataset.pick))); SHOWS.forEach(s => { const el = cardOf[s.id], on = five.shows.includes(s.id), l = station.level[s.id]; el.classList.toggle("in", on); $(".card-b", el).setAttribute("aria-pressed", on); $$(".meter i", el).forEach((i, k) => i.classList.toggle("on", k <= l)); $(".meter", el).setAttribute("aria-label", LEVELS[l]); $(".meter", el).title = LEVELS[l]; const b = $$(".freq button", el); b[0].disabled = l === 0; b[1].disabled = l === 4; }); }
const sc = $("#strip"), sx = sc.getContext("2d");
function strip(hi) {
  const t = now(), rows = 2, W = sc.width, H = sc.height, per = 24 * HOUR, rh = H / rows; sx.clearRect(0, 0, W, H); sx.fillStyle = "#141821"; for (let r = 0; r < rows; r++) { sx.beginPath(); sx.roundRect(0, r * rh + 5, W, rh - 10, 14); sx.fill(); }
  const count = {}; five.plan.forEach(a => { if (a.end < t || a.start > t + 48 * HOUR) return; count[a.show] = (count[a.show] || 0) + 1; for (let r = 0; r < rows; r++) { const l = (a.start - t - r * per) / per * W, e = (a.end - t - r * per) / per * W; if (e < 0 || l > W) continue; sx.save(); sx.beginPath(); sx.roundRect(0, r * rh + 5, W, rh - 10, 14); sx.clip(); sx.fillStyle = byId[a.show].col; sx.globalAlpha = hi && hi !== a.show ? .25 : 1; sx.fillRect(Math.max(0, l) + 1, r * rh + 5, e - Math.max(0, l) - 2, rh - 10); sx.restore(); } });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]), say = $("#strip-say"); if (!top.length) say.textContent = tr("Nothing scheduled yet"); else { const n = top.reduce((s, x) => s + x[1], 0), id = hi && count[hi] ? hi : top[0][0]; say.textContent = five.shows.length < 3 && five.shows.some(s => station.level[s] !== 2) ? tr(five.shows.length === 2 ? "Two shows just take turns. Add a third" : "One show has it all to itself") : tr("{0} programmes in 48 hours, {1} of them {2}", n, count[id], byId[id].name); }
}
sc.addEventListener("pointermove", e => { const r = sc.getBoundingClientRect(), row = e.clientY > r.top + r.height / 2 ? 1 : 0, a = airing(five, now() + ((rtl ? r.right - e.clientX : e.clientX - r.left) / r.width + row) * 24 * HOUR); if (!a) return; strip(a.show); $("#strip-say").textContent = tr("{0} {1}, {2}", day(a.start), hm(a.start), byId[a.show].name); }); sc.addEventListener("pointerleave", () => strip());
$("#strip-hours").innerHTML = "<span>" + tr("From now") + "</span><span>" + tr("The day after") + "</span>";
$("#ch-name").value = five.name;
$("#ch-name").addEventListener("input", e => { five.name = e.target.value.trim() || tr("Channel 5"); rename(); tv.osd = osd() + 4; });

/* ── the name: the field on the first screen and the big one further down are the same ── */
const brands = [$("#brand"), $("#brand-big")];
function topName(name) { const old = $(".top-name span"); if (old.textContent === name) return; const el = old.cloneNode(); el.textContent = name; old.replaceWith(el); }   // a fresh element, so a typed name is never translated
function rename() { const typed = brands[0].value.trim(); station.brand = typed || tr("My TV"); topName(typed || "Homemade TV"); station.channels.forEach((c, i) => drawLogo(tiles[i].getContext("2d"), 128, c.no, station.brand, c.name)); $$("[data-logo]").forEach(el => drawLogo(el.getContext("2d"), el.width, +el.dataset.logo, station.brand, chan(+el.dataset.logo).name)); const w = wordmark(station.brand), pl = $("#plate"); pl.textContent = w; const he = HEBREW.test(w); pl.setAttribute("direction", he ? "rtl" : "ltr"); pl.style.cssText = he ? "font-family:Arial,sans-serif;font-weight:700;letter-spacing:1px" : ""; pl.setAttribute("font-size", Math.min(23, 250 / w.length)); drawLogo($("#mk-logo").getContext("2d"), 128, 1, station.brand, five.name); }
brands.forEach(el => el.addEventListener("input", () => {
  brands.forEach(o => { if (o !== el) o.value = el.value; }); rename(); upNext();
  identAt = Math.max(identAt, osd() - 1.7); if (tv.mode === "ident") tv.free = false;   // the logo on the screen is already the new one
}));

/* ── the first screen: your shows, your name, and the guide filling up ── */
const picks = $$("[data-pick]"), mkGuide = $("#mk-guide"); let nextKey = "", demo = [];
picks.forEach(b => { const s = byId[b.dataset.pick]; b.append(poster(s, 96)); b.setAttribute("aria-label", s.name); b.title = s.name; b.onclick = () => { if (five.shows.includes(s.id)) toggle(s.id, false); else add(s.id); say(tr(five.shows.includes(s.id) ? "{0} is on your TV" : "{0} is off your TV", s.name)); }; });
function soon() { const list = []; let a = airing(five, now()); while (a && list.length < 3) { list.push(a); a = after(five, a); } return list; }
function upNext() {
  const list = soon();
  const key = list.map(x => x.show + x.start).join() + "|"; if (key === nextKey && list.length) return; const had = nextKey.split(/[,|]/); nextKey = key;
  mkGuide.innerHTML = [0, 1, 2].map(i => { const x = list[i]; if (!x) return '<li class="empty"><time>--:--</time><span>' + (i ? "" : tr("Nothing scheduled yet")) + '</span></li>'; const s = byId[x.show]; return '<li class="' + (i ? "" : "now ") + (had.includes(x.show + x.start) ? "" : "new") + '" style="--c:' + s.col + ';--i:' + i + '"><time>' + hm(x.start) + '</time><span>' + esc(s.name) + '</span>' + (i ? "" : '<em>' + tr("On now") + '</em>') + '</li>'; }).join("");
}
// once, on arrival: three shows go on one by one, so the idea reads without a click
const stopDemo = () => { demo.forEach(clearTimeout); demo = []; };
["#set", "#make", "#shows", "#channel"].forEach(s => ["pointerdown", "keydown"].forEach(t => $(s).addEventListener(t, stopDemo, true)));
const DEMO = ["olga", "moon", "bus"];
function startDemo() { DEMO.forEach((id, i) => { if (calm.matches) add(id); else demo.push(setTimeout(() => add(id), 1300 + i * 950)); }); }

/* ── connecting the TV ── */
const addr = $("#addr"); let typing;
function goStep(n) { link.step = n; $$("#steps li").forEach((li, i) => { li.classList.toggle("on", i === n); $("button", li).setAttribute("aria-expanded", i === n); }); tv.free = false; clearInterval(typing); if (n === 2) { if (tv.ch === 5) tv.ch = 1; turnKnobs(); } if (n === 1) { addr.value = link.text = ""; } if (here === "connect") tv.switched = osd(); requestAnimationFrame(place); }
$("#steps").addEventListener("click", e => { const b = e.target.closest("[data-step]"); if (b) goStep(+b.dataset.step); });
const typed = v => { link.text = v; if (v.trim().toLowerCase().replace(/\/$/, "") === ADDRESS || v.trim().toLowerCase() === ADDRESS.slice(7)) { link.text = ADDRESS; clearInterval(typing); setTimeout(() => { if (link.step === 1 && link.text === ADDRESS) { const had = document.activeElement === addr || document.activeElement === $("#addr-go"); goStep(2); say(tr("Connected. Your channels are on the TV.")); if (had) $('[data-step="2"]').focus({ preventScroll: true }); } }, 900); } };
addr.addEventListener("input", () => { clearInterval(typing); typed(addr.value); });
$("#addr-go").onclick = () => { clearInterval(typing); let i = 0; addr.value = ""; typing = setInterval(() => { addr.value = ADDRESS.slice(0, ++i); typed(addr.value); }, calm.matches ? 5 : 55); };

/* ── download, or send the link from a phone ── */
$$("[data-dl]").forEach(a => a.addEventListener("click", () => { const g = a.closest("[data-get]"); setTimeout(() => { $(".get-before", g).hidden = true; if (!$(".after", g)) { g.append($("#t-after").content.cloneNode(true)); $("[data-more]", g).onclick = e => { e.target.hidden = true; const r = $("[data-run]", g); r.hidden = false; r.focus(); }; $("[data-run]", g).onclick = e => { e.target.hidden = true; $(".smart-ok", g).hidden = false; $(".after", g).focus({ preventScroll: true }); }; } const w = $(".after", g); w.focus({ preventScroll: true }); if (wide.matches) w.scrollIntoView({ block: "nearest" }); }, 60); }));
$$("[data-send]").forEach(b => b.addEventListener("click", async () => { const url = "https://roninkray.github.io/tv/", old = tr("Send the link to my computer"); if (navigator.share) { try { await navigator.share({ title: "Homemade TV", text: tr("A TV station for my computer"), url }); } catch (e) {} return; } try { await navigator.clipboard.writeText(url); b.textContent = tr("Link copied"); } catch (e) { b.textContent = url.slice(8); } say(tr("Link copied")); setTimeout(() => { b.textContent = old; }, 4000); }));

/* ── keep what the visitor did through a change of language ── */
addEventListener("langswap", e => {
  if (demo.length) DEMO.forEach(add); stopDemo();
  const name = $("#ch-name").value;
  e.detail.tv = { brand: brands[0].value, name: name === tr("My channel") ? undefined : name, lib, shows: five.shows, plan: five.plan, level: station.level, ch: tv.ch, on: tv.on, free: tv.free, step: link.step, addr: addr.value, off: guide.off, row: guide.row, q: q.value };
});
function restore() {
  if (!S) { if (swapped) { lib.push(...DEMO); five.shows = DEMO.slice(); replan(five); } return; }
  brands.forEach(b => { b.value = S.brand; });
  lib.push(...S.lib); five.shows = S.shows; five.plan = S.plan; Object.assign(station.level, S.level);
  if (S.name !== undefined) { $("#ch-name").value = S.name; five.name = S.name.trim() || tr("Channel 5"); }
  q.value = S.q; guide.off = ahead.value = S.off; guide.row = S.row;
}

/* ── go ── */
let lastPic = 0, lastLight = 0, lastSec = -1e4, lastMini = 0, lastStrip = 0;
function frame(ms) {
  requestAnimationFrame(frame); if (document.hidden) return;
  if (tv.sleepEnd) nod();
  const still = calm.matches ? 1000 : 40;
  if (shown && ms - lastPic > still - 4) { lastPic = ms; if (tv.on || osd() - tv.switched < .5) picture(); }
  if (shown && ms - lastLight > 90) { lastLight = ms; light(); }
  if (airSeen && ms - lastMini > (calm.matches ? 1000 : 45)) { lastMini = ms; mini(); }
  if (ms - lastSec > 1000) { lastSec = ms; upNext(); $("#clock").textContent = new Date().toTimeString().slice(0, 5); if (airSeen) airList(); if (tv.mode === "guide") picked(); if (ms - lastStrip > 6e4) { lastStrip = ms; strip(); station.channels.forEach(c => { const e = c.plan[c.plan.length - 1]; if (e && e.end < now() + 48 * HOUR) c.mine ? replan(c) : schedule(c); }); } }
}
if (!wide.matches) { tvc.width = 640; tvc.height = 480; }   // lighter on phones
tv.ch = 5; tv.mode = "mine"; restore();
goStep(S ? S.step : 0); if (S) { tv.ch = S.ch; addr.value = link.text = S.addr; }
tv.ang = (tv.ch - 1) * 72;
if (S && !S.on) { tv.on = false; set.classList.add("off"); kp.setAttribute("aria-pressed", false); tvc.style.opacity = 0; } else set.classList.add("on");
rename(); search(); shelf(); paintCards(); strip(); upNext(); measure(); airList(); picked(); turnKnobs();
if (swapped) { tvc.style.animation = "none"; $$("canvas", libEl).forEach(c => { c.style.animation = "none"; }); $$("li", mkGuide).forEach(li => li.classList.remove("new")); }   // nothing arrives twice
else startDemo();
document.fonts && document.fonts.ready.then(() => { rename(); measure(); });
requestAnimationFrame(frame);
window.HomemadeTV = { tv, station, airing, guide, picture, chan };
})();
