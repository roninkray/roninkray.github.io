/* The programmes on the TV. Everything here is made up and drawn in code.
   Each show is draw(pen, t, ep): t is the seconds since the programme started, so the picture
   depends only on the clock. Leave a channel, come back, and it has got further. */
(function () {
"use strict";
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const rnd = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); };
const pick = (list, t, per) => list[floor(t / per) % list.length];
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const blend = (a, b, k) => { a = hex(a); b = hex(b); return "rgb(" + a.map((v, i) => Math.round(mix(v, b[i], k))).join() + ")"; };
const ramp = (stops, k) => { k = clamp(k, 0, .9999) * (stops.length - 1); const i = floor(k); return blend(stops[i], stops[i + 1], k - i); };
const INK = "#1b1418";
const tr = window.tr;
// the pen only knows Latin capitals: Hebrew and Russian are set in the system's own type
const FOREIGN = /[\u0400-\u04FF\u0590-\u05FF]/, HEBREW = /[\u0590-\u05FF]/;
const face = size => (document.documentElement.lang === "he" ? "700 " : "800 ") + size * 1.3 + "px " + (document.documentElement.lang === "he" ? "Arial" : "'Segoe UI',system-ui,Arial") + ",sans-serif";
function bidi(c) {   // Hebrew reads right to left on a canvas too
  if (c.bidi) return; c.bidi = true;
  ["fillText", "strokeText", "measureText"].forEach(k => { const f = c[k].bind(c); c[k] = (s, ...a) => { c.direction = HEBREW.test(s) ? "rtl" : "ltr"; return f(s, ...a); }; });
}

/* ── hand lettering: one-stroke capitals on a 4 × 6 grid ── */
const GLYPH = { A: "062046 1434", B: "06003041423303 3344453606", C: "4130100105163645", D: "06002041452606", E: "40000646 0333", F: "400006 0333",
  G: "41301001051636454323", H: "0006 4046 0343", I: "1016", J: "4045361605", K: "0006 4003 1346", L: "000646", M: "0600234046", N: "06004640",
  O: "103041453616050110", P: "06003041423303", Q: "103041453616050110 2446", R: "06003041423303 2346", S: "413010010212324445361605", T: "0040 2026",
  U: "000516364540", V: "002640", W: "0016233640", X: "0046 4006", Y: "002340 2326", Z: "00400646",
  0: "103041453616050110", 1: "112026", 2: "01103041420646", 3: "01103041423313 23334445361605", 4: "300444 3036", 5: "4000 0002 02324345361605",
  6: "413010010516364544331304", 7: "004016", 8: "1301103041331304051636454433", 9: "433313020110304145361605",
  ".": "1616", ",": "1507", "!": "1014 1616", "?": "01103041422324 2626", "'": "1012", "-": "1333", ":": "1212 1515", "/": "4006", "+": "0343 2125", "Ō": "103041453616050110" };
const ROUND = "BCDGJOPQRSU0235689?Ō";
const glyphs = {};
for (const ch in GLYPH) {
  const st = GLYPH[ch].split(" ").map(s => s.match(/../g).map(p => [+p[0], +p[1]]));
  const xs = st.flat().map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
  if (ch === "Ō") st.push([[1, -1.6], [3, -1.6]]);
  glyphs[ch] = { st: st.map(s => s.map(p => [p[0] - lo, p[1]])), w: hi - lo, round: ROUND.includes(ch) };
}

/* ── the pen: wobbly ink, redrawn a few times a second like cel animation ── */
class Pen {
  constructor(ctx) { this.c = ctx; this.k = 0; this.b = 0; this.still = false; bidi(ctx); }
  frame(t) { this.b = this.still ? 0 : floor(t * 6) % 3; this.k = 0; this.c.lineJoin = this.c.lineCap = "round"; }
  j(a) { const s = sin(++this.k * 78.233 + this.b * 37.719) * 43758.5453; return (s - floor(s) - .5) * 2 * a; }
  paint(fill, stroke, w) {
    const c = this.c;
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke !== 0 && w !== 0) { c.strokeStyle = stroke || INK; c.lineWidth = w || 4; c.stroke(); }
  }
  /* smooth closed shape through soft points */
  blob(pts, fill, stroke, w, j = 1.1) {
    const c = this.c, n = pts.length, q = pts.map(p => [p[0] + this.j(j), p[1] + this.j(j)]);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = q[i], b = q[(i + 1) % n], z = q[(i + n - 1) % n], d = q[(i + 2) % n];
      if (!i) c.moveTo(a[0], a[1]);
      c.bezierCurveTo(a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (d[0] - a[0]) / 6, b[1] - (d[1] - a[1]) / 6, b[0], b[1]);
    }
    c.closePath(); this.paint(fill, stroke, w);
  }
  poly(pts, fill, stroke, w, j = 1.1) {
    const c = this.c; c.beginPath();
    pts.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0] + this.j(j), p[1] + this.j(j)));
    c.closePath(); this.paint(fill, stroke, w);
  }
  box(x, y, w, h, fill, stroke, lw, j) { this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, stroke, lw, j); }
  oval(x, y, rx, ry, fill, stroke, w, rot = 0) {
    const n = rx > 26 ? 12 : 8, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, px = cos(a) * rx, py = sin(a) * ry; pts.push([x + px * cos(rot) - py * sin(rot), y + px * sin(rot) + py * cos(rot)]); }
    this.blob(pts, fill, stroke, w, rx > 12 ? 1 : .5);
  }
  line(pts, stroke, w = 4, smooth = true, j = .9) {
    const c = this.c, q = pts.map(p => [p[0] + this.j(j), p[1] + this.j(j)]);
    c.beginPath(); c.moveTo(q[0][0], q[0][1]);
    if (smooth && q.length > 2) { for (let i = 1; i < q.length - 1; i++) { const e = i === q.length - 2; c.quadraticCurveTo(q[i][0], q[i][1], e ? q[i + 1][0] : (q[i][0] + q[i + 1][0]) / 2, e ? q[i + 1][1] : (q[i][1] + q[i + 1][1]) / 2); } }
    else for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]);
    if (q.length === 1 || (q.length === 2 && pts[0] === pts[1])) c.lineTo(q[0][0] + .1, q[0][1]);
    c.strokeStyle = stroke || INK; c.lineWidth = w; c.stroke();
  }
  /* an inked limb: dark outside, colour inside */
  limb(pts, col, w) { const k = this.k; this.line(pts, INK, w + 7); this.k = k; this.line(pts, col, w); }
  eye(x, y, r, lx = 0, ly = 0, t = 0, white = "#fff") {
    if ((t + x) % 4.3 < .16) { this.line([[x - r, y], [x + r, y]], INK, 3.5, false); return; }
    this.oval(x, y, r, r * 1.08, white, INK, 3.5); this.c.fillStyle = INK; this.c.beginPath(); this.c.arc(x + lx * r * .45, y + ly * r * .45, r * .42, 0, TAU); this.c.fill();
  }
  wash(col, x = 0, y = 0, w = 640, h = 480) { this.c.fillStyle = col; this.c.fillRect(x, y, w, h); }
  measure(s, size) { s = tr(s).toUpperCase(); if (FOREIGN.test(s)) { this.c.save(); this.c.font = face(size); const m = this.c.measureText(s).width; this.c.restore(); return m; } const u = size / 6; let w = 0; for (const ch of s) w += ch === " " ? 2.7 * u : ((glyphs[ch] || glyphs["-"]).w + 1.75) * u; return w - 1.75 * u; }
  text(str, x, y, size, col, o = {}) {
    str = tr(String(str)).toUpperCase(); const u = size / 6, w = o.w || size * .17;
    if (o.max) { const m = this.measure(str, size); if (m > o.max) return this.text(str, x, y + (size - size * o.max / m) / 2, size * o.max / m, col, Object.assign({}, o, { max: 0, w: 0 })); }
    let cx = x - (o.align === "center" ? this.measure(str, size) / 2 : o.align === "right" ? this.measure(str, size) : 0);
    if (FOREIGN.test(str)) {
      const c = this.c, dy = o.dance ? sin((o.t || 0) * 5) * o.dance : 0; c.save(); c.font = face(size); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
      if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = size * .3; c.strokeText(str, cx, y + size + dy); }
      c.fillStyle = col; c.fillText(str, cx, y + size + dy); c.restore(); return;
    }
    const k0 = this.k, draw = (colour, width) => {
      let px = cx; this.k = k0;
      for (const ch of str) {
        if (ch === " ") { px += 2.7 * u; continue; }
        const g = glyphs[ch] || glyphs["-"], dy = o.dance ? sin(px * .05 + (o.t || 0) * 5) * o.dance : 0;
        for (const s of g.st) this.line(s.length === 1 || (s.length === 2 && s[0][0] === s[1][0] && s[0][1] === s[1][1]) ? [[px + s[0][0] * u, y + s[0][1] * u + dy], [px + s[0][0] * u + .1, y + s[0][1] * u + dy]] : s.map(p => [px + p[0] * u, y + p[1] * u + dy]), colour, width, g.round, size * .012);
        px += (g.w + 1.75) * u;
      }
    };
    if (o.edge) draw(o.edge, w + size * .3);
    draw(col, w);
  }
  /* the spoken line at the bottom of the picture */
  say(str, col = "#fff") { this.text(str, 320, 434, 19, col, { align: "center", edge: INK, w: 3.6, max: 560 }); }
  at(x, y, s, fn, rot) { const c = this.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, Math.abs(s)); fn(); c.restore(); }
}

/* ───────────────────────── 1. Snail Grand Prix ───────────────────────── */
function snail(p, t, shell, hat, num, mood) {
  const q = sin(t * 2.2) * 5;
  p.blob([[-92 - q, 0], [-60, -16], [-10, -20], [40, -26], [62, -62], [84, -70], [100, -56], [98, -30], [92 + q, 0], [40, 4], [-30, 3]], "#F0C08E");
  for (let i = 0; i < 5; i++) p.line([[-66 + i * 30 + sin(t * 2.2 + i) * 3, -1], [-58 + i * 30, -8]], "#B9804F", 3);
  p.oval(-14, -52, 48, 45, shell);
  p.line(Array.from({ length: 15 }, (_, i) => { const a = i * .72 + 2.6, r = 37 - i * 2.5; return [-14 + cos(a) * r, -50 + sin(a) * r * .94]; }), INK, 3.5);
  p.oval(-40, -78, 7, 4, "rgba(255,255,255,.65)", 0, 0, -.6);
  p.line([[76, -66], [74, -92 + q * .5]], INK, 9); p.line([[90, -64], [98, -90 - q * .5]], INK, 9);
  p.line([[76, -66], [74, -92 + q * .5]], "#F0C08E", 4); p.line([[90, -64], [98, -90 - q * .5]], "#F0C08E", 4);
  p.eye(74, -96 + q * .5, 10, 1, mood, t); p.eye(100, -94 - q * .5, 10, 1, mood, t + 1);
  p.blob([[58, -58], [62, -80], [82, -86], [102, -76], [104, -58], [82, -62]], hat);
  p.line([[84, -44], [94, -40], [102, -44]], INK, 3.5);
  p.oval(-14, -50, 15, 15, "#fff", INK, 3); p.text(num, -14, -58, 15, INK, { align: "center", w: 3.4 });
}
function drawSnails(p, t, ep) {
  const cm = t / ep.dur * 200, gap = (sin(t * .061 + ep.i) + sin(t * .023 + 2)) * .9, cut = t % 21;
  if (cut > 14 && cut < 19) {              // close-up
    const doris = floor(t / 21) % 2, c = doris ? "#7A5BC7" : "#E5533D";
    p.wash(doris ? "#F6D06A" : "#8FD3D8");
    for (let i = 0; i < 9; i++) p.line([[((i * 90 - t * 320) % 810 + 810) % 810 - 90, 60 + i * 38], [((i * 90 - t * 320) % 810 + 810) % 810 + 40, 60 + i * 38]], "rgba(255,255,255,.6)", 7, false);
    p.at(250 + sin(t * 1.4) * 5, 420, 3.1, () => snail(p, t, c, doris ? "#2E9E8F" : "#F2B632", doris ? "3" : "7", -.2 + sin(t) * .3));
    p.say(doris ? pick(["Doris has blinked", "Doris smells lettuce", "Doris is doing sums"], t, 21) : pick(["Turbo regrets breakfast", "Look at that focus", "Turbo is giving it everything"], t, 21));
    return;
  }
  p.wash("#A9DCE6");
  const far = -(cm * 12) % 320;
  for (let i = -1; i < 4; i++) p.blob([[far + i * 320 - 40, 260], [far + i * 320 + 60, 178], [far + i * 320 + 170, 210], [far + i * 320 + 300, 170], [far + i * 320 + 380, 270]], "#7DBE74", "#4E8E55", 3);
  // the ants in the stand
  const st = -(cm * 34) % 128;
  p.box(-10, 196, 660, 74, "#C9574A");
  for (let i = -1; i < 7; i++) { const x = st + i * 128; p.line([[x, 198], [x, 268]], "#8F3831", 5, false);
    for (let n = 0; n < 4; n++) { const s = i * 4 + n + floor(cm * 34 / 128) * 4, up = abs(sin(t * 3 + rnd(s) * 9)) * 9, ax = x + 18 + n * 31;
      p.oval(ax, 226 - up, 9, 10, "#2b2026", 0, 0); p.line([[ax - 4, 217 - up], [ax - 8, 207 - up]], "#2b2026", 2.5); p.line([[ax + 4, 217 - up], [ax + 8, 207 - up]], "#2b2026", 2.5);
      if (rnd(s) > .6) p.poly([[ax + 9, 226 - up], [ax + 9, 200 - up], [ax + 25, 207 - up], [ax + 10, 213 - up]], rnd(s + 5) > .5 ? "#F2B632" : "#fff", INK, 2.5); } }
  p.wash("#E8B26B", 0, 268, 640, 212); p.line([[0, 268], [640, 268]], INK, 4, false);
  const rd = cm * 62;
  for (let i = 0; i < 9; i++) { const x = ((i * 90 - rd) % 810 + 810) % 810 - 80; p.line([[x, 340], [x + 46, 340]], "#fff", 6, false); }
  for (let i = floor(cm / 10); i < floor(cm / 10) + 3; i++) { const x = 320 + (i * 10 - cm) * 62; if (x > -60 && x < 700) { p.line([[x, 268], [x, 236]], INK, 5, false); p.box(x - 32, 212, 64, 28, "#fff"); p.text(tr("{0}cm", i * 10), x, 219, 13, INK, { align: "center" }); } }
  for (let i = 0; i < 14; i++) { const x = ((i * 61 + rnd(i) * 40 - rd) % 760 + 760) % 760 - 60; p.oval(x, 286 + rnd(i + 3) * 170, 4 + rnd(i) * 5, 3, "#C98A45", 0, 0); }
  p.at(300 + gap * 46, 326, .92, () => snail(p, t, "#E5533D", "#F2B632", "7", 0));
  p.at(300 - gap * 46, 410, 1.12, () => snail(p, t + 1.3, "#7A5BC7", "#2E9E8F", "3", 0));
  p.box(22, 20, 250, 60, "#1b1418", 0, 0, .6);
  p.text(gap > 0 ? "1 Turbo" : "1 Doris", 36, 29, 15, "#F2B632"); p.text(tr("{0} mm ahead", abs(gap * 7).toFixed(1)), 36, 54, 13, "#fff");
  p.text(tr("{0} of 200 cm", floor(cm)), 620, 28, 16, INK, { align: "right", edge: "#fff" });
  p.say(cut < 1.5 ? "" : pick(["And they are still going", "The pace is unbearable", "Nobody has overtaken since Tuesday", "A leaf. There is a leaf on the track", "The crowd has brought sandwiches"], t, 7));
}

/* ───────────────────────── 2. Soup with Olga ───────────────────────── */
const FOOD = [
  p => { p.blob([[-8, -20], [10, -18], [4, 26], [-2, 28]], "#F07F2E"); p.line([[0, -20], [-8, -34]], "#3E8E4B", 5); p.line([[1, -20], [9, -34]], "#3E8E4B", 5); },
  p => { p.blob([[-16, -26], [6, -26], [8, 2], [30, 8], [30, 20], [-16, 20]], "#7B4A2D"); p.line([[-2, -10], [6, -12]], "#F6E3B4", 3); },
  p => { p.oval(0, 0, 21, 21, "#F6F1DF"); p.line([[0, -11], [0, 0], [9, 5]], INK, 4, false); p.oval(-15, -21, 7, 6, "#E5533D"); p.oval(15, -21, 7, 6, "#E5533D"); },
  p => { p.oval(0, 4, 20, 18, "#B25BA0"); p.line([[-5, -14], [0, -28], [6, -15]], "#5E9F4C", 4); p.line([[-9, -6], [-12, 8]], "#E7B6DC", 3); },
  p => { p.oval(0, 6, 22, 14, "#F7CF3B"); p.oval(14, -12, 12, 11, "#F7CF3B"); p.poly([[24, -13], [36, -9], [25, -5]], "#F07F2E"); p.oval(16, -14, 2, 2, INK, 0, 0); },
  p => { p.box(-24, -8, 48, 16, "#EFE6CF"); p.line([[-12, -8], [-12, 8]], "#C7B98E", 3); p.line([[12, -8], [12, 8]], "#C7B98E", 3); },
];
const FOODN = ["one carrot", "one boot, left", "a clock, finely chopped", "an onion, no crying", "duck, rubber", "a love letter"];
function drawOlga(p, t, ep) {
  const beat = 3.6, n = floor(t / beat), k = (t % beat) / beat, wob = sin(t * 2);
  p.wash("#F4CE74");
  for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2) p.wash("#EDBF5B", x * 80 - 20, y * 66 - 6, 80, 66);
  p.box(40, 60, 150, 12, "#8E5A34"); [["#5FA9A4", 58], ["#D95C4B", 98], ["#EFE6CF", 140]].forEach(([c, x], i) => { p.box(x, 26 - i * 2, 32, 34 + i * 2, c); p.line([[x + 6, 40], [x + 26, 40]], INK, 3, false); });
  p.box(478, 34, 124, 96, "#9ED8E8"); p.line([[540, 34], [540, 130]], INK, 5, false); p.line([[478, 82], [602, 82]], INK, 5, false);
  // arms behind
  const arm = (x, y, i, tx, ty, w = 22) => p.limb([[x, y], [mix(x, tx, .35) + sin(t * 1.7 + i) * 18, mix(y, ty, .5) + 26 + cos(t * 1.3 + i) * 14], [tx, ty]], "#D9507A", w);
  arm(270, 236, 1, 128, 196 + sin(t * 1.1) * 20); arm(380, 236, 2, 516, 214 + cos(t * 1.3) * 20);
  arm(276, 250, 3, 92, 286 + sin(t) * 12); 
  // head
  p.blob([[236, 240], [222, 150], [252, 84 + wob * 3], [322, 58 + wob * 3], [392, 84 + wob * 3], [424, 150], [410, 240], [322, 262]], "#D9507A");
  [[254, 128, 8], [392, 120, 10], [376, 100, 6], [268, 106, 5]].forEach(d => p.oval(d[0], d[1], d[2], d[2] * .8, "#B83A62", 0, 0));
  const look = k < .55 ? [mix(.9, 0, k / .55), mix(-.9, .8, k / .55)] : [0, .8];
  p.eye(292, 150, 24, look[0], look[1], t); p.eye(354, 150, 24, look[0], look[1], t);
  p.line([[270, 116], [292, 108 - wob * 4], [312, 118]], INK, 5); p.line([[334, 118], [356, 108 + wob * 4], [376, 116]], INK, 5);
  k > .5 && k < .8 ? p.oval(322, 200, 13, 13, "#7A1D3E") : p.line([[296, 194], [322, 210], [350, 192]], INK, 5);
  p.blob([[262, 72], [250, 34], [280, 14], [322, 24], [362, 10], [394, 34], [382, 74], [322, 62]], "#fff"); 
  // pot
  const lvl = 292 - 8 * ease(t / ep.dur), soup = ramp(["#E98B3A", "#C9A227", "#7FA243", "#6C4F9A"], t / ep.dur);
  p.oval(322, 292, 152, 32, "#38424F", INK, 5); p.oval(322, lvl + 6, 136, 24, soup, INK, 3);
  for (let i = 0; i < 6; i++) { const b = (t * .9 + i * .37) % 1; p.oval(224 + i * 40 + sin(i * 9) * 8, lvl + 6 + cos(i * 5) * 9 - b * 4, 3 + b * 8, 2 + b * 5, "rgba(255,255,255,.35)", 0, 0); }
  // the throw
  const kk = clamp(k / .55, 0, 1), fx = mix(540, 322, kk), fy = mix(170, 286, kk) - sin(kk * Math.PI) * 130;
  if (k < .55) p.at(fx, fy, 1.15, () => FOOD[n % 6](p), kk * 5 + n);
  else if (k < .8) { const s = (k - .55) / .25; for (let i = 0; i < 7; i++) { const a = -Math.PI * (i + .5) / 7; p.oval(322 + cos(a) * (20 + s * 90), lvl + sin(a) * (60 * sin(s * Math.PI)), 7, 8, soup, INK, 3); } }
  p.blob([[170, 296], [180, 400], [232, 446], [322, 456], [412, 446], [464, 400], [474, 296], [402, 320], [322, 326], [242, 320]], "#4B5866", INK, 5);
  p.line([[206, 338], [214, 392]], "#8493A3", 7); p.oval(158, 334, 18, 13, "#4B5866"); p.oval(486, 334, 18, 13, "#4B5866");
  arm(400, 252, 5, 540 - k * 30, 170 + (k < .1 ? 0 : 20)); 
  p.limb([[420, 236], [470, 270], [430 + cos(t * 3) * 34, 300]], "#D9507A", 20); p.line([[430 + cos(t * 3) * 34, 300], [380 + cos(t * 3) * 34, 316]], "#B98048", 9, false);
  p.box(18, 336, 122, 78, "#fff"); p.text("In the pot", 30, 346, 12, INK); p.text(n + 1, 78, 370, 32, "#D9507A", { align: "center", max: 104 });
  p.say(k < .62 ? tr("Next, {0}", tr(FOODN[n % 6])) : pick(["Perfect", "Stir until it stops looking at you", "Season to taste. Whose taste, I can't say", "More@soup", "My mother used two boots"], t, beat));
}

/* ───────────────────────── 3. Captain Mop ───────────────────────── */
function drawMop(p, t, ep) {
  const k = t / ep.dur, sea = t * 34, bob = sin(t * 1.5) * 9, tilt = sin(t * 1.5 + .8) * .06;
  p.wash(ramp(["#F7B58E", "#8FD0E6", "#79C2E2", "#F29A76", "#3B3566"], k));
  p.oval(mix(70, 580, k), 250 - sin(k * Math.PI) * 180, 34, 34, k > .85 ? "#F6E9C8" : "#FFE27A", INK, 4);
  for (let i = 0; i < 4; i++) { const x = ((i * 230 - t * 9) % 920 + 920) % 920 - 140, y = 70 + rnd(i) * 90; p.blob([[x, y], [x + 26, y - 22], [x + 62, y - 26], [x + 92, y - 10], [x + 112, y + 6], [x + 54, y + 12]], "#fff"); }
  const waves = (y, col, sp, amp, len) => { const pts = [[-30, 500]]; for (let x = -30; x <= 690; x += 30) pts.push([x, y + sin((x + sea * sp) / len) * amp + sin((x + sea * sp) / len * 2.3) * amp * .35]); pts.push([690, 500]); p.poly(pts, col, INK, 4, .5); };
  waves(286, "#3E9AA8", .5, 7, 40);
  // things that go past
  const gap = 520, i0 = floor(sea / gap);
  for (let i = i0; i < i0 + 3; i++) {
    const x = 760 + i * gap - sea, y = 312 + sin(t * 1.2 + i) * 5, what = i % 6; if (x < -240 || x > 800) continue;
    p.at(x, y, 1, () => {
      if (what === 0) { p.poly([[-20, 0], [-14, -120], [14, -120], [20, 0]], "#fff"); p.poly([[-18, -40], [-16, -66], [16, -66], [18, -40]], "#D9483B"); p.poly([[-16, -90], [-14, -112], [14, -112], [16, -90]], "#D9483B"); p.box(-13, -144, 26, 24, "#FFE27A"); p.poly([[-20, -144], [0, -164], [20, -144]], "#D9483B"); }
      if (what === 1) { p.blob([[-110, 20], [-100, -40], [-30, -70], [50, -60], [90, -20], [130, -46], [140, -16], [100, 20]], "#4A6FA5"); p.eye(-66, -26, 8, -1, 0, t); p.line([[-94, -8], [-70, 0], [-50, -4]], INK, 4); p.line([[-20, -66], [-20, -120]], INK, 5, false); p.blob([[-70, -116], [-54, -146], [-20, -158], [16, -146], [32, -116], [-20, -122]], "#F2B632"); }
      if (what === 2) { p.blob([[-100, 20], [-60, -14], [0, -26], [60, -12], [100, 20]], "#F0D28C"); p.box(-22, -106, 46, 86, "#7A5BC7"); p.oval(14, -62, 4, 4, "#F2B632"); p.text("Closed", 0, -92, 9, "#fff", { align: "center" }); }
      if (what === 3) { p.blob([[-80, 14], [-92, -40], [-70, -50], [-62, -30], [60, -30], [70, -50], [92, -40], [82, 14]], "#C4495E"); p.blob([[-62, -30], [-56, -76], [56, -76], [60, -30]], "#D9637A"); p.oval(10, -52, 18, 13, "#fff"); p.oval(26, -72, 11, 10, "#fff"); p.poly([[35, -73], [50, -69], [35, -66]], "#F2B632"); p.oval(28, -74, 2, 2, INK, 0, 0); }
      if (what === 4) { p.poly([[-26, 10], [-14, -46], [14, -46], [26, 10]], "#E5533D"); p.line([[0, -46], [0, -66]], INK, 5, false); p.oval(0, -72, 8, 8, (t % 1) < .5 ? "#FFE27A" : "#fff"); p.text("6", 0, -32, 18, "#fff", { align: "center" }); }
      if (what === 5) { for (let a = 0; a < 3; a++) p.blob([[-90 + a * 62, 20], [-84 + a * 62, -30 - a * 6], [-62 + a * 62, -52 - a * 8], [-40 + a * 62, -30 - a * 6], [-34 + a * 62, 20]], "#5CA36B"); p.blob([[96, 14], [84, -70], [112, -96], [144, -80], [138, -52], [118, -50], [122, 14]], "#5CA36B"); p.eye(116, -76, 7, 1, 0, t); p.line([[104, -64], [98, -120]], INK, 3); p.poly([[84, -118], [116, -122], [112, -108]], "#E5533D"); }
    });
  }
  // bathtub
  p.at(270, 338 + bob, 1.12, () => {
    p.line([[-62, -40], [-62, -204]], INK, 8, false); p.poly([[-56, -198], [40 + sin(t * 2) * 8, -150], [-56, -92]], "#fff"); p.text("Mop", -48, -154, 15, "#D9483B"); p.poly([[-62, -204], [-90, -196 + sin(t * 5) * 3], [-62, -186]], "#D9483B");
    p.blob([[14, -30], [10, -84], [42, -100], [76, -86], [76, -30]], "#24457A"); p.oval(44, -66, 4, 4, "#F2B632", INK, 2); p.oval(44, -48, 4, 4, "#F2B632", INK, 2);
    p.oval(46, -118, 26, 26, "#F2B795"); 
    for (let i = 0; i < 9; i++) p.limb([[24 + i * 5.6, -116], [18 + i * 7 + sin(t * 3 + i) * 3, -88], [20 + i * 7 + sin(t * 2.4 + i) * 6, -62 + abs(i - 4) * -5]], "#EFE6CF", 5);
    p.eye(42, -124, 7, 1, 0, t); p.eye(62, -124, 7, 1, 0, t); p.oval(56, -112, 8, 6, "#E08A72");
    p.blob([[14, -134], [20, -158], [48, -170], [78, -158], [84, -134], [48, -142]], "#24457A"); p.line([[14, -134], [48, -138], [90, -132]], INK, 6); p.oval(50, -152, 6, 6, "#F2B632", INK, 2.5);
    p.limb([[70, -74], [100, -78], [124, -92 + sin(t) * 6]], "#24457A", 13); p.line([[122, -92 + sin(t) * 6], [172, -106 + sin(t) * 9]], INK, 15, false); p.line([[122, -92 + sin(t) * 6], [172, -106 + sin(t) * 9]], "#F2B632", 8, false);
    p.blob([[-118, -36], [-110, 22], [-70, 46], [60, 46], [104, 20], [116, -36], [60, -30], [-60, -30]], "#F7F4EA", INK, 5); p.line([[-122, -36], [-60, -32], [60, -32], [120, -36]], INK, 9); p.line([[-120, -36], [-60, -32], [60, -32], [118, -36]], "#fff", 4);
    p.line([[-108, -40], [-108, -62], [-92, -62], [-92, -52]], INK, 9, false); p.line([[-108, -40], [-108, -62], [-92, -62], [-92, -52]], "#C7CDD4", 4, false);
  }, tilt);
  waves(368, "#2C7F92", 1, 10, 52); waves(420, "#1F6578", 1.6, 12, 64);
  p.say(tr("Day {0}. {1}", 40 + floor(t / 9), tr(pick(["Still no land", "Saw a door. It was closed", "The whale has better manners than my crew", "I have no crew", "Used the last of the bubble bath", "The sea is wet again"], t, 9))));
}

/* ───────────────────────── 4. The Weather, by Kevin ───────────────────────── */
function drawKevin(p, t, ep) {
  p.wash("#31598F"); 
  p.blob([[60, 70], [170, 40], [300, 66], [420, 44], [560, 84], [596, 200], [548, 300], [590, 372], [440, 404], [300, 372], [160, 402], [66, 330], [92, 210]], "#8CC27A", INK, 5);
  p.blob([[230, 190], [286, 170], [330, 196], [316, 232], [252, 236]], "#31598F", INK, 4); p.line([[320, 214], [390, 250], [430, 320], [470, 398]], "#31598F", 9);
  [[430, 110], [456, 124], [480, 108]].forEach(m => p.poly([[m[0] - 28, m[1] + 30], [m[0], m[1] - 18], [m[0] + 28, m[1] + 30]], "#A9835A"));
  const towns = [["Little Soggy", 170, 118], ["Upper Drizzle", 480, 196], ["Port Damp", 160, 312], ["Dry End", 484, 318], ["Umbrella", 330, 296]];
  const leg = 11, n = floor(t / leg), k = (t % leg) / leg, A = towns[n % 5], B = towns[(n + 1) % 5], m = ease((k - .62) / .38), kx = mix(A[1], B[1], m), ky = mix(A[2], B[2], m) - 66 + sin(t * 2) * 5;
  towns.forEach((w, i) => { p.box(w[1] - 7, w[2] + 6, 14, 12, "#fff", INK, 3); p.poly([[w[1] - 12, w[2] + 7], [w[1], w[2] - 5], [w[1] + 12, w[2] + 7]], "#D9483B", INK, 3); p.text(w[0], w[1], w[2] + 26, 12, INK, { align: "center", w: 2.6 });
    const wet = i === n % 5 || (i === (n + 4) % 5 && k < .2); p.oval(w[1] + 40, w[2] + 2, 15, 13, wet ? "#4A6FA5" : "#FFE27A", INK, 3); p.text(wet ? 7 : 19 + i, w[1] + 40, w[2] - 4, 11, wet ? "#fff" : INK, { align: "center", w: 2.6 }); });
  const rain = k < .62 || k > .95;
  if (rain) for (let i = 0; i < 12; i++) { const r = (t * 1.7 + rnd(i)) % 1; p.line([[kx - 54 + i * 10, ky + 24 + r * 66], [kx - 58 + i * 10, ky + 36 + r * 66]], "#CDE6FF", 4, false); }
  p.blob([[kx - 74, ky + 20], [kx - 86, ky - 8], [kx - 58, ky - 26], [kx - 34, ky - 50], [kx + 4, ky - 56], [kx + 36, ky - 42], [kx + 62, ky - 28], [kx + 86, ky - 4], [kx + 70, ky + 22], [kx, ky + 26]], rain ? "#D8DEE8" : "#fff", INK, 5);
  p.eye(kx - 16, ky - 16, 10, sin(t * .8), .3, t); p.eye(kx + 16, ky - 16, 10, sin(t * .8), .3, t);
  rain ? p.line([[kx - 12, ky + 6], [kx, ky + 1], [kx + 12, ky + 6]], INK, 4) : p.line([[kx - 14, ky], [kx, ky + 9], [kx + 14, ky]], INK, 4);
  p.poly([[kx, ky + 18], [kx + 9, ky + 26], [kx + 5, ky + 52], [kx, ky + 58], [kx - 5, ky + 52], [kx - 9, ky + 26]], "#D9483B", INK, 3);
  p.text(rain ? "Rain" : "Fine, for now", 26, 22, 18, "#fff", { edge: INK }); p.text(tr("Forecast {0}", n + 1), 614, 22, 14, "#fff", { align: "right", edge: INK });
  p.say(rain ? pick([tr("{0}. I'm so sorry", tr(A[0])), "It follows me wherever I go", tr("Heavy showers in {0}", tr(A[0])), "I had asked for sunshine"], t, 5.5) : tr("Now over to {0}", tr(B[0])));
}

/* ───────────────────────── 5. Inspector Crumb ───────────────────────── */
function toast(p, t, walk, G) {
  const s = walk ? sin(t * 5) : 0, up = walk ? abs(cos(t * 5)) * 5 : 0;
  p.line([[-10, -40], [-12 + s * 22, -4]], INK, 12); p.line([[14, -40], [14 - s * 22, -4]], INK, 12);
  p.oval(-6 + s * 22, -2, 15, 7, INK, 0, 0); p.oval(20 - s * 22, -2, 15, 7, INK, 0, 0);
  p.c.save(); p.c.translate(0, -up);
  p.blob([[-44, -36], [-40, -110], [-26, -134], [30, -134], [44, -108], [50, -34], [4, -26]], "#6f6b66"); p.line([[4, -128], [8, -34]], INK, 3); p.poly([[-30, -136], [4, -104], [36, -136], [20, -152], [-16, -152]], "#8d8882", INK, 4);
  p.oval(16, -86, 3, 3, INK, 0, 0); p.oval(17, -64, 3, 3, INK, 0, 0);
  p.blob([[-42, -152], [-46, -206], [-56, -226], [-40, -252], [0, -250], [40, -252], [56, -226], [46, -206], [44, -152], [0, -148]], "#d9d2c4", INK, 5);
  [[-26, -176], [24, -166], [30, -220], [-30, -214], [4, -160]].forEach(d => p.oval(d[0], d[1], 2.5, 2, "#8d8882", 0, 0));
  p.eye(-4, -200, 9, .8, 0, t); p.eye(26, -200, 9, .8, 0, t); p.line([[-16, -216], [8, -210]], INK, 5, false); p.line([[16, -210], [38, -216]], INK, 5, false);
  p.line([[4, -174], [28, -176]], INK, 4, false);
  p.blob([[-70, -232], [-40, -244], [0, -240], [46, -244], [72, -230], [0, -224]], "#4b4743", INK, 4); p.blob([[-40, -242], [-36, -282], [-4, -276], [34, -284], [42, -242], [0, -236]], "#4b4743", INK, 4); p.line([[-40, -248], [0, -242], [42, -248]], INK, 7);
  p.limb([[-34, -118], [-52, -88], [-38 + s * 8, -66]], "#6f6b66", 14); p.c.restore();
}
function drawCrumb(p, t, ep) {
  const cut = t % 34, clues = 1 + floor(t / 34);
  if (cut < 15) {
    p.wash("#5a5753"); const w = t * 46;
    for (let i = -1; i < 6; i++) { const x = ((i * 150 - w * .4) % 900 + 900) % 900 - 160, h = 190 + rnd(i + 3) * 90; p.box(x, 340 - h, 138, h, i % 2 ? "#3f3c39" : "#474440", INK, 4); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) p.box(x + 18 + a * 38, 360 - h + b * 52, 22, 30, rnd(i * 9 + a * 3 + b) > .62 ? "#e8e2d2" : "#2c2a28", INK, 3); }
    p.wash("#2c2a28", 0, 338, 640, 142); p.line([[0, 338], [640, 338]], INK, 5, false);
    for (let i = 0; i < 3; i++) { const x = ((i * 330 - w) % 990 + 990) % 990 - 120; p.c.fillStyle = "rgba(240,234,214,.16)"; p.c.beginPath(); p.c.moveTo(x + 40, 128); p.c.lineTo(x - 70, 420); p.c.lineTo(x + 150, 420); p.c.fill(); p.line([[x, 400], [x, 110], [x + 22, 96], [x + 40, 112]], INK, 9); p.oval(x + 40, 124, 15, 12, "#fff6da"); }
    p.at(300, 420, 1.15, () => toast(p, t, true));
    for (let i = 0; i < 34; i++) { const r = (t * 2.1 + rnd(i)) % 1, x = rnd(i + 50) * 720 - r * 50; p.line([[x, r * 520 - 30], [x - 8, r * 520 + 4]], "rgba(235,230,215,.5)", 2, false); }
    p.say(pick(["It was a wet night. For toast, that matters", "Somebody in this town had butter on their hands", "I kept to the dry side of the street"], t, 5));
  } else if (cut < 24) {
    p.wash("#8d8882"); for (let i = 0; i < 8; i++) p.line([[0, 40 + i * 62], [640, 30 + i * 62]], "#7b7671", 5);
    const kind = clues % 4, mx = 330 + sin(t * .9) * 26, my = 226 + cos(t * 1.1) * 14;
    p.at(320, 230, 1.7, () => { if (kind === 0) { p.blob([[-34, 0], [-20, -26], [6, -30], [30, -14], [34, 12], [6, 28], [-24, 22]], "#3a3735"); p.oval(-10, -10, 7, 4, "#e8e2d2", 0, 0, -.5); } if (kind === 1) { p.poly([[-46, 6], [16, 4], [40, 14], [16, 22], [-46, 18]], "#d9d2c4"); p.box(-70, 2, 26, 20, "#3a3735"); } if (kind === 2) for (let i = 0; i < 9; i++) p.oval(-44 + i * 11, sin(i * 4) * 14, 4 + rnd(i) * 5, 4, "#d9d2c4", INK, 3); if (kind === 3) { p.box(-34, -26, 68, 52, "#e8e2d2"); p.text("IOU 1", 0, -14, 12, INK, { align: "center" }); p.text("crumpet", 0, 6, 9, INK, { align: "center" }); } });
    p.oval(mx, my, 118, 118, "rgba(255,255,255,.16)", INK, 15); p.line([[mx + 84, my + 86], [mx + 210, my + 220]], INK, 30, false); p.line([[mx + 92, my + 94], [mx + 206, my + 214]], "#4b4743", 17, false); p.line([[mx - 74, my - 46], [mx - 46, my - 76]], "#fff", 8, false);
    p.text(tr("Clue {0}", clues), 26, 24, 24, "#fff", { edge: INK });
    p.say(["The jam was still warm", "A butter knife. Too clean", "Crumbs. But not mine", "He owed somebody a crumpet"][kind]);
  } else {
    p.wash("#3f3c39"); for (let i = 0; i < 9; i++) p.poly([[330, 44 + i * 24], [600, 26 + i * 24], [600, 36 + i * 24], [330, 54 + i * 24]], "#e8e2d2", 0, 0, .4);
    p.at(210, 470, 1.35, () => toast(p, t, false)); p.box(-10, 356, 660, 130, "#2c2a28", INK, 5);
    p.box(400, 318, 104, 40, "#8d8882"); p.oval(430, 306, 30, 8, INK, 0, 0); p.line([[404, 304], [500, 300]], INK, 13); p.blob([[556, 356], [552, 316], [598, 316], [594, 356]], "#d9d2c4"); for (let i = 0; i < 3; i++) p.line([[566 + i * 10, 306], [562 + i * 10 + sin(t * 2 + i) * 6, 288], [568 + i * 10, 272]], "rgba(255,255,255,.5)", 4);
    p.say(pick(["Then the phone rang. It was the marmalade", "I needed a holiday. Somewhere without ducks", "Every clue pointed to the fridge"], t, 34));
  }
}

/* ───────────────────────── 6. Moon Laundry ───────────────────────── */
function drawMoon(p, t, ep) {
  const k = t / ep.dur; p.wash("#141a33");
  for (let i = 0; i < 46; i++) { p.c.fillStyle = rnd(i) > .8 && sin(t * 2 + i) > .3 ? "#fff" : "#8F9BC9"; p.c.fillRect(rnd(i) * 640, rnd(i + 90) * 280, 2.6, 2.6); }
  const ex = mix(90, 560, k), ey = 128 - sin(k * Math.PI) * 60;
  p.oval(ex, ey, 48, 48, "#3E8FD0", INK, 5); p.blob([[ex - 26, ey - 22], [ex + 4, ey - 34], [ex + 14, ey - 8], [ex - 12, ey + 6]], "#6DBB73", 0, 0); p.blob([[ex + 6, ey + 12], [ex + 34, ey + 4], [ex + 26, ey + 28]], "#6DBB73", 0, 0); p.line([[ex - 40, ey + 14], [ex - 10, ey + 20], [ex + 16, ey + 12]], "#fff", 6);
  p.blob([[-40, 350], [120, 322], [320, 334], [520, 316], [690, 346], [690, 520], [-40, 520]], "#C9C6D6", INK, 5);
  [[90, 420, 34], [270, 454, 24], [560, 404, 40], [410, 384, 16]].forEach(c => { p.oval(c[0], c[1], c[2], c[2] * .34, "#A9A5BC", INK, 3); });
  // washing line, one more thing every ten seconds
  const per = 10, n = floor(t / per), f = (t % per) / per, slide = ease((f - .75) / .25) * 92, sag = x => 176 + sin(x / 640 * Math.PI) * 26;
  p.line([[34, 350], [34, 160]], "#8E5A34", 10, false); p.line([[606, 340], [606, 160]], "#8E5A34", 10, false);
  p.line([[34, 172], [180, sag(180)], [320, sag(320)], [460, sag(460)], [606, 172]], "#fff", 4);
  const cols = ["#E5533D", "#F2B632", "#5FA9A4", "#B25BA0", "#fff", "#7DBE74"];
  for (let i = 0; i < 5; i++) {
    const id = n - i, x = 430 - i * 92 - slide + 0, y = sag(x); if (id < 0 || x < 44) continue;
    const c = cols[id * 5 % 6], sw = sin(t * .8 + id) * .16 - .22, kind = id % 5;
    if (i === 0 && f < .14) continue;
    p.at(x, y, 1, () => { if (kind === 0) p.poly([[-26, 0], [26, 0], [36, 24], [22, 28], [22, 66], [-22, 66], [-22, 28], [-36, 24]], c); if (kind === 1) p.blob([[-9, 0], [10, 0], [10, 38], [30, 46], [26, 60], [-8, 56]], c); if (kind === 2) p.poly([[-22, 0], [22, 0], [26, 62], [6, 62], [0, 24], [-6, 62], [-26, 62]], c); if (kind === 3) { p.poly([[-34, 0], [34, 0], [34, 56], [-34, 56]], c); p.line([[-32, 38], [32, 38]], INK, 3, false); } if (kind === 4) { p.blob([[-22, 4], [22, 4], [28, 40], [0, 54], [-28, 40]], c); p.oval(0, 24, 12, 10, "#9ED8E8"); }
      p.line([[-12, -7], [-12, 8]], "#F0D28C", 5, false); p.line([[12, -7], [12, 8]], "#F0D28C", 5, false); }, sw);
  }
  // the sock that gets away
  const s = (t % 40) / 40; if (s > .5) { const q = (s - .5) * 2; p.at(420 + q * 260, 240 - q * 270, 1, () => p.blob([[-9, -20], [10, -20], [10, 14], [30, 22], [26, 36], [-8, 32]], "#E5533D"), q * 5); }
  // astronaut
  const hop = f > .74 ? abs(sin((f - .74) / .26 * Math.PI * 1.5)) * 16 : 0, reach = f < .2 ? 1 : 0;
  p.at(500, 372 - hop, 1.08, () => {
    p.oval(0, 12 + hop, 44, 8, "#A9A5BC", 0, 0); p.limb([[-14, -44], [-18, -6]], "#EDEAF3", 20); p.limb([[16, -44], [20, -6]], "#EDEAF3", 20); p.box(-38, -118, 22, 62, "#8F9BC9");
    p.blob([[-30, -44], [-32, -108], [0, -122], [34, -108], [32, -44], [0, -36]], "#EDEAF3"); p.box(-13, -86, 28, 20, "#8F9BC9", INK, 3); p.oval(-5, -76, 3, 3, "#E5533D", 0, 0); p.oval(6, -76, 3, 3, "#F2B632", 0, 0);
    p.oval(2, -146, 38, 36, "#EDEAF3"); p.oval(-3, -146, 27, 23, "#2A3563"); p.eye(-14, -146, 6, -1, reach ? -1 : 0, t); p.eye(6, -146, 6, -1, reach ? -1 : 0, t); p.line([[-12, -133], [-4, -130], [4, -133]], "#fff", 3);
    p.limb([[-24, -98], [-52, -112 - reach * 24], [-66, -134 - reach * 34]], "#EDEAF3", 16); p.limb([[28, -98], [52, -84], [50, -62 + sin(t) * 4]], "#EDEAF3", 16);
    p.blob([[30, -58], [86, -58], [78, -26], [38, -26]], "#B98048"); p.line([[32, -46], [84, -46]], INK, 3);
  });
  p.text(tr("Socks lost {0}", 3 + floor(t / 40 + .5)), 26, 26, 15, "#fff");
  p.say(pick(["Nothing dries up here", "It's very quiet", "Whose are these?", "I should have separated the colours", "Good view, though"], t, 10));
}

/* ───────────────────────── 7. Ten Minutes of Fish ───────────────────────── */
function fish(p, t, c, c2, w = 1) {
  const s = sin(t * 5) * 9; p.blob([[-40, 0], [-72, -24 + s], [-66, s], [-72, 24 + s]], c2); p.blob([[-46, 0], [-20, -26 * w], [20, -28 * w], [48, -6], [48, 6], [20, 28 * w], [-20, 26 * w]], c); p.blob([[-8, 6], [-26, 18 + s * .5], [-6, 20]], c2, INK, 3); p.eye(26, -6, 8, .8, 0, t); p.line([[38, 10], [48, 8]], INK, 3.5);
}
function drawFish(p, t, ep) {
  p.wash("#2F9AA0"); for (let i = 0; i < 4; i++) { p.c.fillStyle = "rgba(255,255,255,.07)"; p.c.beginPath(); const x = 60 + i * 170 + sin(t * .3 + i) * 30; p.c.moveTo(x, 0); p.c.lineTo(x + 60, 0); p.c.lineTo(x - 40, 480); p.c.lineTo(x - 150, 480); p.c.fill(); }
  p.blob([[-30, 410], [120, 392], [330, 408], [520, 388], [680, 406], [680, 520], [-30, 520]], "#EBCB84", INK, 5);
  [[70, 5], [92, 7], [560, 6], [584, 4]].forEach(([x, h], i) => p.line(Array.from({ length: h }, (_, a) => [x + sin(t * 1.2 + a * .9 + i) * (4 + a * 3), 412 - a * 34]), i % 2 ? "#3C7A3E" : "#56A052", 13));
  p.box(388, 296, 118, 106, "#C98A7A"); [388, 427, 466].forEach(x => p.box(x, 270, 40, 28, "#C98A7A")); p.blob([[424, 402], [424, 352], [446, 332], [470, 352], [470, 402]], "#3a2a35"); if (t % 22 > 14) { p.eye(438, 370, 7, sin(t), 0, t); p.eye(457, 370, 7, sin(t), 0, t); }
  const swim = (i, per, y, sc, c, c2, w) => { const u = ((t + i * 7) % per) / per, r = floor((t + i * 7) / per) % 2, x = mix(-110, 750, u); p.at(r ? 640 - x : x, y + sin(t * .9 + i) * 14, r ? -sc : sc, () => fish(p, t + i, c, c2, w)); };
  swim(1, 19, 108, .8, "#F2B632", "#D98A1F"); swim(2, 27, 208, 1.15, "#E5533D", "#B23327", 1.2); swim(5, 23, 320, .7, "#B25BA0", "#7F3B73"); swim(8, 31, 150, .6, "#F6F1DF", "#C7B98E", .8);
  // Gerald, reading the paper
  p.at(210, 330 + sin(t * .7) * 8, 1.35, () => { fish(p, t * .35, "#7A9CC6", "#4A6FA5", 1.25); p.line([[14, -8], [38, -8]], INK, 3, false); p.oval(26, -6, 12, 12, 0, INK, 3); p.poly([[54, -34], [92, -40], [92, 24], [54, 28]], "#F6F1DF"); p.poly([[92, -40], [126, -32], [126, 30], [92, 24]], "#E6DFC6"); p.text("Wet", 60, -26, 9, INK); [0, 1, 2, 3].forEach(i => { p.line([[60, -8 + i * 8], [86, -10 + i * 8]], "#8d8882", 2, false); p.line([[98, -10 + i * 9], [120, -6 + i * 9]], "#8d8882", 2, false); }); });
  for (let i = 0; i < 9; i++) { const r = (t * .16 + rnd(i)) % 1; p.oval(150 + i * 48 + sin(t * 2 + i) * 6, 400 - r * 400, 4 + rnd(i) * 7, 4 + rnd(i) * 7, "rgba(255,255,255,.25)", "#fff", 2.5); }
  const m = floor(t / 60); p.text(m < 1 ? tr("Minute one of fish") : tr(m === 1 ? "{0} minute of fish" : "{0} minutes of fish", m), 26, 24, 16, "#fff", { edge: INK });
  p.say(pick(["Fish@say", "Still fish", "That one is Gerald", "He's on the crossword", "Fish@say", "One of them turned round"], t, 8));
}

/* ───────────────────────── 8. The Night Bus ───────────────────────── */
const RIDERS = [
  (p, t) => { p.oval(0, -20, 20, 24, "#A9835A"); p.eye(-8, -26, 8, 0, 0, t); p.eye(9, -26, 8, 0, 0, t); p.poly([[-4, -18], [4, -18], [0, -10]], "#F2B632", INK, 2.5); p.poly([[-19, -36], [-12, -50], [-6, -40]], "#A9835A"); p.poly([[19, -36], [12, -50], [6, -40]], "#A9835A"); },
  (p, t) => { p.blob([[-20, 6], [-20, -34], [0, -52], [20, -34], [20, 6], [8, -2], [-6, 6]], "#F4F1FA"); p.oval(-7, -30, 4, 6, INK, 0, 0); p.oval(8, -30, 4, 6, INK, 0, 0); p.oval(1, -16, 4, 5, INK, 0, 0); },
  (p, t) => { p.poly([[-14, -14], [14, -14], [10, 8], [-10, 8]], "#C9574A"); [[-18, -40], [0, -54], [18, -40], [-8, -46], [10, -48]].forEach(l => p.line([[0, -14], [l[0] * .6, l[1] + 14], l], "#4E9A55", 8)); },
  (p, t) => { p.blob([[-20, 6], [-24, -26], [0, -42], [24, -26], [20, 6]], "#E58FA8"); p.oval(0, -14, 12, 8, "#F4B6C6"); p.oval(-4, -14, 2, 3, INK, 0, 0); p.oval(4, -14, 2, 3, INK, 0, 0); p.eye(-9, -28, 5, 0, 0, t); p.eye(9, -28, 5, 0, 0, t); p.blob([[-20, -34], [0, -58], [20, -34]], "#24457A"); },
  (p, t) => { p.box(-16, -44, 32, 50, "#8493A3"); p.box(-11, -36, 22, 14, "#141a33", INK, 3); p.oval(-5, -29, 2.5, 2.5, "#7CFF6B", 0, 0); p.oval(5, -29, 2.5, 2.5, "#7CFF6B", 0, 0); p.line([[0, -44], [0, -56]], INK, 4); p.oval(0, -58, 4, 4, "#E5533D", INK, 2); },
];
const STOPS = ["Somewhere Else", "The Big Chair", "Wrong Street", "Left Sock Lane", "The Long Way Round", "Nearly Home"];
function drawBus(p, t, ep) {
  const leg = 20, n = floor(t / leg), f = (t % leg), stop = f > 13, v = f < 13 ? 1 : 0;
  const run = n * 13 + Math.min(f, 13) - (f > 11 && f < 13 ? (f - 11) * (f - 11) / 4 : f >= 13 ? 1 : 0) - n * 1, d = run * 120;
  p.wash("#2B2355"); for (let i = 0; i < 26; i++) { p.c.fillStyle = "#B7A9E8"; p.c.fillRect(rnd(i) * 640, rnd(i + 40) * 170, 2.5, 2.5); }
  p.oval(520, 76, 30, 30, "#F6E9C8", INK, 4); p.oval(532, 68, 24, 24, "#2B2355", 0, 0);
  const row = (sp, base, hh, col, lit, wd) => { const o = d * sp, i0 = floor(o / wd); for (let i = i0; i < i0 + 640 / wd + 2; i++) { const x = i * wd - o, h = hh * (.55 + rnd(i * 3.1) * .6); p.box(x, base - h, wd - 6, h + 6, col, INK, 3, .4); for (let a = 0; a < 2; a++) for (let b = 0; b < floor(h / 40); b++) if (rnd(i * 7 + a * 2 + b * 5) > .45) p.wash(lit, x + 14 + a * (wd - 44), base - h + 14 + b * 36, 15, 18); } };
  row(.12, 330, 170, "#3E3376", "#8C7BD0", 84); row(.35, 352, 190, "#54418F", "#FFC871", 118);
  p.wash("#1d1738", 0, 350, 640, 130); p.line([[0, 350], [640, 350]], INK, 5, false);
  for (let i = 0; i < 6; i++) { const x = ((i * 140 - d) % 840 + 840) % 840 - 120; p.line([[x, 468], [x + 66, 468]], "#F6E9C8", 6, false); }
  const sx = 520 + ((n + 1) * 12 * 120 - d) * 1; if (sx < 760) { p.line([[sx, 384], [sx, 250]], INK, 8, false); p.oval(sx, 238, 24, 24, "#E5533D"); p.text("Bus", sx, 230, 13, "#fff", { align: "center" }); }
  if (sx - 640 < 100 || stop) { const who = RIDERS[(n + 1) % 5], q = ease((f - 14.4) / 3); if (sx < 760 && q < .98) p.at(mix(sx + 44, 486, q), 388 - abs(sin(q * 14)) * 8, 1.15, () => who(p, t)); }
  const by = v ? sin(t * 9) * 2 : sin(t * 3) * 1;
  p.at(270, 388 + by, 1.06, () => {
    p.blob([[-222, -20], [-226, -150], [-204, -176], [180, -178], [214, -150], [232, -84], [236, -16], [180, -8], [-180, -8]], "#F2A73B", INK, 5); p.line([[-222, -66], [232, -66]], "#D9483B", 14, false);
    for (let i = 0; i < 4; i++) { p.box(-204 + i * 72, -154, 60, 62, "#FFE9A8", INK, 4); const idx = n - i; if (idx >= 0) { p.c.save(); p.c.beginPath(); p.c.rect(-202 + i * 72, -152, 56, 58); p.c.clip(); p.at(-174 + i * 72, -96, .95, () => RIDERS[idx % 5](p, t + i)); p.c.restore(); } }
    const open = stop ? ease((f - 13) / .8) - ease((f - 18.6) / .8) : 0; p.box(92, -154, 50, 142, "#3a2a35", INK, 4); p.box(92, -154, 25 * (1 - open) + 3, 142, "#FFE9A8", INK, 4); p.box(142 - 25 * (1 - open) - 3, -154, 25 * (1 - open) + 3, 142, "#FFE9A8", INK, 4);
    p.poly([[152, -154], [198, -152], [216, -92], [152, -92]], "#BFE3EA", INK, 4);
    p.blob([[162, -94], [160, -124], [164, -142], [176, -130], [188, -130], [198, -142], [202, -122], [202, -94]], "#4B5866"); p.eye(178, -116, 5, .6, 0, t, "#F7F27A"); p.eye(192, -116, 5, .6, 0, t, "#F7F27A"); p.line([[180, -106], [185, -103], [190, -106]], INK, 2.5); p.blob([[158, -132], [170, -150], [198, -150], [208, -134]], "#24457A");
    p.box(-90, -200, 150, 26, "#141018", INK, 4); p.text(STOPS[n % 6], -15, -194, 12, "#FFB547", { align: "center", max: 136 });
    p.oval(226, -34, 9, 11, "#FFF3C4"); p.c.fillStyle = "rgba(255,240,180,.2)"; p.c.beginPath(); p.c.moveTo(232, -40); p.c.lineTo(420, -70); p.c.lineTo(420, 34); p.c.lineTo(232, -26); p.c.fill();
    [-134, 146].forEach(x => { p.oval(x, -6, 34, 33, "#241c22", INK, 5); p.oval(x, -6, 15, 15, "#C7CDD4"); const a = d / 34; p.line([[x, -6], [x + cos(a) * 14, -6 + sin(a) * 14]], INK, 4, false); });
  });
  p.say(stop ? pick(["Mind the gap. It's quite old", "Evening", "No, this isn't the 14", "Have your ticket or a good story ready"], t, leg) : tr("Next stop, {0}", tr(STOPS[(n + 1) % 6])));
}

/* ───────────────────────── the list ───────────────────────── */
/* mins: how long each episode runs · col: its colour in the schedule · tune: [beats per minute, wave, notes in semitones from A3, null = rest] */
window.SHOWS = [
  { id: "snail", name: "Snail Grand Prix", col: "#E5533D", mins: [11, 13, 12], poster: [31, 210, 250, 250], draw: drawSnails, desc: "Two snails, two metres, live commentary.",
    eps: ["The Long Straight", "Rain Stops Play", "Doris Changes Lanes", "A Leaf on the Track", "Photo Finish, Part One", "The Slow Lap"], tune: [132, "square", [0, 4, 7, 4, 0, 4, 7, 12, 2, 5, 9, 5, 2, 5, 9, 14]] },
  { id: "olga", name: "Soup with Olga", col: "#F2B632", mins: [14, 15, 13], poster: [38.2, 322, 200, 330], draw: drawOlga, desc: "An octopus, a pot, whatever is in reach.",
    eps: ["The Left Boot", "Eight Spoons", "Too Much Salt", "Soup for Nobody", "Thursday Broth", "The Lid Comes Off"], tune: [104, "triangle", [0, null, 7, 0, 5, null, 4, null, 2, null, 5, 2, 0, null, -5, null]] },
  { id: "mop", name: "Captain Mop", col: "#3E9AA8", mins: [16, 14, 17], poster: [262, 325, 220, 330], draw: drawMop, desc: "One man, one bathtub, no land yet.",
    eps: ["Still No Land", "The Closed Door", "A Whale Called Susan", "Out of Bubble Bath", "The Sofa Incident", "Land, Possibly"], tune: [96, "triangle", [0, 0, 7, 5, 3, null, 0, null, -2, -2, 5, 3, 2, null, -2, null]] },
  { id: "kevin", name: "The Weather, by Kevin", col: "#8CC27A", mins: [9, 10, 8], poster: [3.4, 175, 110, 300], draw: drawKevin, desc: "A small cloud reads the forecast, and causes it.",
    eps: ["Mostly Me", "Outlook: Sorry", "A Dry Spell in Dry End", "Umbrella, Of Course", "The Week Behind", "Sunny, If I Leave"], tune: [112, "sine", [7, 4, 0, null, 7, 4, 0, null, 9, 5, 2, null, 7, 5, 4, 2]] },
  { id: "crumb", name: "Inspector Crumb", col: "#B9B2A4", mins: [18, 21, 19], poster: [5, 315, 250, 300], draw: drawCrumb, desc: "The hardest slice on the force.",
    eps: ["Butter Side Down", "The Warm Jam Affair", "A Crumpet Goes Missing", "Death by Toaster", "The Marmalade Rang", "Burnt"], tune: [84, "sine", [0, null, 3, null, 7, null, 6, null, 5, null, 3, null, 2, null, -1, null]] },
  { id: "moon", name: "Moon Laundry", col: "#7F8CD9", mins: [17, 15, 18], poster: [22, 470, 270, 330], draw: drawMoon, desc: "Someone has to hang it all out.",
    eps: ["Nothing Dries", "Whites Only", "The Other Sock", "Spin Cycle", "A Shirt in Orbit", "Pegs"], tune: [66, "sine", [0, null, null, 7, null, null, 12, null, 11, null, null, 7, null, 4, null, null]] },
  { id: "fish", name: "Ten Minutes of Fish", col: "#2F9AA0", mins: [10, 10, 10], poster: [12, 240, 300, 310], draw: drawFish, desc: "It does what it says. Gerald reads the paper.",
    eps: ["Fish", "More Fish", "Fish Again", "The Crossword", "Fish, Slightly to the Left", "Gerald Looks Up"], tune: [72, "sine", [0, null, 4, null, 9, null, 7, null, 5, null, 4, null, 2, null, null, null]] },
  { id: "bus", name: "The Night Bus", col: "#9B6BD6", mins: [20, 22, 19], poster: [9, 330, 260, 320], draw: drawBus, desc: "A cat drives. Nobody asks where to.",
    eps: ["Not the 14", "The Potted Passenger", "Request Stop", "Exact Change", "Left Sock Lane", "Last One Home"], tune: [92, "triangle", [0, 7, 10, 7, 3, 10, 12, 10, -2, 5, 8, 5, 2, 8, 10, 8]] },
];
window.SHOWS.forEach(s => { s.en = s.name; s.name = tr(s.name); s.desc = tr(s.desc); s.eps = s.eps.map(e => tr(e)); });
window.TVPen = Pen; window.TVkit = { clamp, mix, ease, rnd, floor, INK, blend };
})();
