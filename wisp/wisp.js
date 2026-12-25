/* The wisp: one sheet of fine threads, twisted as it rises. One WebGL canvas for the whole page;
   it moves into whichever .smoke host is on screen and rises from the element marked [data-bowl] in it.
   Air: a column of 32 cells; the pointer pushes the cells beside it, and the push drifts up with the smoke. */
const Smoke = (() => {
  const N = 32, THREADS = 190, STEPS = 150;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = document.createElement('canvas'); cv.className = 'smoke'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
  const api = { ok: !!gl, tint() {}, body() {}, puff() {}, host: null };
  if (!gl) return api;
  const VS = `
  precision highp float;
  attribute vec2 a; attribute float k;
  uniform vec2 res, src; uniform float t, rise, unit, thick, bowl, dim; uniform float air[${N}];
  uniform vec3 c0, c1, c2;
  varying vec4 col;
  float wind(float v){ float f = clamp(v, 0., 1.) * 31.; float i = min(floor(f), 30.); float r = f - i; return mix(air[int(i)], air[int(i) + 1], r*r*(3.-2.*r)); }
  void main(){
    float u = a.x, v = a.y, s = k * 2.4;
    float grow = pow(v, 1.15);
    float w = max(unit * thick * (.035 + .08 * smoothstep(0., .25, v) + .52 * grow), 0.);
    float T = t * .55;
    // the spine: the S of WISP's mark near the bowl, looser as it rises
    float spine = unit * ( -.17 * sin(v * 11. - T * .55 + s * .25) * smoothstep(0., .16, v) * (1. - .45 * v)
                          + .30 * grow * sin(v * 5.2 - T * .8 + 1.3 + s * .7)
                          + .16 * grow * sin(v * 9.4 - T * 1.25 + s) );
    // the sheet: turned edge-on and back, its far edge curling over
    float turn = v * 5.6 - T * .7 + s * 1.7 + .7 * sin(v * 3.1 + T * .35);
    float open = smoothstep(.0, .2, v); // it leaves the bowl flat and wide, and only then begins to turn
    float fold = u * mix(1., cos(turn), open) + .42 * sin(u * 2.7 + v * 7.5 - T * 1.1 + s) * smoothstep(.05, .5, v)
               + .20 * sin(u * 6.2 - v * 11. + T * 1.4) * smoothstep(.3, .9, v);
    float lift = w * .34 * sin(u * 2.2 + turn * 1.3) * open * smoothstep(.05, .5, v);
    float x = src.x + bowl * u * .3 * (1. - smoothstep(0., .13, v)) + spine + w * fold + wind(v);
    float y = src.y - v * rise - lift;
    gl_Position = vec4(x / res.x * 2. - 1., 1. - y / res.y * 2., 0., 1.);
    float g = u * .5 + .5;
    vec3 c = mix(mix(c0, c1, smoothstep(.0, .55, g)), c2, smoothstep(.5, 1., g));
    c = mix(c, vec3(1.), .16 * (1. - v));
    float edge = 1. - pow(abs(u), 6.);
    float al = smoothstep(0., .035, v) * pow(1. - v, .95) * edge * mix(1., .55, k);
    al *= .75 + .25 * sin(u * 23. + k * 9.);
    al *= mix(.55, 1., smoothstep(0., .2, v));
    al *= dim;
    col = vec4(c * al, al * .6);
  }`;
  const FS = 'precision mediump float; varying vec4 col; void main(){ gl_FragColor = col; }';
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let U; const data = [], SHEETS = 2;
  for (let k = 0; k < SHEETS; k++) for (let i = 0; i < THREADS; i++) { const u = (i / (THREADS - 1)) * 2 - 1; for (let j = 0; j < STEPS; j++) data.push(u, j / (STEPS - 1), k); }
  function setup() {
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  const la = gl.getAttribLocation(P, 'a'), lk = gl.getAttribLocation(P, 'k');
  gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(lk); gl.vertexAttribPointer(lk, 1, gl.FLOAT, false, 12, 8);
  U = Object.fromEntries(['res', 'src', 't', 'rise', 'unit', 'thick', 'bowl', 'dim', 'air', 'c0', 'c1', 'c2'].map(n => [n, gl.getUniformLocation(P, n)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  }
  try { setup(); } catch (e) { api.ok = false; return api; } // no smoke: the drawn curl stays

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const REST = ['#8B78FF', '#C8A8FF', '#FFC4DF'].map(rgb);
  const now = REST.map(c => c.slice()); let want = REST, thick = 1, thickTo = 1, dim = 0, dimTo = 1;
  const air = new Float32Array(N), vel = new Float32Array(N), out = new Float32Array(N);
  let host = null, W = 0, H = 0, dpr = 1, sx = 0, sy = 0, bw = 0, rise = 1, unit = 1, time = 40, last = 0, raf = 0, seen = false, lost = false, px = null, py = 0, pt = 0;
  function measure() {
    if (!host) return;
    const src = host.querySelector('[data-bowl]'), r = host.getBoundingClientRect(), b = src.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = r.width; H = r.height;
    const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    sx = b.left - r.left + b.width / 2; sy = b.top - r.top + 2 + b.height * (+src.dataset.bowl || 0); bw = b.width;
    rise = sy * (+host.dataset.reach || 1.06); unit = Math.min(rise * .5, W * .5);
    gl.viewport(0, 0, cw, ch);
  }
  function draw() {
    if (lost) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.res, W, H); gl.uniform2f(U.src, sx, sy); gl.uniform1f(U.t, time); gl.uniform1f(U.rise, rise); gl.uniform1f(U.unit, unit);
    gl.uniform1f(U.thick, thick); gl.uniform1f(U.bowl, bw); gl.uniform1f(U.dim, dim * api.level); gl.uniform1fv(U.air, out);
    gl.uniform3fv(U.c0, now[0]); gl.uniform3fv(U.c1, now[1]); gl.uniform3fv(U.c2, now[2]);
    for (let i = 0; i < THREADS * SHEETS; i++) gl.drawArrays(gl.LINE_STRIP, i * STEPS, STEPS);
  }
  api.level = .085;
  function tick(ms) {
    raf = 0; if (lost || !seen || document.hidden) return;
    const dt = Math.max(0, Math.min(.05, (ms - last) / 1000)); // never backwards: the first frame's stamp can be older than "now"
    last = ms; time += dt;
    // the air: springs back slowly, and drifts up the column
    const up = dt * 5.2;
    for (let i = N - 1; i >= 0; i--) {
      const f = Math.max(0, i - up), a = Math.floor(f), r = f - a, b = Math.min(N - 1, a + 1);
      vel[i] = (vel[a] * (1 - r) + vel[b] * r) * Math.exp(-dt * 1.5) - air[i] * dt * 2.6;
      air[i] = (air[a] * (1 - r) + air[b] * r) + vel[i] * dt;
    }
    const cap = unit * .5;
    for (let i = 0; i < N; i++) { const m = (air[Math.max(0, i - 2)] + 2 * air[Math.max(0, i - 1)] + 3 * air[i] + 2 * air[Math.min(N - 1, i + 1)] + air[Math.min(N - 1, i + 2)]) / 9; out[i] = cap * Math.tanh(m / cap) * Math.min(1, i / 7); }
    const e = 1 - Math.exp(-dt * 2.2);
    now.forEach((c, i) => c.forEach((v, j) => { c[j] += (want[i][j] - v) * e; }));
    thick += (thickTo - thick) * e; dim += (dimTo - dim) * e;
    draw(); raf = requestAnimationFrame(tick);
  }
  const go = () => { if (!raf && !lost && seen && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function push(x, y) {
    if (!host || calm.matches) return;
    const r = host.getBoundingClientRect(), t = performance.now(), X = x - r.left, Y = y - r.top;
    if (px !== null && t - pt < 120) {
      const dx = X - px, v = (sy - Y) / rise;
      if (v > -.05 && v < 1.1) for (let i = 0; i < N; i++) {
        const d = (i / (N - 1) - v) * rise, near = Math.exp(-(d * d) / (2 * 80 * 80)), side = Math.exp(-Math.pow((X - sx - air[i]) / (unit * .9), 2));
        vel[i] += Math.max(-60, Math.min(60, dx)) * 2.2 * near * side;
      }
      for (let i = 0; i < N; i++) vel[i] = Math.max(-520, Math.min(520, vel[i]));
    }
    px = X; py = Y; pt = t;
  }
  addEventListener('pointermove', e => push(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => push(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  // the graphics card can take the canvas away at any time: show the drawn curl until it gives it back
  const light = () => hosts.forEach(h => h.classList.toggle('lit', !lost && h === host));
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.style.display = 'none'; light(); });
  cv.addEventListener('webglcontextrestored', () => { try { setup(); } catch (e) { return; } lost = false; cv.style.display = ''; dim = calm.matches ? 1 : 0; light(); measure(); if (calm.matches) draw(); else go(); });
  document.addEventListener('visibilitychange', go);
  addEventListener('resize', () => { measure(); if (calm.matches) draw(); });
  const io = new IntersectionObserver(list => {
    for (const e of list) e.target._in = e.intersectionRatio;
    const best = hosts.filter(h => h._in > .02 && h.querySelector('[data-bowl]').getClientRects().length).sort((a, b) => b._in - a._in)[0];
    if (!best) { seen = false; return; }
    if (best !== host) { host = best; api.host = host; host.prepend(cv); light(); dim = 0; want = host._tint || REST; thickTo = host._thick || 1; want.forEach((c, i) => { now[i] = c.slice(); }); thick = thickTo; air.fill(0); vel.fill(0); measure(); }
    seen = true; if (calm.matches) { dim = 1; draw(); } else go();
  }, { threshold: [0, .05, .2, .4, .6, .8] });
  const hosts = [...document.querySelectorAll('[data-smoke]')]; hosts.forEach(h => { h._in = 0; io.observe(h); });
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { measure(); if (calm.matches && host) draw(); }); hosts.forEach(h => ro.observe(h)); }
  api.tint = (h, list) => { h._tint = list && list.length ? [0, 1, 2].map(i => rgb(list[Math.min(i, list.length - 1)])) : REST; if (h === host) { want = h._tint; if (calm.matches) { want.forEach((c, i) => { now[i] = c.slice(); }); draw(); } } };
  api.body = (h, n) => { h._thick = n; if (h === host) { thickTo = n; if (calm.matches) { thick = n; draw(); } } };
  api.measure = measure;
  return api;
})();

/* ---------- small helpers ---------- */
// Hebrew and Russian: words.js has the dictionary, ../assets/lang.js translates whole strings by itself.
// tr() is for what's put together here; in Hebrew, whatever gets Hebrew words reads right to left.
const LANG = document.documentElement.lang, DICT = (window.I18N || {})[LANG] || {};
const tr = (s, v = {}) => (DICT[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
if (LANG === 'he') {
  const turn = n => { if (n.nodeType === 3) { const p = n.parentElement; if (p && p.dir !== 'rtl' && /[\u0590-\u05FF]/.test(n.nodeValue) && !p.closest('svg, .langs')) p.dir = 'rtl'; } else for (const c of n.childNodes) turn(c); };
  new MutationObserver(all => all.forEach(m => m.type === 'characterData' ? turn(m.target) : m.addedNodes.forEach(turn))).observe(document.body, { childList: true, subtree: true, characterData: true });
}
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v; else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat(9).filter(x => x != null && x !== false && x !== ''));
  return n;
};
const btn = (cls, label, run, more = {}) => el('button', { class: cls, type: 'button', onclick: run, ...more }, label);
const ic = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${d}"/>`; return s; };
const I = {
  shuffle: 'M1.5 4.5h2.6c3.4 0 4.4 7 7.8 7h2.6M1.5 11.5h2.6c1.3 0 2.2-1 3-2.3M9 6.8c.8-1.3 1.7-2.3 2.9-2.3h2.6M12.5 2.5l2 2-2 2M12.5 9.5l2 2-2 2', tick: 'M3.5 8.5l3 3 6-7', cross: 'M3.5 3.5l9 9M12.5 3.5l-9 9',
  back: 'M10 3L5 8l5 5', plus: 'M8 3v10M3 8h10', minus: 'M3 8h10', bell: 'M4 11.5V7a4 4 0 0 1 8 0v4.5l1.2 1.2H2.8zM6.5 14h3', swap: 'M2 5.5h10.5M9.8 2.8l2.7 2.7-2.7 2.7M14 10.5H3.5M6.2 7.8l-2.7 2.7 2.7 2.7',
  flame: 'M8 14.5c-3 0-5-2-5-4.8 0-2.6 2-4.2 2.6-6.7 1.6 1.2 2.2 2.6 2.2 3.8.7-.6 1.2-1.6 1.3-2.8 2.2 1.6 3.9 3.6 3.9 5.9 0 2.6-2 4.6-5 4.6z', snow: 'M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5M6.3 2.6L8 4l1.7-1.4M6.3 13.4L8 12l1.7 1.4',
  thumb: 'M5.2 7.2 7.6 2.4c1 0 1.7.8 1.6 1.8L8.9 6.4h3.6c.9 0 1.6.9 1.4 1.8l-1 4.6c-.2.7-.8 1.2-1.5 1.2H5.2zM2 7.2h2.2v6.6H2z', great: 'M8 1.5l1.6 4.4 4.4 1.6-4.4 1.6L8 13.5l-1.6-4.4L2 7.5l4.4-1.6z', timer: 'M2.7 9.2a5.3 5.3 0 1 0 10.6 0a5.3 5.3 0 1 0-10.6 0M8 9.2V6.3M6.3 1.6h3.4M12.3 4.6l1-1', flip: 'M2.8 8a5.2 5.2 0 1 0 1.6-3.8M2.5 2v3h3',
  fruity: 'M8 4.8C6.4 3.7 2.8 3.9 2.8 7.8c0 3.3 2.3 6.2 3.7 6.2.7 0 .9-.4 1.5-.4s.8.4 1.5.4c1.4 0 3.7-2.9 3.7-6.2 0-3.9-3.6-4.1-5.2-3zM8 4.8c0-1.4.6-2.4 1.9-3.1', citrus: 'M1.8 8.5h12.4a6.2 6.2 0 0 1-12.4 0zM8 8.5v5.8M8 8.5l-4.2 4M8 8.5l4.2 4',
  berry: 'M2.2 11.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M8.6 11a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M4.8 8.8C5 5.6 7 3.2 10 1.8M11.2 8.4c-.4-2.8-.6-4.8-1.2-6.6', floral: 'M6.5 6.2a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M6.3 3a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M9.5 6.2a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M6.3 9.4a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M3.1 6.2a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M8 11.1V15',
  sour: 'M3.1 11.4c-1.4-2 .1-5 2.6-6.7s5.8-1.8 7.2.2s-.1 5-2.6 6.7s-5.8 1.8-7.2-.2zM3.2 12.8l-1 1M12.8 3.2l1-1M6 10l4-4',
  hookah: 'M6.5 1.5h3M8 1.5v3M5.5 4.5h5l-.8 2.5H6.3zM8 7v3.5M5 10.5h6l1 4H4zM11 12.5c1.8 0 3-.6 3-2.5', bowl: 'M2.5 4.5h11c-.4 3.6-2.6 6-5.5 6s-5.1-2.4-5.5-6zM6 10.5v2.5h4v-2.5M4.5 13h7', hmd: 'M2.5 12h11M3.5 12a4.5 4.5 0 0 1 9 0M6 8.6v.1M8 7.6v.1M10 8.6v.1',
  vase: 'M6 2h4M7 2v3.2L3.8 12A1.6 1.6 0 0 0 5.3 14.5h5.4A1.6 1.6 0 0 0 12.2 12L9 5.2V2', tongs: 'M4 14.5L7.4 2.5M12 14.5L8.6 2.5M5.2 10h5.6', coals: 'M2.5 12l2-4h7l2 4zM4.5 8l1.2-3.5h4.6L11.5 8',
};
const calmly = matchMedia('(prefers-reduced-motion: reduce)');
const grams = n => tr('{n} g', { n: Math.round(n * 10) / 10 });
const money = n => '$' + Math.round(n).toLocaleString('en-US');

/* ---------- the tins: four made-up brands, each with its own label ---------- */
const TINS = [
  { id: 'peach', brand: 'Halden', name: 'Night Peach', c: '#FFAF7A', fam: 'Orchard fruit', left: 46 },
  { id: 'lemon', brand: 'Ossa', name: 'Lemon Peel', c: '#F7E04B', fam: 'Citrus', left: 50 },
  { id: 'cherry', brand: 'Mothlight', name: 'Sour Cherry', c: '#EA4168', fam: 'Berry', strong: true, left: 38 },
  { id: 'mint', brand: 'Low Tide', name: 'Cold Mint', c: '#59D8A1', fam: 'Cool', cold: true, left: 24 },
  { id: 'apple', brand: 'Halden', name: 'Green Apple', c: '#9CCB3B', fam: 'Orchard fruit', left: 31 },
  { id: 'grape', brand: 'Ossa', name: 'Pink Grapefruit', c: '#FF7F76', fam: 'Citrus', left: 12 },
  { id: 'blue', brand: 'Mothlight', name: 'Blueberry Fog', c: '#6C7BF0', fam: 'Berry', strong: true, left: 50 },
  { id: 'rose', brand: 'Low Tide', name: 'Lychee Rose', c: '#F08CC0', fam: 'Floral', left: 42 },
];
const tin = id => TINS.find(t => t.id === id);
const FULL = 50;
let uid = 0;
/** A round tin seen a little from above. Each brand draws its own label. */
function tinArt(t) {
  const n = 'n' + (++uid), c = t.c;
  const look = {
    Halden: { body: '#F1ECF5', ink: '#1A1626', lid: '#D9D2E2', art: `<circle cx="88" cy="85" r="22" fill="${c}"/><rect x="0" y="86" width="140" height="3" fill="#F1ECF5"/><rect x="0" y="93" width="140" height="2.5" fill="#F1ECF5"/><rect x="0" y="99" width="140" height="2" fill="#F1ECF5"/>`, tx: 22, ty: 76 },
    Mothlight: { body: '#14111F', ink: c, lid: '#231E33', art: `<g fill="none" stroke="${c}" stroke-width="1.8"><path d="M70 80C58 64 36 63 26 70C34 88 52 94 70 88C88 94 106 88 114 70C104 63 82 64 70 80Z"/><path d="M70 88C60 93 53 100 53 108C62 108 68 101 70 95C72 101 78 108 87 108C87 100 80 93 70 88Z"/></g><circle cx="46" cy="77" r="4.5" fill="${c}"/><circle cx="94" cy="77" r="4.5" fill="${c}"/><path d="M70 74V98" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`, tx: 0 },
    Ossa: { body: c, ink: '#17121F', lid: '#F6F2F9', art: Array.from({ length: 9 }, (_, i) => `<rect x="${17 + i * 12.5}" y="${78 + Math.abs(4 - i) * 4}" width="6" height="60" fill="#17121F"/>`).join(''), tx: 57, ty: 73 },
    'Low Tide': { body: '#211B3A', ink: '#F6F2F9', lid: '#352C5C', art: [0, 1, 2, 3].map(i => `<path d="M8 ${82 + i * 8}q15.5-9 31 0t31 0t31 0t31 0" fill="none" stroke="${c}" stroke-width="${5 - i}" opacity="${1 - i * .17}"/>`).join(''), tx: 22, ty: 72 },
  }[t.brand];
  const word = look.tx ? `<text x="${look.tx}" y="${look.ty}" font-family="Onest, sans-serif" font-weight="700" font-size="10.5" fill="${look.ink}">${t.brand}</text>` : '';
  return `<svg viewBox="0 0 140 122" aria-hidden="true"><defs><clipPath id="${n}c"><path d="M14 40V96C14 107 39 115 70 115S126 107 126 96V40C126 51 101 58 70 58S14 51 14 40Z"/></clipPath>
    <linearGradient id="${n}s" x1="0" x2="1"><stop offset="0" stop-color="#05040A" stop-opacity=".62"/><stop offset=".2" stop-color="#05040A" stop-opacity=".05"/><stop offset=".34" stop-color="#fff" stop-opacity=".28"/><stop offset=".48" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#05040A" stop-opacity=".12"/><stop offset="1" stop-color="#05040A" stop-opacity=".7"/></linearGradient>
    <radialGradient id="${n}t" cx=".36" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#05040A" stop-opacity=".35"/></radialGradient></defs>
    <g clip-path="url(#${n}c)"><rect x="10" y="30" width="120" height="90" fill="${look.body}"/>${look.art}${word}<rect x="10" y="30" width="120" height="90" fill="url(#${n}s)"/></g>
    <path d="M12 26V38C12 50 38 58 70 58S128 50 128 38V26Z" fill="${look.lid}"/><path d="M12 26V38C12 50 38 58 70 58S128 50 128 38V26Z" fill="url(#${n}s)"/>
    <ellipse cx="70" cy="26" rx="58" ry="20" fill="${look.lid}"/><ellipse cx="70" cy="26" rx="58" ry="20" fill="url(#${n}t)"/><ellipse cx="70" cy="25.5" rx="49" ry="15.5" fill="none" stroke="#05040A" stroke-opacity=".28"/><ellipse cx="70" cy="26" rx="57.5" ry="19.5" fill="none" stroke="#fff" stroke-opacity=".32"/></svg>`;
}

/* ---------- the bowl: WISP's cut-open drawing, the mix in layers ---------- */
const split = mix => { // 20 g between them; the cold one gets less, as it is felt first
  const w = mix.map(t => (t.cold ? .6 : 1)), all = w.reduce((a, b) => a + b, 0);
  return mix.map((t, i) => ({ ...t, g: 20 * w[i] / all }));
};
const RIM = 62, FLOOR = 204, CHAMBER = `M312 ${RIM}L548 ${RIM}C546 128 522 186 500 ${FLOOR}L360 ${FLOOR}C338 186 314 128 312 ${RIM}Z`;
const BODY = `M294 ${RIM}C296 142 332 210 362 236L362 378Q354 386 355 392Q360 402 430 402Q500 402 505 392Q506 386 498 378L498 236C528 210 564 142 566 ${RIM}Z`;
function layers(mix) {
  const cold = mix.filter(x => x.cold), rest = mix.filter(x => !x.cold), light = rest.filter(x => !x.strong), strong = rest.filter(x => x.strong);
  if (light.length && (strong.length || cold.length)) return [light, [...strong, ...cold]];
  if (!light.length && strong.length && cold.length) return [strong, cold];
  const half = Math.ceil(rest.length / 2); return [rest.slice(0, half), [...rest.slice(half), ...cold]];
}
function bowlArt(mix, fresh = []) {
  const n = 'b' + (++uid), [low, high] = layers(mix), sum = l => l.reduce((s, x) => s + x.g, 0), all = sum(low) + sum(high);
  const cut = high.length ? (low.length ? RIM + (FLOOR - RIM) * (sum(high) / all) * .86 : FLOOR) : RIM, dip = low.length && high.length ? cut + 20 : cut;
  const row = (list, y0, y1, d0) => { let x = 300; return list.map((t, i) => { const w = 260 * t.g / sum(list), isNew = fresh.includes(t.id);
    const r = `<g${isNew ? ` class="pour" style="--d:${d0 + i * 90}ms"` : ''}><rect x="${(x - .5).toFixed(1)}" y="${y0}" width="${(w + 1).toFixed(1)}" height="${y1 - y0}" fill="${t.c}"/></g>` + (i ? `<path d="M${x.toFixed(1)} ${y0}V${y1}" stroke="#08070D" stroke-opacity=".7" stroke-width="2.5"/>` : ''); x += w; return r; }).join(''); };
  const g = (id, a) => `<linearGradient id="${n}${id}" gradientUnits="userSpaceOnUse" x1="294" x2="566" y1="0" y2="0">${a.map((c, i) => `<stop offset="${i / (a.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return `<svg viewBox="276 48 308 366" role="img" aria-label="${mix.length ? tr('Bowl with {list}', { list: mix.map(t => t.name).join(', ') }) : tr('An empty bowl')}"><defs>
    ${g('a', ['#15132B', '#35306A', '#7C70C4', '#453D86', '#262250', '#100E22'])}${g('r', ['#2E2960', '#C9BFFA', '#2A2558'])}
    <clipPath id="${n}c"><path d="${CHAMBER}"/></clipPath><clipPath id="${n}t"><path d="M296 20H564V${cut}C520 ${dip} 340 ${dip} 296 ${cut}Z"/></clipPath>
    <linearGradient id="${n}i" gradientUnits="userSpaceOnUse" x1="312" x2="548" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".18" stop-color="#000" stop-opacity=".08"/><stop offset=".38" stop-color="#fff" stop-opacity=".16"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    <linearGradient id="${n}v" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".16" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
    <linearGradient id="${n}d" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    <filter id="${n}l" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.16" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.2 -1"/></filter></defs>
    <path d="${BODY}" fill="url(#${n}a)"/><g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2"><path d="M362 262Q430 276 498 262"/><path d="M362 346Q430 360 498 346"/></g><path d="M362 292Q430 306 498 292L498 316Q430 330 362 316Z" fill="#E5BDF6" opacity=".22"/><path d="${BODY}" fill="url(#${n}d)"/>
    <path d="M326 96C330 144 348 184 370 210" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="7" stroke-linecap="round"/>
    <path d="${CHAMBER}" fill="#0C0A14"/><g fill="#040308">${[372, 401, 430, 459, 488].map(x => `<rect x="${x - 4}" y="202" width="8" height="8" rx="3"/>`).join('')}</g>
    <g clip-path="url(#${n}c)">${low.length ? row(low, high.length ? cut - 2 : RIM, FLOOR, 0) : ''}${high.length ? `<g clip-path="url(#${n}t)">${row(high, RIM, FLOOR + 12, low.length ? 140 : 0)}</g>` : ''}
      ${low.length && high.length ? `<path d="M300 ${cut}C340 ${dip} 520 ${dip} 560 ${cut}" fill="none" stroke="#08070D" stroke-opacity=".75" stroke-width="2.5"/>` : ''}
      ${mix.length ? `<rect x="296" y="52" width="268" height="156" filter="url(#${n}l)" opacity=".42"/>` : ''}<path d="${CHAMBER}" fill="url(#${n}v)"/><path d="${CHAMBER}" fill="url(#${n}i)"/></g>
    <path d="${CHAMBER}" fill="none" stroke="#CFC5FF" stroke-opacity=".6" stroke-width="2.5"/><path d="M294 ${RIM - 7}H312V${RIM}H294ZM548 ${RIM - 7}H566V${RIM}H548Z" fill="url(#${n}r)"/></svg>`;
}

/* ---------- Home: the shelf and the mix ---------- */
const chosen = [];
const bowlHost = $('.bowl'), endHost = $('.end');
const level = t => (t.left > 28 ? 'ok' : t.left > 14 ? 'mid' : 'low');
function drawShelf() {
  $('#shelf').replaceChildren(...TINS.map(t => btn('tin', [el('span', { class: 'tin-pic', html: tinArt(t) }), el('span', { class: 'tin-left ' + level(t) }, el('i', { style: `--l:${t.left / FULL}` }), el('small', { text: grams(t.left) })), el('b', { text: t.name }), el('small', { text: t.brand + ', ' + tr(t.strong ? 'strong' : t.cold ? 'cooling' : 'light') })], () => toggle(t), { 'data-id': t.id, 'aria-pressed': 'false' })));
}
function toggle(t) {
  const i = chosen.indexOf(t.id);
  if (i >= 0) chosen.splice(i, 1);
  else if (chosen.length === 4) return say('Four is the most in one bowl. Take one out first.');
  else if (t.left < 5) return say(tr('{name} is nearly empty.', { name: t.name }));
  else chosen.push(t.id);
  say(''); drawMix(i < 0 ? [t.id] : []);
}
const say = x => { $('#said').textContent = x; };
function drawMix(fresh = []) {
  const mix = split(chosen.map(tin));
  $('#bowl').innerHTML = bowlArt(mix, fresh);
  document.querySelectorAll('.tin').forEach(b => { const on = chosen.includes(b.dataset.id); b.setAttribute('aria-pressed', on); b.style.setProperty('--c', tin(b.dataset.id).c); });
  $('#shelf').classList.toggle('choosing', chosen.length > 0);
  $('#parts').replaceChildren(...(mix.length ? mix.map(t => el('li', { style: `--c:${t.c}` }, el('b', { text: t.name }), el('span', { text: grams(t.g) }))) : [el('li', { class: 'none', text: 'The bowl is empty.' })]));
  $('#mix').disabled = !mix.length;
  Smoke.tint(bowlHost, mix.map(t => t.c)); Smoke.body(bowlHost, mix.length ? .75 + mix.filter(t => t.strong).length * .3 : .4);
}
$('#pick').onclick = () => {
  let note = '';
  if (TINS.filter(t => t.left >= 10).length < 3) { TINS.forEach(t => { t.left = 50; }); drawShelf(); note = 'The shelf was nearly empty, so here are fresh tins.'; }
  const good = TINS.filter(t => t.left >= 10).map(t => ({ t, s: (taste[t.fam] || 0) + Math.random() * 60 })).sort((a, b) => b.s - a.s), out = [];
  for (const { t } of good) if (out.length < 3 && !out.some(x => x.fam === t.fam)) out.push(t);
  const was = chosen.slice(); chosen.splice(0, 9, ...out.map(t => t.id)); say(note); drawMix(chosen.filter(id => !was.includes(id)));
};
$('#mix').onclick = () => {
  if (!chosen.length) return;
  const mix = split(chosen.map(tin)), short = mix.find(p => p.g > tin(p.id).left + .05);
  if (short) return say(tr('Only {left} of {name} left, and this mix needs {need}. Add a tin or change one.', { left: grams(short.left), name: short.name, need: grams(short.g) }));
  for (const p of mix) { const t = tin(p.id); t.left = Math.max(0, Math.round((t.left - p.g) * 10) / 10); const b = document.querySelector(`.tin[data-id="${t.id}"] .tin-left`); b.className = 'tin-left ' + level(t); b.firstChild.style.setProperty('--l', t.left / FULL); b.lastChild.textContent = grams(t.left); }
  deck.unshift({ mix, mine: true }); drawDeck(); Smoke.tint(endHost, mix.map(t => t.c));
  say('20 g taken from your shelf. This bowl now waits below to be rated.');
  chosen.splice(0); $('#parts').replaceChildren(el('li', { class: 'none', text: 'Mixed.' })); document.querySelectorAll('.tin').forEach(b => b.setAttribute('aria-pressed', false)); $('#shelf').classList.remove('choosing'); $('#mix').disabled = true;
};

/* ---------- Rate: the swipe deck, and the taste it teaches ---------- */
const taste = { 'Orchard fruit': 62, Citrus: 48, Berry: 40, Cool: 55, Floral: 22 };
const word = v => (v > 70 ? 'Love' : v > 45 ? 'Like' : v > 25 ? 'So-so' : 'Rarely');
const VERDICT = { good: ['Good', 9], great: ['Great', 18], bad: ['Bad', -16] };
const mk = (...ids) => split(ids.map(tin));
const deck = [{ mix: mk('apple', 'rose', 'mint') }, { mix: mk('blue', 'lemon') }, { mix: mk('grape', 'peach', 'cherry') }, { mix: mk('cherry', 'mint') }];
function drawTaste() {
  const box = $('#taste');
  if (!box.children.length) box.append(...Object.keys(taste).map(k => el('div', { class: 'bar', 'data-k': k }, el('span', { text: k }), el('i'), el('b'))), el('p', { class: 'learnt', role: 'status', text: matchMedia('(pointer: coarse)').matches ? 'Swipe the bowl on top left or right, or use the buttons under it.' : 'Drag the bowl on top (up is great), or use the buttons under it.' }));
  box.querySelectorAll('.bar').forEach(b => { const v = taste[b.dataset.k]; b.children[1].style.setProperty('--v', v / 100); b.children[2].textContent = word(v); });
}
function cardFor(o, i) {
  return el('div', { class: 'card', style: `--i:${i}` }, ...['good', 'great', 'bad'].map(k => el('span', { class: 'stamp ' + k, text: VERDICT[k][0] })),
    el('p', { class: 'card-when', text: o.mine ? 'The one you just mixed' : 'A bowl from last week' }), el('div', { class: 'card-bowl', html: bowlArt(o.mix) }),
    el('ul', {}, o.mix.map(t => el('li', { style: `--c:${t.c}` }, el('b', { text: t.name }), el('span', { text: grams(t.g) })))));
}
let pile;
function drawDeck() {
  const host = $('#deck');
  if (!pile) {
    pile = el('div', { class: 'pile' });
    host.append(pile, el('div', { class: 'verdicts' }, btn('v bad', [ic(I.cross), 'Bad'], () => rate('bad')), btn('v great', [ic(I.great), 'Great'], () => rate('great')), btn('v good', [ic(I.thumb), 'Good'], () => rate('good'))));
  }
  pile.replaceChildren(...deck.slice(0, 3).map(cardFor).reverse());
  const top = pile.lastElementChild; if (top) grab(top);
}
function rate(k) {
  const o = deck.shift(), card = pile.lastElementChild; if (!o) return;
  const fams = [...new Set(o.mix.map(t => t.fam))];
  fams.forEach(f => { taste[f] = Math.max(6, Math.min(97, taste[f] + VERDICT[k][1])); });
  drawTaste(); const list = fams.map(f => tr(f).toLowerCase()).join(', ');
  $('.learnt').textContent = tr(`{verdict}. ${k === 'bad' ? 'Less' : 'More'} {list} from now on.`, { verdict: tr(VERDICT[k][0]), list: DICT[fams[0]] ? list : list.replace(/, ([^,]*)$/, ' and $1') });
  deck.push({ mix: o.mix }); // the pile goes round, so there is always one to try
  card.style.setProperty('--' + k, 1); card.classList.add('off', k);
  setTimeout(drawDeck, calmly.matches ? 0 : 300);
}
function grab(card) {
  let s = null, dx = 0, dy = 0;
  card.addEventListener('pointerdown', e => { if (e.button) return; s = [e.clientX, e.clientY]; card.setPointerCapture(e.pointerId); card.classList.add('held'); });
  card.addEventListener('pointermove', e => {
    if (!s) return; dx = e.clientX - s[0]; dy = Math.min(24, e.clientY - s[1]);
    const up = e.pointerType === 'mouse' && -dy > Math.abs(dx);
    card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 16}deg)`;
    card.style.setProperty('--good', up ? 0 : Math.max(0, Math.min(1, dx / 90))); card.style.setProperty('--bad', up ? 0 : Math.max(0, Math.min(1, -dx / 90))); card.style.setProperty('--great', up ? Math.min(1, -dy / 90) : 0);
  });
  const end = e => {
    if (!s) return; s = null; card.classList.remove('held');
    const up = e.pointerType === 'mouse' && -dy > Math.abs(dx), k = e.type === 'pointercancel' ? '' : up && dy < -80 ? 'great' : dx > 80 ? 'good' : dx < -80 ? 'bad' : '';
    if (k) rate(k); else { card.style.transform = ''; ['good', 'bad', 'great'].forEach(x => card.style.setProperty('--' + x, 0)); }
    dx = dy = 0;
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}

/* ---------- The coals: two dials, and three cubes that heat up ---------- */
const C = { flip: 5, ready: 10, at: 0, on: false };
function coalSvg() {
  const cube = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 14L28 0L56 14L28 28Z" fill="#3A3744"/><path d="M0 14L28 28V60L0 46Z" fill="#24222C"/><path d="M56 14L28 28V60L56 46Z" fill="#16151C"/><g class="ember"><path d="M0 14L28 0L56 14L28 28Z" fill="url(#et)"/><path d="M0 14L28 28V60L0 46Z" fill="url(#es)"/><path d="M56 14L28 28V60L56 46Z" fill="url(#es)" opacity=".7"/><path d="M8 24l8 9-4 8 9 6M36 36l7-6 2 9 7-3M20 10l10 6 11-5" fill="none" stroke="#FFD08A" stroke-width="1.6" stroke-linecap="round"/></g><path d="M0 14L28 0L56 14M0 14L28 28L56 14M28 28V60" fill="none" stroke="#fff" stroke-opacity=".16"/></g>`;
  return `<svg viewBox="20 0 160 124"><defs><linearGradient id="et" x2="1" y2="1"><stop offset="0" stop-color="#FFC27A"/><stop offset="1" stop-color="#F0523A"/></linearGradient><linearGradient id="es" x2="0" y2="1"><stop offset="0" stop-color="#F76B3A"/><stop offset="1" stop-color="#8A2036"/></linearGradient></defs><ellipse cx="100" cy="112" rx="70" ry="9" fill="#000" opacity=".5"/>${[[72, 8], [30, 38], [114, 38], [72, 60]].map(([x, y], i) => `<g class="cube" style="--n:${i}">${cube(x, y)}</g>`).join('')}</svg>`;
}
function dial(k, label, icon) {
  const R = 52, L = 2 * Math.PI * R;
  const step = d => { if (C.on) return; C[k] = Math.max(1, Math.min(20, C[k] + d)); if (k === 'flip' && C.flip >= C.ready) C.ready = Math.min(20, C.flip + 1); if (k === 'ready' && C.ready <= C.flip) C.flip = Math.max(1, C.ready - 1); drawDials(); };
  return el('div', { class: 'dial ' + k, 'data-k': k }, el('span', { class: 'dial-l' }, ic(icon), label), el('div', { class: 'ring', html: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}"/><circle class="arc" cx="60" cy="60" r="${R}" stroke-dasharray="${L}" transform="rotate(-90 60 60)" style="--len:${L}"/></svg><b></b><small>min</small>` }),
    el('div', { class: 'pm' }, btn('round', ic(I.minus), () => step(-1), { 'aria-label': tr('Less, {what}', { what: tr(label) }) }), btn('round', ic(I.plus), () => step(1), { 'aria-label': tr('More, {what}', { what: tr(label) }) })));
}
function drawDials() {
  const box = $('#dials');
  if (!box.children.length) box.append(dial('flip', 'Flip', I.flip), dial('ready', 'Ready', I.flame), btn('btn primary', [ic(I.timer), el('span', { text: 'Start' })], runCoals, { id: 'coalgo' }), el('p', { class: 'said', id: 'coalsay', role: 'status' }));
  for (const d of box.querySelectorAll('.dial')) { const k = d.dataset.k, left = C.on ? Math.max(0, C[k] - C.at) : C[k]; d.querySelector('b').textContent = Math.ceil(left); d.querySelector('.arc').style.strokeDashoffset = `calc(var(--len) * ${1 - left / (C.on ? C[k] : 20)})`; d.classList.toggle('done', C.on && left <= 0); d.querySelectorAll('button').forEach(b => { b.disabled = C.on; }); }
}
function runCoals() {
  const say = x => { $('#coalsay').textContent = x; }, art = $('#coalart'), label = $('#coalgo span');
  if (C.on) { C.on = false; C.at = 0; clearInterval(C.t); label.textContent = 'Start'; say('Stopped.'); art.style.setProperty('--heat', 0); art.classList.remove('flip'); drawDials(); return; }
  C.on = true; C.at = 0; label.textContent = 'Stop'; say('The coals are on.'); art.classList.remove('flip'); art.style.setProperty('--heat', .05); drawDials();
  let flipped = false; const t0 = performance.now();
  C.t = setInterval(() => {
    C.at = (performance.now() - t0) / 1000; art.style.setProperty('--heat', Math.min(1, C.at / C.ready).toFixed(2)); drawDials();
    if (!flipped && C.at >= C.flip) { flipped = true; art.classList.add('flip'); say('Flip the coals. Turn them over so they heat on every side.'); }
    if (C.at >= C.ready) { clearInterval(C.t); C.on = false; label.textContent = 'Start again'; say('The coals are ready. Put them on the bowl.'); drawDials(); }
  }, 100);
}

/* ---------- The lounge: one state, two views (the guest's phone and the room) ---------- */
const L = { open: true, price: 25, served: 0 };
const T = {
  1: { shape: 'round', x: .3, y: 1.7, s: 'free' }, 2: { shape: 'round', x: 3.1, y: 2.1, s: 'smoking', n: 14, mix: mk('peach', 'mint') }, 3: { shape: 'booth', x: .25, y: 4.6, s: 'help', why: 'They want water.' },
  4: { shape: 'square', x: 4.1, y: 5, s: 'free', guest: true }, 5: { shape: 'long', x: 7, y: 3.6, s: 'req', who: 'Maya', mix: mk('blue', 'lemon') }, 6: { shape: 'square', x: 7.7, y: 6.3, s: 'coals', n: 31, mix: mk('apple', 'rose') },
};
const WORD = { free: '', busy: 'Preparing', smoking: '', ready: 'Ready', coals: 'Coals', help: 'Calling', req: 'New order', taken: 'On it' };
const KEY = [['free', 'Free'], ['req', 'New order'], ['busy', 'Preparing'], ['smoking', 'Smoking'], ['coals', 'Coals'], ['help', 'Calling'], ['taken', 'On it']];
const FOOT = { round: [1.5, 1.5], square: [1.5, 1.5], long: [2.5, 1.5], booth: [2.5, 2] };
const chair = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect class="seat" x="-15" y="-10" width="30" height="21" rx="8"/><rect class="back" x="-17" y="-15" width="34" height="7" rx="3.5"/></g>`;
function tableArt(shape) {
  const [w, h] = FOOT[shape].map(v => v * 100); let d = '';
  if (shape === 'round') d = [0, 1, 2, 3].map(i => { const a = i / 4 * Math.PI * 2 - Math.PI / 2; return chair(75 + Math.cos(a) * 55, 75 + Math.sin(a) * 55, i * 90); }).join('') + '<circle class="topp" cx="75" cy="75" r="44"/>';
  else if (shape === 'booth') d = '<path class="sofa" d="M14 190V44Q14 12 46 12H204Q236 12 236 44V190H200V60Q200 48 188 48H62Q50 48 50 60V190Z"/><path class="stitch" d="M32 180V46Q32 30 48 30H202Q218 30 218 46V180"/><rect class="topp" x="68" y="72" width="114" height="100" rx="18"/>';
  else if (shape === 'long') d = [0, 1, 2].map(i => chair(65 + i * 60, 24, 0) + chair(65 + i * 60, 126, 180)).join('') + '<rect class="topp" x="35" y="37" width="180" height="76" rx="18"/>';
  else d = chair(75, 20, 0) + chair(130, 75, 90) + chair(75, 130, 180) + chair(20, 75, 270) + '<rect class="topp" x="35" y="35" width="80" height="80" rx="16"/>';
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${d}</svg>`;
}
const place = (x, y, w, h) => `--x:${x};--y:${y};--w:${w};--h:${h}`;
function drawRoom() {
  const room = $('#room');
  const plant = '<svg viewBox="-50 -50 100 100"><circle class="pot" r="22"/>' + [0, 60, 120, 180, 240, 300].map(a => `<ellipse class="leaf" cy="-28" rx="13" ry="21" transform="rotate(${a})"/>`).join('') + '<circle class="leaf2" r="14"/></svg>';
  const it = (x, y, w, h, html) => el('span', { class: 'it', style: place(x, y, w, h), html });
  room.append(
    it(.8, 0, 3.2, .4, '<svg viewBox="0 0 320 40"><rect class="pane" y="6" width="320" height="24" rx="4"/><path class="pane" d="M0 18H320M107 6V30M213 6V30"/></svg>'),
    it(5, .35, 4.7, 1.5, `<svg viewBox="0 0 470 150"><rect class="bar" x="4" y="6" width="462" height="84" rx="24"/><rect class="bar-l" x="24" y="70" width="422" height="5" rx="2.5"/>${[0, 1, 2, 3, 4].map(i => `<circle class="seat" cx="${55 + i * 90}" cy="124" r="21"/>`).join('')}<text x="235" y="50" text-anchor="middle">Bar</text></svg>`),
    it(4.1, 8.3, 1.6, 1.7, '<svg viewBox="0 0 160 170"><path class="swing" d="M12 164V10A148 148 0 0 1 150 164"/><path d="M12 164V10" stroke="#cfc8f2" stroke-width="8" stroke-linecap="round"/></svg>'),
    it(6.7, 8.650, 2.2, 1, '<svg viewBox="0 0 220 100"><rect class="sofa" x="4" y="6" width="212" height="88" rx="26"/><rect class="seat" x="26" y="34" width="80" height="46" rx="14"/><rect class="seat" x="113" y="34" width="80" height="46" rx="14"/></svg>'),
    it(.2, 8.8, 1, 1, plant), it(8.9, 8.750, 1, 1, plant),
    ...Object.entries(T).map(([n, t]) => btn('tb', [el('span', { class: 'art', html: tableArt(t.shape) }), el('span', { class: 'num' }, el('b', { text: n }), el('small'))], () => openTable(n), { style: place(t.x, t.y, ...FOOT[t.shape]), 'data-n': n })));
  $('#key').append(...KEY.map(([k, w]) => el('li', { class: k }, el('i'), w)));
  paintRoom();
}
function paintRoom() {
  for (const b of document.querySelectorAll('.tb')) { const t = T[b.dataset.n], w = t.s === 'smoking' ? tr('{n} min', { n: t.n }) : WORD[t.s]; b.className = 'tb ' + t.s + (t.shape === 'booth' ? ' bo' : ''); b.querySelector('small').textContent = w; b.setAttribute('aria-label', tr('Table {n}, {what}', { n: b.dataset.n, what: tr(w || 'free') })); }
  const wait = Object.entries(T).filter(([, t]) => ['req', 'help', 'coals'].includes(t.s)).sort((a, b) => (b[0] === '4') - (a[0] === '4'));
  $('#waits').replaceChildren(...(wait.length ? wait.map(([n, t]) => btn('wait ' + t.s, [ic(t.s === 'coals' ? I.flame : I.bell), el('b', { text: tr('Table {n}', { n }) }), WORD[t.s]], () => openTable(n))) : [el('p', { text: 'Nothing is waiting.' })]));
}
/** A window over the room. */
let sheet = null, sheetFor = null;
function closeSheet(focus = true) { if (!sheet) return; sheet.remove(); sheet = null; if (focus) document.querySelector(`.tb[data-n="${sheetFor}"]`)?.focus({ preventScroll: true }); }
function openSheet(n, title, body, acts, cls = '') {
  closeSheet(false); sheetFor = n;
  sheet = el('div', { class: 'sheet ' + cls, role: 'dialog', 'aria-label': tr('Table {n}: {title}', { n, title: tr(title) }), onkeydown: e => { if (e.key === 'Escape') closeSheet(); } },
    btn('x', ic(I.cross), () => closeSheet(), { 'aria-label': 'Close' }), el('p', { class: 'sheet-k', text: tr('Table {n}', { n }) }), el('h4', { text: title }), ...body, el('div', { class: 'acts' }, acts));
  $('#room').append(sheet); (sheet.querySelector('.acts .btn') || sheet).focus({ preventScroll: true });
}
const mixLine = mix => el('ul', { class: 'parts' }, mix.map(t => el('li', { style: `--c:${t.c}` }, el('b', { text: t.name }), el('span', { text: grams(t.g) }))));
const setT = (n, s, more = {}) => { Object.assign(T[n], { s }, more); paintRoom(); if (n === '4' || n === 4) tellGuest(); };
let coalT = {};
function serve(n) {
  L.served++; drawBoard(); setT(n, 'smoking', { n: 0 }); clearTimeout(coalT[n]);
  coalT[n] = setTimeout(() => { if (T[n].s === 'smoking') setT(n, 'coals', { n: 20 }); }, 12000);
}
function openTable(n) {
  const t = T[n], P = (label, run, icon = I.tick) => btn('btn primary', [ic(icon), label], () => { closeSheet(false); run(); }), G = (label, run) => btn('btn glass', label, () => { closeSheet(false); run(); });
  if (t.s === 'free') return bookTable(n);
  if (t.s === 'req') return openSheet(n, t.guest ? 'New order, from the phone' : tr('New order from {name}', { name: t.who }), [el('div', { class: 'mini', html: bowlArt(t.mix) }), mixLine(t.mix), t.level != null ? el('p', { class: 'sheet-p', text: tr('Strength {level}, ice {ice}', t) }) : ''], [G('Decline', () => setT(n, 'free', { mix: null, declined: true })), P('Accept', () => setT(n, 'busy', { step: 1 }))]);
  if (t.s === 'busy') { const heating = t.step >= 2; return openSheet(n, 'Preparing', [t.mix ? mixLine(t.mix) : '', el('p', { class: 'sheet-p', text: heating ? 'The coals are on.' : 'The bowl is packed. Put the coals on.' })], [heating ? P('Served', () => serve(n)) : P('Coals on', () => setT(n, 'busy', { step: 2 }), I.flame)]); }
  if (t.s === 'smoking') return openSheet(n, 'Smoking', [t.mix ? mixLine(t.mix) : '', el('p', { class: 'sheet-p', text: tr('Served {n} min ago. WISP rings when the coals need changing.', t) })], [G('Check out', () => setT(n, 'free', { mix: null, step: 0 }))]);
  if (t.s === 'coals') return openSheet(n, 'Time to change the coals', [el('p', { class: 'sheet-p', text: 'It rings on every phone until someone answers.' })], [P('Changed', () => { setT(n, 'smoking'); }, I.flame)], 'hot');
  const back = t.was || 'smoking';
  if (t.s === 'help') return openSheet(n, 'A table needs you', [el('p', { class: 'sheet-p', text: t.why })], [G('2 more min', () => {}), P('On it', () => { setT(n, 'taken'); setTimeout(() => { if (T[n].s === 'taken') setT(n, back, { n: T[n].n || 22, mix: T[n].mix || mk('rose', 'lemon') }); }, 5000); })], 'call');
  return openSheet(n, 'On it', [el('p', { class: 'sheet-p', text: 'Someone is on the way to this table.' })], []);
}
function bookTable(n) {
  let k = 1, lv = 'Medium'; const b = el('b', { text: '1' }), set = d => { k = Math.max(1, Math.min(4, k + d)); b.textContent = k; };
  const seg = el('div', { class: 'seg', role: 'group', 'aria-label': 'Strength' }, ['Light', 'Medium', 'Strong'].map(w => btn('', w, e => { lv = w; for (const x of e.currentTarget.parentNode.children) x.setAttribute('aria-pressed', x === e.currentTarget); }, { 'aria-pressed': String(w === lv) })));
  openSheet(n, 'New reservation', [el('p', { class: 'sheet-p', text: 'How many hookahs?' }), el('div', { class: 'count' }, btn('round', ic(I.minus), () => set(-1), { 'aria-label': 'One less' }), b, btn('round', ic(I.plus), () => set(1), { 'aria-label': 'One more' })), seg],
    [btn('btn primary', [ic(I.shuffle), 'Mix'], () => { const mix = lv === 'Light' ? mk('peach', 'lemon', 'rose') : lv === 'Strong' ? mk('cherry', 'blue', 'mint') : mk('apple', 'cherry', 'mint');
      openSheet(n, k > 1 ? tr('{n} hookahs, {strength}', { n: k, strength: DICT[lv] ? tr(lv.toLowerCase() + ' mix') : lv.toLowerCase() }) : tr(`${lv} mix`), [el('div', { class: 'mini', html: bowlArt(mix, mix.map(t => t.id)) }), mixLine(mix)], [btn('btn primary', [ic(I.tick), 'Reserve'], () => { closeSheet(false); setT(n, 'busy', { step: 1, mix, declined: false }); })]); })]);
}

/* The guest's phone */
const G = { step: 'locked', level: 5, ice: 2, fl: new Set(), mix: null };
const FL = { Fruity: ['fruity', ['peach', 'apple']], Citrus: ['citrus', ['lemon', 'grape']], Berry: ['berry', ['blue', 'cherry']], Sour: ['sour', ['cherry', 'lemon']], Floral: ['floral', ['rose', 'peach']], Cooling: ['snow', ['mint', 'apple']] };
const levelWord = v => (v < 1 ? 'Very light' : v < 4 ? 'Light' : v < 7 ? 'Medium' : v < 9 ? 'Strong' : 'Very strong'), iceWord = v => (v < 1 ? 'Off' : v < 4 ? 'A little' : v < 7 ? 'Cool' : 'Icy');
function vslider(k, label, icon, wordOf) {
  const num = el('b'), cap = el('span', { class: 'vs-w' }), box = el('div', { class: 'vs ' + k, role: 'slider', tabindex: '0', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 10 }, el('i'), num, ic(icon));
  const show = () => { const v = G[k]; box.style.setProperty('--p', v / 10); num.textContent = v; cap.textContent = wordOf(v); box.setAttribute('aria-valuenow', v); box.setAttribute('aria-valuetext', tr(wordOf(v))); box.classList.toggle('high', v > 8); box.classList.toggle('lowv', v < 2); };
  const at = e => { const r = box.getBoundingClientRect(); G[k] = Math.max(0, Math.min(10, Math.round((r.bottom - e.clientY) / r.height * 10.5))); show(); };
  box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); box.classList.add('held'); at(e); }); box.addEventListener('pointermove', e => { if (box.classList.contains('held')) at(e); });
  ['pointerup', 'pointercancel'].forEach(x => box.addEventListener(x, () => box.classList.remove('held')));
  box.addEventListener('keydown', e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); G[k] = Math.max(0, Math.min(10, G[k] + d)); show(); } });
  show(); return el('div', { class: 'vs-wrap' }, el('span', { text: label }), box, cap);
}
const mark = () => `<svg class="pm-mark" viewBox="10 2 28 43"><use href="#curl" x="14" y="2" width="20" height="25"/><use href="#cup" x="12" y="27.6" width="24" height="16.6"/></svg>`;
function drawPhone(focus) {
  const s = $('#phone'), head = (help = true) => el('div', { class: 'ph-top' }, el('span', { class: 'ph-logo', html: mark() + '<b>WISP</b>' }), help ? btn('pill', [ic(I.bell), 'Help'], helpMe) : '');
  const steps = ['set', 'fl', 'mix'], dots = el('div', { class: 'dots', 'aria-hidden': 'true' }, steps.map(k => el('i', { class: k === G.step ? 'now' : steps.indexOf(k) < steps.indexOf(G.step) ? 'done' : '' })));
  const go = k => { G.step = k; drawPhone(true); }, next = (label, run, back) => el('div', { class: 'ph-foot' }, back ? btn('round', ic(I.back), () => go(back), { 'aria-label': 'Back' }) : '', btn('btn primary', label, run));
  let v;
  if (G.step === 'locked') v = [el('div', { class: 'lock' }, el('b', { text: '21:40' }), el('span', { text: 'Thursday' })), el('div', { class: 'ph-foot' }, btn('btn glass', 'Scan the code on the table', scan))];
  else if (!L.open && G.step !== 'sent') v = [head(false), el('div', { class: 'ph-mid' }, el('h4', { text: 'Ordering is closed' }), el('p', { text: 'The owner has switched guest ordering off. Ask the staff.' }))];
  else if (G.step === 'hello') v = [head(), el('div', { class: 'ph-mid hello' }, el('span', { html: mark() }), el('p', { text: 'Welcome to' }), el('h4', { text: 'Your lounge' }), el('p', { text: 'You are at table 4.' })), next('Start', () => go('set'))];
  else if (G.step === 'set') v = [head(), dots, el('div', { class: 'ph-mid slides' }, vslider('level', 'Strength', I.flame, levelWord), vslider('ice', 'Ice', I.snow, iceWord)), next('Next', () => go('fl'))];
  else if (G.step === 'fl') v = [head(), dots, el('div', { class: 'ph-mid' }, el('p', { text: 'What do you feel like?' }), el('div', { class: 'fl' }, Object.entries(FL).map(([k, [i]]) => btn('', [ic(I[i]), k], e => { G.fl.has(k) ? G.fl.delete(k) : G.fl.add(k); e.currentTarget.setAttribute('aria-pressed', G.fl.has(k)); }, { 'aria-pressed': String(G.fl.has(k)) })))), next('Show my mix', () => { G.mix = guestMix(); go('mix'); }, 'set')];
  else if (G.step === 'mix') v = [head(), dots, el('div', { class: 'ph-mid' }, el('div', { class: 'ph-bowl', html: bowlArt(G.mix, G.mix.map(t => t.id)) }), mixLine(G.mix), el('p', { class: 'total' }, 'Total ', el('b', { text: money(L.price) })), btn('pill', [ic(I.shuffle), 'Another mix'], () => { G.mix = guestMix(); drawPhone(); })), next('Order', order, 'fl')];
  else { // sent: where it is now
    const t = T[4], st = t.s === 'help' || t.s === 'taken' ? t.was : t.s, at = st === 'req' ? 0 : st === 'busy' ? t.step : 3, // a call for help does not move the order on
      names = ['Sent', 'Confirmed', 'Coals on', 'At your table'], gone = st === 'free';
    const title = gone ? (t.declined ? 'The staff could not take it' : 'Thank you') : ['Sent to the staff', 'They have your order', 'The coals are on', 'Enjoy it'][at];
    v = [head(), el('div', { class: 'ph-mid' }, el('h4', { text: title }), gone ? '' : el('ol', { class: 'prog' }, names.map((x, i) => el('li', { class: i < at ? 'done' : i === at ? 'now' : '', text: x }))), el('div', { class: 'ph-bowl', html: bowlArt(G.mix) }), gone ? '' : mixLine(G.mix),
      G.asked ? el('p', { class: 'asked', role: 'status', text: t.s === 'taken' ? 'Someone is on the way.' : t.s === 'help' ? 'The staff have been called.' : '' }) : ''), el('div', { class: 'ph-foot' }, at === 0 && !gone ? el('a', { class: 'btn glass see', href: '#floor' }, 'See it on the floor') : '', gone || at === 3 ? btn('btn glass', 'Order another', () => { if (!gone) setT(4, 'free', { mix: null, step: 0 }); G.step = 'set'; G.asked = false; drawPhone(true); }) : '')];
  }
  s.replaceChildren(el('div', { class: 'view v-' + G.step }, v)); s.scrollTop = 0;
  if (focus) s.querySelector('.ph-foot .btn')?.focus({ preventScroll: true });
}
function guestMix() {
  const want = [...(G.fl.size ? G.fl : Object.keys(FL))].flatMap(k => FL[k][1]), pool = [...new Set(want)].map(tin).filter(t => (G.level < 4 ? !t.strong : true)).sort(() => Math.random() - .5), out = [];
  if (G.level > 6 && !pool.some(t => t.strong)) out.push(tin(Math.random() > .5 ? 'blue' : 'cherry')); if (G.ice > 0) out.push(tin('mint'));
  for (const t of [...pool, tin('peach'), tin('lemon')]) if (out.length < 3 && !out.includes(t)) out.push(t);
  return split(out);
}
function scan() { const q = $('.qr'); q.classList.remove('beam'); void q.offsetWidth; q.classList.add('beam'); G.step = 'hello'; if (T[4].s !== 'free') setT(4, 'free', { mix: null }); setTimeout(() => { if (G.step === 'hello') drawPhone(); }, calmly.matches ? 0 : 650); }
function order() { G.step = 'sent'; G.asked = false; closeSheet(false); T[4].declined = false; setT(4, 'req', { mix: G.mix, step: 0, level: G.level, ice: G.ice }); drawPhone(true); }
function tellGuest() { if (G.step === 'sent') drawPhone(); }
function helpMe() {
  const s = $('#phone'), done = () => { win.remove(); }, ask = why => { done(); const t = T[4]; if (t.s !== 'help' && t.s !== 'taken') t.was = t.s === 'coals' ? 'smoking' : t.s; G.asked = true; setT(4, 'help', { why }); if (G.step !== 'sent') { const n = el('p', { class: 'ph-note', role: 'status', text: 'The staff have been called.' }); s.append(n); setTimeout(() => n.remove(), 2600); } };
  const win = el('div', { class: 'ph-win', role: 'dialog', 'aria-label': 'Call the staff', onkeydown: e => { if (e.key === 'Escape') done(); } }, btn('x', ic(I.cross), done, { 'aria-label': 'Close' }), el('h4', { text: 'Call the staff' }), ...[['Water', 'They want water.'], ['A new mouthpiece', 'They want a new mouthpiece.'], ['The bill', 'They want the bill.']].map(([a, b]) => btn('btn glass', a, () => ask(b))));
  s.append(win); win.querySelector('.btn').focus({ preventScroll: true });
}

/* ---------- The owner ---------- */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const B = { p: 2, data: [
  { n: 'Today', bars: [['17', 2], ['18', 3], ['19', 5], ['20', 7], ['21', 9], ['22', 8], ['23', 4]], by: 'by hour', serve: 11, great: 46, idea: 'Busiest around 21:00. Have coals and the favourite tins ready before then.' },
  { n: '7 days', bars: DAYS.map((d, i) => [d, [14, 9, 12, 15, 27, 33, 24][i]]), by: 'by day', serve: 10, great: 51, idea: 'Friday carries the week. Monday could run with one person fewer.' },
  { n: '30 days', bars: DAYS.map((d, i) => [d, [61, 34, 52, 58, 104, 131, 97][i]]), by: 'by day', serve: 10, great: 49, idea: 'Fewer than half of the rated hookahs were great. Check the mixes rated bad.' },
  { n: '12 months', bars: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'].map((d, i) => [d, [870, 910, 1040, 1190, 1130, 980][i]]), by: 'every two months', serve: 12, great: 44, idea: 'July was the busiest. Order coals earlier next summer.' },
] };
function drawBoard() {
  const box = $('#board'), d = B.data[B.p], bars = d.bars.map(b => b.slice()); if (B.p < 3) bars[B.p ? 4 : 4][1] += L.served;
  const total = bars.reduce((s, b) => s + b[1], 0), top = Math.max(...bars.map(b => b[1]));
  if (!box.children.length) {
    const tile = (k, label) => el('div', { class: 'tile', 'data-k': k }, el('span', { text: label }), el('b'), el('small'));
    const stepP = n => { L.price = Math.max(10, Math.min(60, L.price + n)); drawBoard(); if (G.step === 'mix') drawPhone(); };
    box.append(
      el('div', { class: 'tabs', role: 'group', 'aria-label': 'Period' }, el('i', { class: 'lens' }), ...B.data.map((x, i) => btn('', x.n, () => { B.p = i; drawBoard(); }))),
      el('div', { class: 'tiles' }, tile('n', 'Hookahs'), tile('inc', 'Est. income'), tile('serve', 'Avg. serve time'), tile('great', 'Rated great')),
      el('div', { class: 'chart' }, el('p', { class: 'chart-t' }), el('div', { class: 'bars' })),
      el('div', { class: 'set-row' }, el('div', { class: 'price' }, el('span', { text: 'Price of a hookah' }), btn('round', ic(I.minus), () => stepP(-1), { 'aria-label': 'Lower the price' }), el('b', { 'aria-live': 'polite' }), btn('round', ic(I.plus), () => stepP(1), { 'aria-label': 'Raise the price' })),
        btn('openb', '', () => { L.open = !L.open; drawBoard(); drawPhone(); }, { id: 'openb' }), el('p', { class: 'idea', role: 'status' })),
      el('p', { class: 'fine', text: 'Sample numbers. Hookahs you served in the room above are counted in.' }));
  }
  const tabs = [...box.querySelectorAll('.tabs button')]; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === B.p));
  box.querySelector('.lens').style.transform = `translateX(${B.p * 100}%)`;
  const put = (k, a, b) => { const t = box.querySelector(`[data-k=${k}]`); t.children[1].textContent = a; t.children[2].textContent = b; };
  put('n', total.toLocaleString('en-US'), L.served && B.p < 3 ? tr('{n} from the room above', { n: L.served }) : 'served'); put('inc', money(total * L.price), tr('at {price} a hookah', { price: money(L.price) })); put('serve', tr('{n} min', { n: d.serve }), 'from order to served'); put('great', d.great + '%', 'of the ones guests rated');
  box.querySelector('.chart-t').textContent = tr('Busiest, ' + d.by);
  const wrap = box.querySelector('.bars'), same = wrap.children.length === bars.length && wrap.dataset.p === String(B.p);
  if (!same) { wrap.dataset.p = B.p; wrap.style.setProperty('--n', bars.length); wrap.replaceChildren(...bars.map(([l], i) => el('div', { class: 'col', style: `--i:${i}` }, el('b'), el('i'), el('span', { text: l })))); }
  [...wrap.children].forEach((c, i) => { c.style.setProperty('--v', bars[i][1] / top); c.classList.toggle('peak', bars[i][1] === top); c.children[0].textContent = bars[i][1]; });
  box.querySelector('.price b').textContent = money(L.price); box.querySelector('.idea').textContent = d.idea;
  const o = $('#openb'); o.className = 'openb ' + (L.open ? 'on' : 'off'); o.setAttribute('aria-pressed', L.open); o.textContent = L.open ? 'Guest ordering is open' : 'Guest ordering is closed';
}

/* ---------- The shop: a package, and the set it makes ---------- */
const LOOKS = { minimal: ['Minimal', 'Clean lines, black or steel'], fancy: ['Fancy', 'Gold, a statement piece'], classic: ['Classic', 'Traditional shapes'], compact: ['Compact', 'Small, easy to take along'] };
const SHELF = {
  hookah: { minimal: [['Matt black, 48 cm', 89], ['Brushed steel, 60 cm', 149], ['Steel with a glass core, 70 cm', 239]], fancy: [['Lacquered, gold rings', 119], ['Hammered brass, 65 cm', 189], ['Engraved, two gold spheres', 319]], classic: [['Turned brass, 55 cm', 75], ['Turned brass, 75 cm', 129], ['Hand-worked, 90 cm', 219]], compact: [['Travel stem, 30 cm', 59], ['Folding stem in a case', 99], ['Short steel, 35 cm', 159]] },
  bowl: [['Clay bowl', 12], ['Glazed phunnel', 24], ['Stone bowl', 45]], hmd: [['Screen', 7], ['Vented cap', 28], ['Lidded steel cap', 49]], vase: [['Clear glass', 22], ['Smoked glass', 36], ['Cut glass', 69]], tongs: [['Plain tongs', 6], ['Long tongs', 13], ['Weighted tongs', 21]], coals: [['Coconut coals, 1 kg', 9], ['Coconut coals, 2 kg', 17], ['Coconut coals, 3 kg', 24]],
};
const KIND = { hookah: 'Hookah', bowl: 'Bowl', hmd: 'Heat management', vase: 'Vase', tongs: 'Tongs', coals: 'Coals' };
const LEANS = [['smart', 'Smart start', 'Good pieces that save money', .72, ['bowl', 'hmd', 'coals', 'hookah', 'vase', 'tongs']], ['balanced', 'Balanced pick', 'The budget spent where it counts', 1, ['hookah', 'bowl', 'hmd', 'vase', 'coals', 'tongs']], ['statement', 'Statement set', 'The look first, a step up', 1.15, ['hookah', 'vase', 'hookah', 'vase', 'bowl', 'hmd']]];
const K = { look: 'minimal', budget: 250, lean: 'balanced', packs: {} };
const stock = (k, look = K.look) => (k === 'hookah' ? SHELF.hookah[look] : SHELF[k]);
const cost = (p, look) => Object.entries(p).reduce((s, [k, i]) => s + (i == null ? 0 : stock(k, look)[i][1]), 0);
function buildPacks() {
  for (const [key, , , mult, order] of LEANS) { const p = { hookah: 0, bowl: 0, hmd: 0, vase: 0, tongs: 0, coals: 0 }; for (let round = 0; round < 2; round++) for (const k of order) if (p[k] < 2) { const q = { ...p, [k]: p[k] + 1 }; if (cost(q) <= K.budget * mult) p[k]++; } K.packs[key] = p; }
}
/** The set, drawn in ink on the light: every piece changes the drawing. */
function setArt(p, look) {
  const ink = '#1B1430', gl = 'rgb(27 20 48 / .2)', h = p.hookah == null ? null : p.hookah, tall = { minimal: [150, 176, 200], fancy: [160, 180, 206], classic: [150, 184, 214], compact: [92, 100, 108] }[look][h ?? 0], base = 420, vh = look === 'compact' ? 96 : 130, vt = base - vh, st = h == null ? base - 22 : vt - tall, X = 210, bx = h == null ? 318 : 210; // without a hookah the bowl stands on the floor
  const vase = p.vase == null ? '' : `<g class="pc" data-p="vase${p.vase}${look}">` + (look === 'minimal' || look === 'compact' ? `<path d="M${X - 26} ${vt}H${X + 26}L${X + 66} ${base - 12}Q${X + 68} ${base} ${X + 56} ${base}H${X - 56}Q${X - 68} ${base} ${X - 66} ${base - 12}Z" fill="${p.vase === 1 ? 'rgb(27 20 48 / .62)' : gl}" stroke="${ink}" stroke-width="3"/>` : `<path d="M${X - 22} ${vt}H${X + 22}C${X + 20} ${vt + 40} ${X + 74} ${vt + 56} ${X + 74} ${base - 34}C${X + 74} ${base - 8} ${X + 50} ${base} ${X + 40} ${base}H${X - 40}C${X - 50} ${base} ${X - 74} ${base - 8} ${X - 74} ${base - 34}C${X - 74} ${vt + 56} ${X - 20} ${vt + 40} ${X - 22} ${vt}Z" fill="${p.vase === 1 ? 'rgb(27 20 48 / .62)' : gl}" stroke="${ink}" stroke-width="3"/>`)
    + `<path d="M${X - 52} ${base - 40}Q${X - 26} ${base - 46} ${X} ${base - 40}T${X + 52} ${base - 40}" fill="none" stroke="${p.vase === 1 ? '#E9C6F5' : ink}" stroke-width="2"/>` + (p.vase === 2 ? `<g stroke="${ink}" stroke-width="1.6" fill="none"><path d="M${X - 50} ${base - 6}L${X - 20} ${base - 32}L${X - 50} ${base - 32}M${X + 50} ${base - 6}L${X + 20} ${base - 32}L${X + 50} ${base - 32}M${X - 20} ${base - 32}L${X} ${base - 6}L${X + 20} ${base - 32}"/></g>` : '') + '</g>';
  let stem = '';
  if (h != null) {
    const r = (y, w, hh, rx = 3) => `<rect x="${X - w / 2}" y="${y}" width="${w}" height="${hh}" rx="${rx}" fill="${ink}"/>`, ball = (y, q) => `<circle cx="${X}" cy="${y}" r="${q}" fill="${ink}"/>`;
    stem = r(st + 20, look === 'classic' ? 10 : 16, tall - 20) + r(vt - 14, 58, 18, 6) + r(st + 32, look === 'compact' ? 70 : 104, 6, 3);
    if (look === 'minimal') stem += (h === 2 ? `<rect x="${X - 13}" y="${st + 62}" width="26" height="70" rx="8" fill="#E9C6F5" stroke="${ink}" stroke-width="3"/>` : r(st + 70, 24, h ? 80 : 34, 6));
    if (look === 'fancy') stem += ball(st + 74, 17) + (h ? ball(st + 116, h === 2 ? 23 : 14) : '') + `<g stroke="#F6D7A8" stroke-width="3">${[62, 86, 104, 130].slice(0, 2 + h).map(y => `<path d="M${X - 14} ${st + y}h28"/>`).join('')}</g>`;
    if (look === 'classic') stem += [58, 82, 104, 126, 148, 170].slice(0, 3 + h).map((y, i) => `<ellipse cx="${X}" cy="${st + y}" rx="${i % 2 ? 11 : 18}" ry="${i % 2 ? 7 : 10}" fill="${ink}"/>`).join('');
    if (look === 'compact') stem += r(st + 50, 26, 20, 5) + (h === 1 ? `<rect x="22" y="${base - 74}" width="96" height="74" rx="12" fill="none" stroke="${ink}" stroke-width="3"/><path d="M52 ${base - 74}v-10q0-8 8-8h20q8 0 8 8v10" fill="none" stroke="${ink}" stroke-width="3"/>` : '');
    stem = `<g class="pc" data-p="hookah${h}${look}"><path d="M${X + 26} ${vt - 6}C${X + 120} ${vt - 30} ${X + 142} ${base - 90} ${X + 118} ${base - 40}C${X + 96} ${base + 6} ${X + 170} ${base + 6} ${X + 176} ${base - 60}" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><path d="M${X + 176} ${base - 60}l5-74" stroke="#7F6BFA" stroke-width="9" stroke-linecap="round"/>${stem}</g>`;
  }
  const bowl = p.bowl == null ? '' : `<g class="pc" data-p="bowl${p.bowl}">` + [`<path d="M${bx - 26} ${st - 26}H${bx + 26}L${bx + 13} ${st + 6}V${st + 22}H${bx - 13}V${st + 6}Z" fill="${ink}"/>`, `<path d="M${bx - 34} ${st - 28}H${bx + 34}C${bx + 32} ${st - 6} ${bx + 18} ${st + 4} ${bx + 13} ${st + 6}V${st + 22}H${bx - 13}V${st + 6}C${bx - 18} ${st + 4} ${bx - 32} ${st - 6} ${bx - 34} ${st - 28}Z" fill="#6B55E8"/>`, `<path d="M${bx - 34} ${st - 28}H${bx + 34}L${bx + 26} ${st + 2}H${bx + 15}V${st + 22}H${bx - 15}V${st + 2}H${bx - 26}Z" fill="${ink}"/><path d="M${bx - 31} ${st - 17}H${bx + 31}M${bx - 28} ${st - 7}H${bx + 28}" stroke="#C9BAFF" stroke-width="2"/>`][p.bowl] + '</g>';
  const top = p.bowl == null ? st + 20 : st - 27, hmd = p.hmd == null ? '' : `<g class="pc" data-p="hmd${p.hmd}">` + [`<path d="M${bx - 30} ${top}H${bx + 30}" stroke="${ink}" stroke-width="4" stroke-dasharray="4 3"/>`, `<path d="M${bx - 34} ${top}H${bx + 34}V${top - 12}H${bx - 34}Z" fill="#fff" stroke="${ink}" stroke-width="3"/>`, `<path d="M${bx - 34} ${top}H${bx + 34}V${top - 12}C${bx + 30} ${top - 34} ${bx - 30} ${top - 34} ${bx - 34} ${top - 12}Z" fill="#fff" stroke="${ink}" stroke-width="3"/><path d="M${bx} ${top - 28}v-9M${bx - 12} ${top - 16}v.1M${bx} ${top - 18}v.1M${bx + 12} ${top - 16}v.1" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`][p.hmd] + '</g>';
  const coals = p.coals == null || (look === 'compact' && h === 1) ? '' : `<g class="pc" data-p="coals${p.coals}">` + Array.from({ length: [3, 5, 6][p.coals] }, (_, i) => { const row = i < 3 ? 0 : i < 5 ? 1 : 2, x = 30 + (i < 3 ? i : i < 5 ? i - 2.5 : 1) * 34, y = base - 30 - row * 31; return `<rect x="${x}" y="${y}" width="30" height="30" rx="5" fill="${ink}"/><path d="M${x + 7} ${y + 8}l7 6-3 8" stroke="#FF8A5B" stroke-width="2" fill="none" stroke-linecap="round"/>`; }).join('') + '</g>';
  const tongs = p.tongs == null ? '' : `<g class="pc" data-p="tongs${p.tongs}"><path d="M352 ${base}L368 ${base - 92 - p.tongs * 16}M384 ${base}L370 ${base - 92 - p.tongs * 16}" stroke="${ink}" stroke-width="${5 + p.tongs}" stroke-linecap="round"/>${p.tongs === 2 ? `<circle cx="369" cy="${base - 126}" r="9" fill="${ink}"/>` : ''}</g>`;
  return `<svg viewBox="0 0 420 440" aria-hidden="true"><path d="M8 421.5H412" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>${coals}${tongs}${stem}${vase}${bowl}${hmd}</svg>`;
}
let drawnSet = [];
function drawPack() {
  const box = $('#pack'), p = K.packs[K.lean], tot = cost(p), gap = Math.round(tot - K.budget), have = Object.entries(p).filter(([, i]) => i != null);
  const rebuild = () => { buildPacks(); drawPack(); }, foc = document.activeElement?.dataset?.f;
  box.replaceChildren(
    el('div', { class: 'looks', role: 'group', 'aria-label': 'Choose a style' }, Object.entries(LOOKS).map(([k, [a, b]]) => btn('', [el('b', { text: a }), el('small', { text: b })], () => { K.look = k; rebuild(); }, { 'aria-pressed': String(K.look === k), 'data-f': 'l' + k }))),
    el('div', { class: 'budget' }, el('span', { text: 'Budget' }), btn('round', ic(I.minus), () => { K.budget = Math.max(120, K.budget - 30); rebuild(); }, { 'aria-label': 'Less', 'data-f': 'b-' }), el('b', { text: money(K.budget) }), btn('round', ic(I.plus), () => { K.budget = Math.min(600, K.budget + 30); rebuild(); }, { 'aria-label': 'More', 'data-f': 'b+' })),
    el('div', { class: 'leans', role: 'group', 'aria-label': 'Packages' }, LEANS.map(([k, a]) => btn('', [el('b', { text: money(cost(K.packs[k])) }), el('small', { text: a })], () => { K.lean = k; drawPack(); }, { 'aria-pressed': String(K.lean === k), 'data-f': 'k' + k }))),
    el('p', { class: 'lean-t', role: 'status', text: tr(`{about}. {n} pieces, {sum} ${gap > 0 ? 'over' : 'under'} the budget.`, { about: tr(LEANS.find(l => l[0] === K.lean)[2]), n: have.length, sum: money(Math.abs(gap)) }) }),
    el('ul', { class: 'items' }, Object.keys(KIND).map(k => { const i = p[k], x = i == null ? null : stock(k)[i]; return el('li', { class: x ? '' : 'out' }, ic(I[k]), el('span', {}, el('b', { text: x ? x[0] : KIND[k] }), el('small', { text: x ? KIND[k] : 'Not in the package' })), x ? el('em', { text: money(x[1]) }) : '',
      x ? btn('round', ic(I.swap), () => { p[k] = (i + 1) % 3; drawPack(); }, { 'aria-label': tr('Swap the {what} for another', { what: DICT[KIND[k]] ? tr(KIND[k]) : KIND[k].toLowerCase() }), title: 'Swap for another', 'data-f': 's' + k }) : '', btn('round', ic(x ? I.cross : I.plus), () => { p[k] = x ? null : 0; drawPack(); }, { 'aria-label': tr(x ? 'Take out: {what}' : 'Add: {what}', { what: tr(KIND[k]) }), title: x ? 'Take it out' : 'Add', 'data-f': 'x' + k })); })));
  if (foc) box.querySelector(`[data-f="${foc}"]`)?.focus({ preventScroll: true });
  const s = $('#set'); s.innerHTML = setArt(p, K.look); const now = []; s.querySelectorAll('.pc').forEach(g => { now.push(g.dataset.p); if (drawnSet.length && !drawnSet.includes(g.dataset.p)) g.classList.add('drop'); }); drawnSet = now;
}

/* ---------- start ---------- */
drawShelf(); chosen.push('cherry'); drawTaste(); drawMix(); drawDeck();
$('#coalart').innerHTML = coalSvg(); drawDials();
$('#scan').onclick = scan; drawRoom(); drawPhone(); drawBoard(); buildPacks(); drawPack();
// loops rest while they are off screen
const rest = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('asleep', !e.isIntersecting))); document.querySelectorAll('main > section').forEach(s => rest.observe(s));
