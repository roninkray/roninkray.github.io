// Pairo's page. Every phone and PC here is a small working copy of the real thing, with made-up content.
// One list, two ends: a Pair holds the items, two Views draw them (as Pairo's own page does), and what's sent flies along the arc.
(() => {
'use strict';
// Hebrew and Russian: words.js has the dictionary, ../assets/lang.js translates whole strings by itself.
// tr() is for what's put together here.
const LANG = document.documentElement.lang, DICT = (window.I18N || {})[LANG] || {};
const tr = (s, v = {}) => (DICT[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// After a change of language the page is new: what the visitor did comes back, and nothing plays its entrance again
const swapped = document.documentElement.classList.contains('swapped');
let still = swapped;
if (still) document.documentElement.classList.add('still');
const was = (window.LangSwap && window.LangSwap.pairo) || {}, keeps = {};
addEventListener('langswap', e => e.detail.pairo = Object.fromEntries(Object.entries(keeps).map(([k, f]) => [k, f()])));
const rtl = el => getComputedStyle(el).direction === 'rtl';
const less = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return still || less.matches; } };
const touchy = matchMedia('(hover: none) and (pointer: coarse)');
const narrow = matchMedia('(max-width: 999px)');
const mk = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const icon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const say = text => { $('#say').textContent = ''; setTimeout(() => $('#say').textContent = text, 30); };
const size = n => n < 1e6 ? `${Math.round(n / 1e3)} KB` : `${(n / 1e6).toFixed(1)} MB`;
const when = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const SPRING = 'cubic-bezier(.3, 1.28, .5, 1)', OUT = 'cubic-bezier(.2, .8, .2, 1)';

const PICS = {
  sea: ['IMG_2208.jpg', 2.1e6, 'A sailing boat on a bright sea'], dunes: ['IMG_2214.jpg', 1.8e6, 'Two people walking on sand dunes'],
  town: ['IMG_2231.jpg', 3.2e6, 'Coloured houses stacked up a hill'], lake: ['IMG_2240.jpg', 2.4e6, 'A mountain lake at sunset'],
  lemons: ['IMG_2246.jpg', 1.6e6, 'Lemons on a plate'], night: ['IMG_2259.jpg', 2.9e6, 'City lights over the water']
};
const photo = key => ({ kind: 'file', media: true, k: key, name: PICS[key][0], size: PICS[key][1], pic: () => mk(`<img src="${key}.webp" alt="${tr(PICS[key][2])}" width="800" height="600" draggable="false">`) });
const file = (name, bytes) => ({ kind: 'file', name, size: bytes });
const words = text => ({ kind: 'text', text });
const PASS = () => mk('<img src="pass.svg" alt="Boarding pass, Lisbon to Copenhagen, gate B14, seat 22A" width="600" height="860" draggable="false">');
let serial = 0;

// ---------- one end of Pairo ----------
class View {
  constructor(pair, side, host, opts = {}) {
    Object.assign(this, { pair, side, opts, tab: 'all', rows: new Map(), groups: new Map(), picking: false, picked: new Set() });
    const pc = side === 'pc';
    this.el = mk(`<div class="app ${side}">
      <div class="hd">
        <button class="ic burger" type="button" aria-label="Menu" aria-expanded="false"><i></i><i></i><i></i></button>
        <b class="nm">Pairo</b><span class="st ok" role="img" aria-label="${pc ? 'Phone connected' : 'Connected to PC'}"></span><span class="note"></span>
        ${pc ? `<button class="ic fold" type="button" aria-label="Open the files folder" title="Open the files folder">${icon('folder')}</button>` : ''}
        <button class="clr" type="button">${icon('trash')}<span>Clear all</span></button>
        <button class="done" type="button" hidden>Done</button>
        <div class="menu"><button type="button">${icon('check')}Select items</button></div>
      </div>
      <div class="tabs" role="group" aria-label="Show"><span class="slide"></span>
        <button type="button" data-tab="all" aria-pressed="true">All</button><button type="button" data-tab="text" aria-pressed="false">Text</button>
        <button type="button" data-tab="files" aria-pressed="false">Files</button><button type="button" data-tab="pinned" aria-pressed="false" class="tp" aria-label="Pinned">${icon('pin')}</button></div>
      <div class="ls"><div class="list"></div><div class="empty" hidden><b></b><p></p></div></div>
      <form class="send"><button class="round plus" type="button" aria-label="Send photos, videos or files">${icon('plus')}</button>
        <textarea rows="1" dir="auto" placeholder="Paste or type" aria-label="Text to send from the ${pc ? 'PC' : 'phone'}" autocomplete="off" spellcheck="false" maxlength="140"></textarea>
        <button class="round go" aria-label="Send" hidden>${icon('up')}</button></form>
      <div class="bulk" hidden><button type="button" class="bp">Pin</button><button type="button" class="bd">Remove</button></div>
      ${pc ? '<div class="drop" hidden>Drop to send to your phone</div>' : ''}
    </div>`);
    host.append(this.el);
    const q = s => $(s, this.el), text = q('textarea'), go = q('.go'), burger = q('.burger');
    this.list = q('.list'); this.scroller = q('.ls'); this.text = text;
    const menu = on => { q('.menu').classList.toggle('open', on); burger.setAttribute('aria-expanded', on); q('.menu button').tabIndex = on ? 0 : -1; };
    menu(false);
    burger.onclick = () => menu(burger.getAttribute('aria-expanded') !== 'true');
    this.el.addEventListener('pointerdown', e => { if (!e.target.closest('.menu, .burger')) menu(false); });
    q('.menu button').onclick = () => { menu(false); if (this.items().length) { this.picking = true; this.render(); } };
    q('.done').onclick = () => this.stopPicking();
    q('.bp').onclick = () => { const l = this.chosen(), on = !l.every(i => i.pinned); l.forEach(i => pair.pin(i, on)); this.stopPicking(); };
    q('.bd').onclick = () => { const l = this.chosen(); this.stopPicking(); pair.remove(l); };
    q('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) this.show(b.dataset.tab); };
    const clr = q('.clr'), label = $('span', clr); let sure;
    const reset = () => { clr.classList.remove('sure'); label.textContent = 'Clear all'; };
    clr.onclick = () => {
      clearTimeout(sure);
      if (!clr.classList.contains('sure')) { clr.classList.add('sure'); label.textContent = pc ? 'Click again' : 'Tap again'; sure = setTimeout(reset, 2500); return; }
      reset(); pair.remove(pair.items.filter(i => !i.pinned)); pair.tell('clear');
    };
    const typed = () => { go.hidden = !text.value.trim(); text.style.height = ''; text.style.height = Math.min(96, text.scrollHeight) + 'px'; };
    text.oninput = typed;
    text.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.submit(); } };
    q('.send').onsubmit = e => { e.preventDefault(); this.submit(); };
    this.submit = () => { const t = text.value.trim(); if (!t) return; const from = text.getBoundingClientRect(); text.value = ''; typed(); if (touchy.matches) text.blur(); pair.send(side, [words(t)], { from }); };
    q('.plus').onclick = () => opts.plus ? opts.plus() : this.note(pc ? 'Drop a file here' : 'Type below');
    if (pc) q('.fold').onclick = () => opts.folder ? opts.folder() : this.note('Downloads, From phone');
    new ResizeObserver(() => this.slide()).observe(q('.tabs'));
  }
  items() { return this.pair.items.filter(i => i.on[this.side]); }
  chosen() { return this.items().filter(i => this.picked.has(i.id)); }
  stopPicking() { this.picking = false; this.picked.clear(); this.render(); }
  show(tab) { this.tab = tab; $$('.tabs button', this.el).forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab)); this.slide(); this.render(); }
  slide() { const b = $('.tabs [aria-pressed=true]', this.el), s = $('.slide', this.el); s.style.width = b.offsetWidth + 'px'; s.style.transform = `translateX(${b.offsetLeft}px)`; }
  note(t) { const n = $('.note', this.el); n.textContent = t; clearTimeout(this.nt); this.nt = setTimeout(() => n.textContent = '', 1900); }
  status(kind, label) { const s = $('.st', this.el); s.className = 'st ' + kind; s.setAttribute('aria-label', label); }
  flash(row, t) { const m = $('.meta', row); m.dataset.t ??= m.textContent; clearTimeout(m.timer); m.textContent = t; m.classList.add('hot'); m.timer = setTimeout(() => { m.textContent = m.dataset.t; m.classList.remove('hot'); }, 1700); }

  build(item) {
    const pc = this.side === 'pc', mine = item.from === this.side, pair = this.pair;
    const who = mine ? 'Sent' : item.from === 'pc' ? 'From PC' : 'From phone';
    const row = mk(`<div class="row ${item.kind} ${item.media ? 'media' : ''}"></div>`);
    const b = (id, label, fn, cls = '') => { const x = mk(`<button class="btn ${cls}" type="button" aria-label="${label}" title="${label}">${icon(id)}</button>`); x.onclick = e => { e.stopPropagation(); fn(x); }; return x; };
    const acts = mk('<div class="acts"></div>'), body = mk('<div class="body"></div>');
    const pin = b('pin', item.pinned ? 'Unpin' : 'Pin', () => pair.pin(item, !item.pinned), item.pinned ? 'on' : ''), gone = b('x', 'Remove from list', () => pair.remove([item]));
    const meta = `${who} ${when(item.at)}`;
    if (item.kind === 'text') {
      const link = /^(https?:\/\/)?example\.com\S*$/i.test(item.text);
      body.append(mk(`<div class="main" dir="auto">${esc(item.text)}</div>`), mk(`<div class="meta">${meta}</div>`));
      const copy = () => { this.flash(row, 'Copied'); if (pc) pair.hold([item]); };
      if (link) acts.append(b('open', 'Open link', () => this.flash(row, 'Opens in your browser')));
      acts.append(b('copy', 'Copy', copy), pin, gone); row.append(body, acts); row.onclick = copy;
    } else {
      const open = () => item.media ? this.look(item, row) : this.flash(row, pc ? 'Opens in its folder' : 'Saved');
      body.append(mk(`<div class="meta">${meta}, ${size(item.size)}</div>`));
      if (!pc && !mine) acts.append(b('save', `Save ${item.name}`, () => this.flash(row, 'Saved'), 'save'));
      if (pc && !mine) acts.append(b('folder', 'Show in folder', () => this.flash(row, 'Downloads, From phone')));
      acts.append(pin, gone);
      const shot = mk(`<button class="${item.media ? 'shot' : 'thumb'}" type="button" aria-label="Open ${esc(item.name)}">${item.media ? '' : esc((item.name.split('.').pop() || 'file').toUpperCase())}</button>`);
      shot.onclick = e => { e.stopPropagation(); open(); }; row.onclick = open;
      if (item.media) { shot.append(item.pic()); const f = mk('<div class="foot"></div>'); f.append(body, acts); row.append(shot, f); if (item.pinned) row.append(mk(`<span class="pinmark">${icon('pin')}</span>`)); }
      else { body.prepend(mk(`<div class="main">${esc(item.name)}</div>`)); row.append(shot, body, acts); }
    }
    row.addEventListener('click', e => { if (!this.picking) return; e.preventDefault(); e.stopPropagation(); this.picked.has(item.id) ? this.picked.delete(item.id) : this.picked.add(item.id); this.render(); }, true);
    row.pin = !!item.pinned;
    return row;
  }

  render(fresh = []) {
    const before = new Map([...this.list.children].map(n => [n, n.offsetTop - this.list.offsetHeight]));
    const all = this.items(), ids = new Set(all.map(i => i.id));
    for (const [id, r] of this.rows) if (!ids.has(id)) { r.remove(); this.rows.delete(id); this.picked.delete(id); }
    const list = all.filter(i => this.tab === 'all' || (this.tab === 'text' ? i.kind === 'text' : this.tab === 'files' ? i.kind !== 'text' : i.pinned));
    for (const i of list) { const old = this.rows.get(i.id); if (!old || old.pin !== !!i.pinned) { const r = this.build(i); old?.replaceWith(r); this.rows.set(i.id, r); } }
    const want = [], runs = [];
    for (const i of list) { const last = runs.at(-1); if (i.media && last?.media && last.from === i.from) last.items.push(i); else runs.push({ media: i.media, from: i.from, items: [i] }); }
    if (list.length) want.push(this.day ||= mk('<div class="day">Today</div>'));
    const used = new Set();
    for (const run of runs) {
      if (run.items.length < 2) { want.push(this.rows.get(run.items[0].id)); continue; }
      const key = run.items[0].id; used.add(key);
      let g = this.groups.get(key); if (!g) this.groups.set(key, g = mk('<div class="group"><div class="strip"></div><small></small></div>'));
      const strip = g.firstChild, rows = run.items.map(i => this.rows.get(i.id));
      rows.forEach((r, n) => { if (strip.children[n] !== r) strip.insertBefore(r, strip.children[n] || null); });
      strip.classList.toggle('many', rows.length > 3);
      g.lastChild.textContent = `${run.from === this.side ? 'Sent' : run.from === 'pc' ? 'From PC' : 'From phone'} ${when(run.items.at(-1).at)}, ${rows.length} pictures`;
      want.push(g); if (fresh.length) requestAnimationFrame(() => strip.scrollLeft = 1e4);
    }
    want.forEach((n, i) => { if (this.list.children[i] !== n) this.list.insertBefore(n, this.list.children[i] || null); });
    while (this.list.children.length > want.length) this.list.lastChild.remove();
    for (const k of this.groups.keys()) if (!used.has(k)) this.groups.delete(k);
    for (const [id, r] of this.rows) r.classList.toggle('picked', this.picked.has(id));
    // what stays glides to its new place, what's new settles in
    if (!calm.matches) {
      for (const n of want) { const was = before.get(n); if (was == null) continue; const d = was - (n.offsetTop - this.list.offsetHeight); if (Math.abs(d) > 1) n.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 340, easing: OUT }); }
      for (const i of fresh) this.rows.get(i.id)?.animate([{ transform: 'scale(.9)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: SPRING });
    }
    if (fresh.length) this.scroller.scrollTop = 1e5;
    const q = s => $(s, this.el);
    q('.clr').classList.toggle('off', this.picking || !all.some(i => !i.pinned));
    q('.done').hidden = !this.picking; q('.send').hidden = this.picking; q('.bulk').hidden = !this.picking;
    this.el.classList.toggle('picking', this.picking);
    if (this.picking) { q('.bp').textContent = this.chosen().length && this.chosen().every(i => i.pinned) ? 'Unpin' : 'Pin'; $$('.bulk button', this.el).forEach(b => b.disabled = !this.picked.size); }
    const e = q('.empty'); e.hidden = !!list.length;
    e.children[0].textContent = all.length ? { pinned: 'Nothing pinned yet', text: 'No text yet', files: 'No files yet' }[this.tab] : this.side === 'pc' ? 'Paste or drop anything here' : 'Paste text or tap plus';
    e.children[1].textContent = all.length ? '' : this.side === 'pc' ? 'It appears on your phone.' : 'Text goes straight to your PC’s clipboard.';
  }

  look(item, row) {   // the big preview
    $('.viewer', this.el)?.remove();
    const v = mk(`<div class="viewer" role="dialog" aria-label="${esc(item.name)}"><div class="top"><button type="button" class="close">Done</button></div><div class="stage"></div><div class="under"></div></div>`);
    const m = item.pic(); $('.stage', v).append(m);
    const pill = (t, fn, cls = '') => { const b = mk(`<button type="button" class="${cls}">${t}</button>`); b.onclick = () => fn(b); $('.under', v).append(b); return b; };
    const shut = () => { v.remove(); $('.shot', this.rows.get(item.id) || this.el)?.focus({ preventScroll: true }); };
    if (this.side === 'phone' && item.from === 'pc') pill('Save', b => b.textContent = 'Saved', 'main');
    pill(item.pinned ? 'Unpin' : 'Pin', b => { this.pair.pin(item, !item.pinned); b.textContent = item.pinned ? 'Unpin' : 'Pin'; });
    pill('Remove', () => { shut(); this.pair.remove([item]); });
    $('.close', v).onclick = shut; v.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    this.el.append(v); $('.close', v).focus({ preventScroll: true });
    if (!calm.matches) { v.animate([{ opacity: 0 }, { opacity: 1 }], 160); m.animate([{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 320, easing: SPRING }); }
    this.pair.tell('look', item);
  }
}

// ---------- two ends and what's between them ----------
class Pair {
  constructor(root, { ends, on = () => {} }) {
    Object.assign(this, { root, ends, on, items: [], views: {}, clip: null, dotAt: null });
    this.svg = mk('<svg class="arc" aria-hidden="true"><path class="track"/><path class="run"/><circle class="dot" r="13"/></svg>');
    this.air = mk('<div class="air" aria-hidden="true" dir="ltr"></div>');
    root.prepend(this.svg); root.append(this.air);
    [this.track, this.run, this.dot] = this.svg.children;
    new ResizeObserver(() => this.draw()).observe(root);
    Pair.all.push(this);
  }
  view(side, host, opts) { return this.views[side] = new View(this, side, host, opts); }
  tell(what, x) { this.on(what, x); }
  dump() { const d = this.doc; return { items: this.items, dot: this.dotAt, clip: this.clip, pasted: d?.pasted, ready: d && !d.btn.hidden, views: Object.fromEntries(Object.entries(this.views).map(([s, v]) => [s, { tab: v.tab, draft: v.text.value }])) }; }
  revive() {
    const key = this.root.classList[0], s = was.pairs?.[key]; if (!s) return false;
    delete was.pairs[key];   // once: "Start again" starts clean
    const back = i => ({ ...i, id: ++serial, on: { pc: true, phone: true }, pic: !i.media ? undefined : i.c ? () => this.crop(...i.c) : i.k === 'pass' ? PASS : photo(i.k).pic });
    this.items = s.items.map(back); this.dotAt = s.dot; this.render();
    for (const [side, v] of Object.entries(this.views)) { const o = s.views[side]; if (!o) continue; if (o.tab !== 'all') v.show(o.tab); if (o.draft) { v.text.value = o.draft; v.text.oninput(); } }
    if (this.doc) { if (s.pasted?.length) this.doc.add(s.pasted.map(back)); if (s.clip) { this.clip = s.clip.map(back); Pair.last = this; this.doc.btn.hidden = !s.ready; } }
    return true;
  }
  start(items) { if (!this.revive()) { const t = Date.now(); items.forEach((i, n) => this.items.push({ ...i, id: ++serial, at: t - (items.length - n) * 11 * 6e4, on: { pc: true, phone: true } })); this.render(); } requestAnimationFrame(() => { for (const v of Object.values(this.views)) v.scroller.scrollTop = 1e5; }); }
  render(side, fresh) { for (const s of side ? [side] : ['pc', 'phone']) this.views[s]?.render(fresh); }
  pin(item, on) { item.pinned = on; this.render(); this.tell(on ? 'pin' : 'unpin', item); }
  remove(list) { this.items = this.items.filter(i => !list.includes(i)); this.render(); }

  draw() {
    const r = this.root.getBoundingClientRect(); if (!r.width) return;
    // the arcs are written left to right: in a right-to-left scene they're worked out in a mirror and turned back
    const flip = rtl(this.root), x = v => flip ? r.width - v : v;
    const at = (el, fx, fy) => { const b = el.getBoundingClientRect(); return [x(b.left - r.left + b.width * (flip ? 1 - fx : fx)), b.top - r.top + b.height * fy]; };
    this.p = this.ends(at, r)?.map(([a, b]) => [x(a), b]); if (!this.p) return;
    const d = `M${this.p[0]} C${this.p[1]} ${this.p[2]} ${this.p[3]}`;
    this.track.setAttribute('d', d); this.run.setAttribute('d', d);
    this.len = this.track.getTotalLength(); this.run.style.strokeDasharray = `${this.len} ${this.len}`; this.run.style.strokeDashoffset = this.len;
    this.setDot(this.dotAt ?? 1);
  }
  setDot(t) { this.dotAt = t; const p = this.track.getPointAtLength(this.len * t); this.dot.setAttribute('cx', p.x); this.dot.setAttribute('cy', p.y); }
  moveDot(to) {   // the dot sits where things land
    const from = this.dotAt; if (from === to || !this.p) return; const t0 = performance.now(), my = this.dotJob = {};
    if (calm.matches) return this.setDot(to);
    const f = now => { if (this.dotJob !== my) return; const t = clamp((now - t0) / 380, 0, 1), e = 1 - (1 - t) ** 3; this.setDot(from + (to - from) * e); if (t < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  ghost(item) {
    const g = mk('<div class="ghost" dir="auto"></div>');
    if (item.media) g.append(item.pic()); else if (item.kind === 'text') { g.classList.add('t'); g.textContent = item.text; } else { g.classList.add('t'); g.innerHTML = `<i>${esc(item.name.split('.').pop().toUpperCase())}</i>${esc(item.name)}`; }
    return g;
  }
  // from: a rect on screen; to: 'pc' | 'phone'. Follows the arc's own curve.
  fly(item, from, to, delay = 0) {
    const r = this.root.getBoundingClientRect(), box = this.landing(to);
    const g = this.ghost(item); this.air.append(g);
    const w = g.offsetWidth, h = g.offsetHeight, fwd = to === this.far, [, c1, c2] = this.p, C1 = fwd ? c1 : c2, C2 = fwd ? c2 : c1;
    const a = [from.left - r.left + from.width / 2, from.top - r.top + from.height / 2], b = [box.left - r.left + box.width / 2, box.top - r.top + box.height / 2];
    const s0 = clamp(from.width / w, .3, 1.6), s1 = clamp(box.width / w, .3, 1.5);
    if (calm.matches) { g.remove(); return wait(60); }
    this.moveDot(fwd ? 1 : 0);
    return new Promise(done => {
      const ms = clamp(Math.hypot(b[0] - a[0], b[1] - a[1]) * .62 + 340, 560, 1050), t0 = performance.now() + delay; let last = a[0];
      g.style.opacity = delay ? 0 : 1;
      const step = now => {
        const t = clamp((now - t0) / ms, 0, 1), p = t < .5 ? 2.4 * t * t / (1 + .4 * (2 * t)) * 1.1667 : 1 - (1 - t) ** 2.2 * 2.2974, q = clamp(p, 0, 1), m = 1 - q;
        if (now >= t0) g.style.opacity = t > .93 ? (1 - t) / .07 : 1;
        const x = m ** 3 * a[0] + 3 * m * m * q * C1[0] + 3 * m * q * q * C2[0] + q ** 3 * b[0], y = m ** 3 * a[1] + 3 * m * m * q * C1[1] + 3 * m * q * q * C2[1] + q ** 3 * b[1];
        const s = (s0 + (s1 - s0) * q) * (1 - .34 * Math.sin(Math.PI * q)), tilt = clamp((x - last) * .5, -9, 9); last = x;
        g.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) scale(${s}) rotate(${tilt}deg)`;
        this.run.style.strokeDashoffset = fwd ? this.len * (1 - q) : -this.len * (1 - q); this.run.style.opacity = t < .7 ? 1 : (1 - t) / .3;
        if (t < 1) return requestAnimationFrame(step);
        g.remove(); this.dot.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 420, easing: OUT }); done();
      }; requestAnimationFrame(step);
    });
  }
  landing(side) {
    const v = this.views[side]; if (!v) return this.catcher.getBoundingClientRect();
    const s = v.scroller.getBoundingClientRect(), h = Math.min(s.height * .5, s.width * .6);
    return { left: s.left, width: s.width, top: s.bottom - h, height: h };
  }
  async send(side, items, { from, quiet } = {}) {
    const other = side === 'pc' ? 'phone' : 'pc', t = Date.now();
    items = items.map(i => ({ ...i, id: ++serial, at: t, from: side, pinned: false, on: { [side]: true, [other]: false } }));
    this.items.push(...items);
    for (const s of [side, other]) if (this.views[s] && this.views[s].tab !== 'all') this.views[s].show('all');
    this.render(side, items);
    if (!from) { const row = this.views[side].rows.get(items[0].id); from = row.getBoundingClientRect(); }
    const froms = Array.isArray(from) ? from : items.map(() => from);
    this.tell('sent', items);
    await Promise.all(items.map(async (i, n) => { await this.fly(i, froms[n], other, n * 95); i.on[other] = true; if (this.items.includes(i)) this.render(other, [i]); this.tell('landed1', i); }));
    if (other === 'pc' && !quiet) this.arrived(items);
    this.tell(other === 'pc' ? 'on-pc' : 'on-phone', items);
    return items;
  }
  arrived(items) {   // the same words Pairo's own notification uses
    const one = items[0], n = items.length;
    const title = one.kind === 'text' ? 'Text from your phone' : n > 1 ? `${n} photos from your phone` : one.media ? 'Photo from your phone' : 'File from your phone';
    const line = one.kind === 'text' ? one.text : n > 1 ? '' : one.name;
    if (this.desk) {
      $('.toast', this.desk)?.remove();
      const t = mk(`<button class="toast" type="button" aria-label="Notification: ${title}. Close it"><span class="ti">${one.media ? '' : '<img src="../assets/icon-pairo.svg" alt="" width="40" height="40">'}</span><span><small>Pairo</small><b>${title}</b>${line ? `<span class="l" dir="auto">${esc(line)}</span>` : ''}<span class="l">${n > 1 ? 'Ctrl+V to paste them all' : 'Ctrl+V to paste'}</span></span></button>`);
      if (one.media) $('.ti', t).append(one.pic());
      const go = () => { if (!t.isConnected) return; calm.matches ? t.remove() : t.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(40%)', opacity: 0 }], { duration: 200, easing: 'ease-in' }).finished.then(() => t.remove()); };
      t.onclick = go; this.hideToast = go; this.desk.append(t); setTimeout(go, narrow.matches ? 5200 : 7000);
      if (!calm.matches) t.animate([{ transform: 'translateX(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: OUT });
    }
    // read out by the page, in the visitor's language; the toast itself is the app's, in English
    const what = one.kind === 'text' ? 'Text from your phone. {line}' : n > 1 ? '{n} photos from your phone.' : one.media ? 'Photo from your phone. {line}' : 'File from your phone. {line}';
    say(tr(what, { n, line })); this.hold(items);
  }
  hold(items) {
    this.clip = items; Pair.last = this;
    if (this.doc) { this.doc.ready(items); if (!touchy.matches) this.doc.page.focus({ preventScroll: true }); }
  }
}
Pair.all = []; Pair.last = null;

// A document on the PC to paste into. It never reads the visitor's own clipboard.
class Doc {
  constructor(pair, host, title, lines, cls = '') {
    this.pair = pair; pair.doc = this; this.pasted = [];
    this.el = mk(`<div class="win doc ${cls}"><div class="tb"><span>${title}</span>${CHROME}</div><div class="page" tabindex="0" role="group" aria-label="${tr('{title}, a document on the PC', { title })}">${lines}<div class="here"><i class="caret"></i><button class="paste" type="button" hidden>Paste <kbd>Ctrl+V</kbd></button></div></div></div>`);
    host.append(this.el); this.page = $('.page', this.el); this.here = $('.here', this.el); this.btn = $('.paste', this.el);
    this.btn.onclick = () => this.paste();
  }
  ready() { this.btn.hidden = false; this.page.scrollTop = 1e5; if (!calm.matches) this.btn.animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: SPRING }); }
  paste() {
    const items = this.pair.clip; if (!items) return false;
    this.add(items);
    this.btn.hidden = true; this.pair.hideToast?.(); this.page.focus({ preventScroll: true }); this.page.scrollTop = 1e5; say(tr('Pasted')); this.pair.tell('paste', items); return true;
  }
  add(items) {
    this.pasted = [...this.pasted, ...items].slice(-4);
    for (const i of items) { const n = i.media ? mk('<figure></figure>') : mk(`<p class="in" dir="auto">${esc(i.text || i.name)}</p>`); if (i.media) n.append(i.pic()); this.here.before(n); if (!calm.matches) n.animate([{ transform: 'scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: SPRING }); }
    const old = $$('figure, p.in', this.page); old.slice(0, -4).forEach(n => n.remove());
  }
}
const CHROME = '<svg viewBox="0 0 66 12" aria-hidden="true"><path d="M2 6h9M28 2h8v8h-8zM54 2l8 8M62 2l-8 8"/></svg>';
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'v') return;
  if (e.target.closest?.('textarea, input')) return;
  const p = Pair.last; if (!p?.doc || !p.clip) return;
  const r = p.root.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) return;
  e.preventDefault(); p.doc.paste();
});

// Press and drag, or just tap. Works the same with a finger, a mouse and the keyboard.
function grab(btn, { pair, item, over, send }) {
  let s = null, skip = false;
  btn.addEventListener('dragstart', e => e.preventDefault());
  btn.addEventListener('pointerdown', e => { if (e.button) return; skip = false; s = { x: e.clientX, y: e.clientY, id: e.pointerId, r: btn.getBoundingClientRect(), v: 0, lx: e.clientX, lt: e.timeStamp }; btn.setPointerCapture(e.pointerId); });
  btn.addEventListener('pointermove', e => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.g) { if (Math.hypot(dx, dy) < 8) return; s.g = pair.ghost(item()); s.g.classList.add('held'); pair.air.append(s.g); s.w = s.g.offsetWidth; s.h = s.g.offsetHeight; btn.classList.add('away'); pair.root.classList.add('holding'); }
    const r = pair.root.getBoundingClientRect(), dt = Math.max(1, e.timeStamp - s.lt); s.v = s.v * .6 + (e.clientX - s.lx) / dt * .4; s.lx = e.clientX; s.lt = e.timeStamp;
    s.at = [e.clientX, e.clientY]; s.g.style.transform = `translate(${e.clientX - r.left - s.w / 2}px, ${e.clientY - r.top - s.h / 2}px) rotate(${clamp(s.v * 7, -10, 10)}deg)`;
    over(e.clientX, e.clientY, false, s);
  });
  const end = e => {
    if (!s || e.pointerId !== s.id) return; const d = s; s = null; if (!d.g) return;
    skip = true; setTimeout(() => skip = false, 60); btn.classList.remove('away'); pair.root.classList.remove('holding');
    const rect = d.g.getBoundingClientRect(), ok = e.type === 'pointerup' && over(e.clientX, e.clientY, true, d); over(-1, -1, false, d);
    if (ok) { d.g.remove(); send(rect); return; }
    const r = pair.root.getBoundingClientRect(), x = d.r.left - r.left + d.r.width / 2 - d.w / 2, y = d.r.top - r.top + d.r.height / 2 - d.h / 2;
    if (calm.matches) return d.g.remove();
    d.g.animate([{ transform: d.g.style.transform }, { transform: `translate(${x}px, ${y}px) scale(${clamp(d.r.width / d.w, .3, 1.2)})` }], { duration: 280, easing: OUT }).finished.then(() => d.g.remove());
  };
  btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end);
  btn.addEventListener('click', () => { if (!skip) send(btn.getBoundingClientRect()); });
}
const inside = (el, x, y, m = 0) => { const r = el.getBoundingClientRect(); return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };

// The parts a scene is made of
const phone = (host, cls = '') => { const p = mk(`<div class="dev phone-dev ${cls}"><div class="glass"><div class="sb" aria-hidden="true"><span>09:41</span><svg viewBox="0 0 44 12"><path d="M1 9h2v2H1zM5 7h2v4H5zM9 4h2v7H9zM13 1h2v10h-2z"/><rect x="22.500" y="1.500" width="18" height="9" rx="2.500" fill="none" stroke="currentColor"/><rect x="24" y="3" width="12" height="6" rx="1"/></svg></div><div class="scr"></div></div></div>`); host.append(p); return { el: p, scr: $('.scr', p) }; };
const pc = (host, cls = '') => { const p = mk(`<div class="dev pc-dev ${cls}"><div class="desk"><div class="bar" aria-hidden="true"><span class="tray"><img src="../assets/icon-pairo.svg" alt="" width="16" height="16"></span><span>${when(Date.now())}</span></div></div></div>`); host.append(p); return { el: p, desk: $('.desk', p) }; };
const win = (desk, cls = '') => { const w = mk(`<div class="win pairo-win ${cls}"><div class="tb"><img src="../assets/icon-pairo.svg" alt="" width="15" height="15"><span>Pairo</span>${CHROME}</div></div>`); desk.append(w); return w; };
function deskFile(pair, host, item, label = item.name) {
  const pic = item.media ? '' : `<svg viewBox="0 0 40 48"><path d="M4 2h22l10 10v34H4z" fill="#fff"/><path d="M26 2v10h10z" fill="#c9ced3"/><text x="20" y="35" text-anchor="middle">${esc(item.name.split('.').pop().toUpperCase())}</text></svg>`;
  const b = mk(`<button class="dfile" type="button" aria-label="${tr('Send {what} to the phone', { what: esc(label) })}"><span class="fi">${pic}</span><span>${esc(label)}</span></button>`);
  if (item.media) $('.fi', b).append(item.pic());
  host.append(b);
  const app = pair.views.pc.el, drop = $('.drop', app);
  grab(b, { pair, item: () => item, send: from => pair.send('pc', [item], { from }), over: (x, y) => { const on = inside(app, x, y, 10); drop.hidden = !on; return on; } });
  return b;
}
// The phone's own photo picker, for one photo at a time
function tray(pair, host, keys) {
  const t = mk('<div class="ptray"><div class="pg" role="group" aria-label="Photos on the phone"></div></div>'); host.append(t);
  for (const k of keys) {
    const it = photo(k), b = mk(`<button type="button" class="ph" aria-label="${tr('Send this photo to the PC: {what}', { what: tr(PICS[k][2]) })}"></button>`); b.append(it.pic()); $('.pg', t).append(b);
    grab(b, { pair, item: () => it, send: from => { b.classList.add('sent'); pair.send('phone', [it], { from }); },
      over: (x, y, last, d) => { const on = inside(pair.desk, x, y, 30); pair.root.classList.toggle('near', on); if (!last) return on; const m = rtl(pair.root) ? -1 : 1; return on || (narrow.matches ? d.y - y > 70 : (x - d.x) * m > 90 || d.v * m > .7); } });
  }
  return t;
}
// One line that tells you what to try next
const dones = {};
keeps.guides = () => Object.fromEntries(Object.entries(dones).map(([k, s]) => [k, [...s]]));
keeps.pairs = () => Object.fromEntries(Pair.all.map(p => [p.root.classList[0], p.dump()]));
function guide(el, steps, end) {
  const key = el.closest('section').classList[0], done = dones[key] = new Set(was.guides?.[key]); delete was.guides?.[key];
  let n = 0; const p = mk('<span></span>'); el.append(p);
  const show = () => { while (n < steps.length && done.has(steps[n][0])) n++; const t = tr(n < steps.length ? steps[n][touchy.matches && steps[n][2] ? 2 : 1] : end); if (p.innerHTML === t) return; p.innerHTML = t; el.classList.toggle('fin', n >= steps.length); if (!calm.matches) p.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: OUT }); };
  show(); return what => { if (!steps.some(s => s[0] === what) || done.has(what)) return; done.add(what); show(); };
}
const once = (el, fn, at = .45) => { if (swapped) return fn(); const o = new IntersectionObserver(x => { if (x.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: at }); o.observe(el); };
// The logo's own curve: straight up from one end, straight down to the other
const arch = (a, b, lift) => { const top = Math.min(a[1], b[1]) - lift; return [a, [a[0], top], [b[0], top], b]; };
const fits = []; const fit = (el, fn) => { const f = () => el.style.setProperty('--k', fn(innerWidth, innerHeight, el).toFixed(4)); fits.push(f); f(); };
let rz; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fits.forEach(f => f()); Pair.all.forEach(p => p.draw()); }); });

// ---------- the opening ----------
{
  const root = $('.hero');
  fit(root, (w, h) => w < 1000 ? clamp(Math.min((w - 32) / 360, Math.max(1, (h - 90) / 720)), .85, 1.5) : clamp(Math.min((w - 72 - $('.hero-copy', root).offsetWidth) / 936, (h - 104) / 592), .6, 2.1));
  const ph = phone($('.at-phone', root)), p = pc($('.at-pc', root));
  let did = () => {};
  const pair = new Pair(root, { on: w => did(w), ends: (at) => narrow.matches
    ? (() => { const a = at(ph.el, .5, 0), b = at(p.el, .5, 1); return [[a[0], a[1] - 4], [a[0], a[1] - 60], [b[0], b[1] + 60], [b[0], b[1] + 14]]; })()
    : (() => { const c = $('.hero-copy', root), a = at(c, 0, 0), b = at(c, 1, 0), y = a[1] + c.offsetHeight * .5; return arch([a[0] + 16, y], [b[0] - 20, y], (y - 84) / .75); })() });
  pair.far = 'pc'; pair.desk = p.desk;
  const w = win(p.desk);
  pair.view('phone', ph.scr, { plus: () => shots.classList.toggle('shut') });
  pair.view('pc', w);
  const files = mk('<div class="files"></div>'); p.desk.append(files);
  new Doc(pair, p.desk, 'Trip notes', '<h4>Sicily, second day</h4><p>Boat at ten from the small harbour. Ask for Nino.</p>');
  deskFile(pair, files, file('Tickets.pdf', 412e3)); deskFile(pair, files, file('Packing list.docx', 38e3));
  const shots = tray(pair, ph.scr, ['sea', 'lemons', 'town']);
  pair.start([{ ...words('Table for four at eight, Rosa’s'), from: 'pc' }, { ...words('Ferry leaves from pier 3'), from: 'phone', pinned: true }]);
  did = guide($('.try', root), [
    ['on-pc', 'Drag a photo off the phone and let go.', 'Tap a photo on the phone.'],
    ['paste', 'It’s on the PC, ready. Press <kbd>Ctrl+V</kbd>.', 'It’s on the PC, ready. Press Paste.'],
    ['on-phone', 'Now the other way: drag Tickets.pdf onto Pairo.', 'Now the other way: tap Tickets.pdf on the PC.'],
    ['text', 'Type a line on the phone and send it.']], 'That’s all of it. Both ways, as often as you like.');
  pair.on = (what, x) => { did(what); if (what === 'on-pc' && x[0].kind === 'text') did('text'); };
}


// ---------- a phone held up as a camera: what's behind it shows on its screen ----------
function camera(area, world, { x, y, W = 206, H = 396, inner = 16, chip }) {
  const el = mk(`<div class="cam" tabindex="0" role="group" aria-label="The phone’s camera. Drag it, or move it with the arrow keys." style="width:${W}px;height:${H}px"><div class="lens"><div class="world" aria-hidden="true"></div><i></i></div><button class="shutter" type="button" aria-label="Take the photo"></button></div>`);
  area.append(el);
  const lens = $('.lens', el), inside = $('.world', el); inside.append(world());
  const cam = { el, lens, x, y, moved: () => {}, frame: () => ({ x: cam.x + lens.offsetLeft, y: cam.y + lens.offsetTop, w: lens.offsetWidth, h: lens.offsetHeight }) };
  cam.refresh = () => { inside.replaceChildren(world()); };
  cam.to = (nx, ny, how) => {
    const b = cam.box ? cam.box() : [-inner, -inner, area.offsetWidth - W + inner, area.offsetHeight - H + inner];
    cam.x = clamp(nx, b[0], Math.max(b[0], b[2])); cam.y = clamp(ny, b[1], Math.max(b[1], b[3]));
    el.style.transform = `translate(${cam.x}px, ${cam.y}px)`; const f = cam.frame(); inside.style.transform = `translate(${-f.x}px, ${-f.y}px)`; cam.moved(how);
  };
  cam.glide = (nx, ny, ms = 1100) => new Promise(ok => { if (calm.matches) { cam.to(nx, ny); return ok(); } const ox = cam.x, oy = cam.y, t0 = performance.now(), me = cam.job = {}; const f = n => { if (cam.job !== me) return ok(); const t = clamp((n - t0) / ms, 0, 1), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; cam.to(ox + (nx - ox) * e, oy + (ny - oy) * e); t < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
  let d = null;
  const k = () => el.getBoundingClientRect().width / el.offsetWidth;
  el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button') || el.classList.contains('live')) return; cam.job = null; d = { x: e.clientX, y: e.clientY, ox: cam.x, oy: cam.y, k: k() }; el.setPointerCapture(e.pointerId); el.classList.add('held'); });
  el.addEventListener('pointermove', e => { if (d) cam.to(d.ox + (e.clientX - d.x) / d.k, d.oy + (e.clientY - d.y) / d.k, 'hand'); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { d = null; el.classList.remove('held'); });
  el.addEventListener('keydown', e => { const m = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[e.key]; if (!m || e.target !== el || el.classList.contains('live')) return; e.preventDefault(); cam.job = null; cam.to(cam.x + m[0], cam.y + m[1], 'hand'); });
  cam.to(x, y); return cam;
}
const spot = desk => { const c = mk('<div class="catch"></div>'); desk.append(c); return c; };
const side = (at, a, b, y, lift, gap = 26) => { const A = at(a.el, a.x, y), B = at(b.el, b.x, y); return arch([A[0] + a.d * gap, A[1]], [B[0] + b.d * gap, B[1]], lift); };   // an arch standing in the gap between two devices

// ---------- the whiteboard ----------
{
  const root = $('.board'), wall = $('.wall', root), NS = 'http://www.w3.org/2000/svg';
  const crop = (x, y, w, h) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.innerHTML = `<rect x="-400" y="-400" width="1600" height="1400" fill="#d3d8db"/><use href="#board-art"/>`; return s; };
  fit(root, (w, h) => w < 1000 ? clamp(w / 390, .92, 1.6) : clamp(Math.min((w - 2 * clamp(w * .045, 40, 120)) / 1290, (h - 60 - $('.copy', root).offsetHeight - 90) / 440), .66, 1.8));
  const p = pc($('.at-pc', root), 'mid'), seen = was.board;
  const cam = camera(wall, () => { const s = crop(0, 0, 720, 430); s.setAttribute('width', 720); s.setAttribute('height', 430); s.style.overflow = 'visible'; return s; }, { x: 520, y: 22 });
  let did = () => {};
  const pair = new Pair(root, { on: w => did(w), ends: (at, r) => {
    if (narrow.matches) { const l = at(cam.el, .5, 1), t = at(p.el, .5, 0); return [[l[0], l[1] + 8], [l[0], l[1] + 50], [t[0], t[1] - 50], [t[0], t[1] - 16]]; }
    return side(at, { el: wall, x: 1, d: 1 }, { el: p.el, x: 0, d: -1 }, .4, 120); } });
  pair.far = 'pc'; pair.desk = p.desk; new Doc(pair, p.desk, 'Meeting notes', '<h4>Monday catch-up</h4><p>What we agreed, from the whiteboard:</p>', 'solo'); pair.catcher = spot(p.desk);
  cam.moved = how => { pair.draw(); if (how) did('move'); };
  pair.crop = crop; pair.revive();
  let n = seen?.n || 2261;
  keeps.board = () => ({ n, x: cam.x, y: cam.y });
  const shoot = () => {
    const f = cam.frame(), pic = () => crop(f.x, f.y, f.w, f.h); $('.shutter', cam.el).blur();
    if (!calm.matches) cam.lens.animate([{ opacity: .1 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    did('move'); pair.send('phone', [{ kind: 'file', media: true, name: `IMG_${n++}.jpg`, size: 1.9e6, c: [f.x, f.y, f.w, f.h], pic }], { from: cam.lens.getBoundingClientRect() });
  };
  $('.shutter', cam.el).onclick = shoot;
  did = guide($('.try', root), [['move', 'Drag the phone over the part you want.'], ['on-pc', 'Press the white button.'], ['paste', 'It’s on the PC’s clipboard. Press <kbd>Ctrl+V</kbd>.', 'It’s on the PC’s clipboard. Press Paste.']], 'Take another if you missed a corner.');
  if (seen) cam.to(seen.x, seen.y); else once(wall, () => cam.glide(narrow.matches ? 60 : 262, 26));
}

// ---------- a handful of photos ----------
{
  const root = $('.batch');
  fit(root, (w, h) => w < 1000 ? clamp(Math.min((w - 32) / 360, 1.5), .85, 1.5) : clamp(Math.min((w - 2 * clamp(w * .045, 40, 120)) / 1090, (h - 110) / 592), .72, 1.75));
  const ph = phone($('.at-phone', root)), p = pc($('.at-pc', root), 'low');
  let did = () => {};
  const pair = new Pair(root, { on: w => did(w), ends: at => narrow.matches
    ? (() => { const a = at(ph.el, .5, 0), b = at(p.el, .5, 1); return [[a[0], a[1] - 4], [a[0], a[1] - 40], [b[0], b[1] + 40], [b[0], b[1] + 15]]; })()
    : (() => { const a = at(ph.el, 0, .56), b = at(p.el, 1, .3); return arch([a[0] - 24, b[1]], [b[0] + 26, b[1]], 130); })() });
  pair.far = 'pc'; pair.desk = p.desk;
  pair.view('pc', win(p.desk));
  const folder = mk(`<div class="win folder"><div class="tb"><svg class="i fo" aria-hidden="true"><use href="#i-folder"/></svg><span>From phone</span>${CHROME}</div><div class="path">Downloads <b>›</b> From phone</div><div class="fg"></div></div>`); p.desk.append(folder);
  const grid = $('.fg', folder), put = i => { const f = mk('<figure></figure>'); f.append(i.pic(), mk(`<figcaption>${i.name}</figcaption>`)); grid.append(f); while (grid.children.length > 9) grid.firstChild.remove(); grid.scrollTop = 1e4; if (!calm.matches) f.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: SPRING }); };
  const keys = ['sea', 'dunes', 'town', 'lake', 'lemons', 'night'], sel = new Set();
  const pk = mk('<div class="picker"><div class="ph-h"><b>Photos</b><button type="button" class="add" disabled>Add</button></div><div class="gr" role="group" aria-label="Choose photos to send"></div><p>Tap the ones you want</p></div>'); ph.scr.append(pk);
  const add = $('.add', pk), sync = () => { add.disabled = !sel.size; add.textContent = sel.size ? `Add (${sel.size})` : 'Add'; $$('.gr button', pk).forEach(b => b.setAttribute('aria-pressed', sel.has(b.dataset.k))); };
  for (const k of keys) { const b = mk(`<button type="button" data-k="${k}" aria-pressed="false" aria-label="${tr(PICS[k][2])}"><span class="tick"><svg class="i"><path d="m7 12.500 3.500 3.500L17 9"/></svg></span></button>`); b.prepend(photo(k).pic()); $('.gr', pk).append(b); b.onclick = () => { sel.has(k) ? sel.delete(k) : sel.add(k); if (sel.size > 2) did('pick'); sync(); }; }
  add.onclick = () => { const ks = keys.filter(k => sel.has(k)); if (!ks.length) return; did('pick'); const from = ks.map(k => $(`[data-k=${k}]`, pk).getBoundingClientRect()); sel.clear(); sync(); pair.send('phone', ks.map(photo), { from }); };
  pair.start([{ ...words('Order the photo book'), from: 'pc' }]);
  did = guide($('.try', root), [['pick', 'Pick three or more on the phone.'], ['on-pc', 'Now press Add.']], 'One notification for the lot, and one row in the list.');
  pair.on = (w, x) => { did(w); if (w === 'landed1') put(x); };
  pair.items.filter(i => i.media && i.from === 'phone').forEach(put);
  keys.forEach(k => was.batch?.includes(k) && sel.add(k)); sync();
  keeps.batch = () => [...sel];
}

// ---------- from any app ----------
{
  const root = $('.any');
  fit(root, (w, h) => w < 1000 ? clamp(Math.min((w - 32) / 360, 1.5), .85, 1.5) : clamp(Math.min((w - 2 * clamp(w * .045, 40, 120) - clamp(w * .27, 300, 600)) / 850, (h - 110) / 592), .66, 1.75));
  const ph = phone($('.at-phone', root)), p = pc($('.at-pc', root), 'tall');
  let did = () => {};
  const pair = new Pair(root, { on: w => did(w), ends: at => narrow.matches
    ? (() => { const a = at(ph.el, .5, 1), b = at(p.el, .5, 0); return [[a[0], a[1] + 6], [a[0], a[1] + 40], [b[0], b[1] - 40], [b[0], b[1] - 15]]; })()
    : side(at, { el: ph.el, x: 1, d: 1 }, { el: p.el, x: 0, d: -1 }, .42, 130) });
  pair.far = 'pc'; pair.desk = p.desk; pair.view('pc', win(p.desk)); pair.start([{ ...words('Bike shop opens at ten'), from: 'phone' }]);
  const share = '<button class="sh" type="button" aria-label="Share">' + icon('share') + '</button>';
  const apps = {
    photo: { it: () => photo('dunes'), name: 'Photo', ui: `<div class="ap photo"><img src="dunes.webp" alt="${PICS.dunes[2]}" width="800" height="600">${share}</div>` },
    page: { it: () => words('https://example.com/lemon-cake'), name: 'example.com', ui: `<div class="ap page1"><div class="ar"><span>example.com</span></div><img src="lemons.webp" alt="" width="800" height="600"><h3>Lemon cake, the simple one</h3><p>Three eggs, two lemons and a yoghurt pot to measure everything else.</p>${share}</div>` },
    note: { it: () => words('Paint for the hall: warm white, matt, 2.5 litres'), name: 'Note', ui: `<div class="ap note1"><h3>Hardware shop</h3><p>Paint for the hall: warm white, matt, 2.5 litres</p>${share}</div>` }
  };
  const sheet = mk('<div class="sheet" inert><div class="gr1"></div><div class="pv"></div><div class="ac"><div class="sk1" aria-hidden="true"><i></i></div><button type="button" class="stp"><span>Send To PC</span><img src="../assets/icon-pairo.svg" alt="" width="26" height="26"></button><div class="sk1" aria-hidden="true"><i></i></div></div></div>'), slot = mk('<div class="slot"></div>'); ph.scr.append(slot, sheet);
  let now;
  const up = on => { sheet.classList.toggle('up', on); sheet.inert = !on; slot.classList.toggle('dim', on); };
  const load = k => { now = apps[k]; up(false); slot.innerHTML = now.ui; $$('.picks button', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.app === k)); const i = now.it(); $('.pv', sheet).innerHTML = `<b>${now.name}</b><span>${esc(i.text || i.name)}</span>`; $('.sh', slot).onclick = () => { up(true); did('share'); $('.stp', sheet).focus({ preventScroll: true }); }; if (!calm.matches) slot.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: OUT }); };
  slot.addEventListener('click', e => { if (sheet.classList.contains('up') && !e.target.closest('.sh')) up(false); });
  $('.stp', sheet).onclick = e => { const from = e.currentTarget.getBoundingClientRect(); up(false); pair.send('phone', [now.it()], { from }); };
  $$('.picks button', root).forEach(b => b.onclick = () => { load(b.dataset.app); did('app'); }); load(was.any || 'page');
  keeps.any = () => $('.picks [aria-pressed=true]', root).dataset.app;
  did = guide($('.try', root), [['share', 'Press the share button on the phone.'], ['on-pc', 'Choose Send To PC.'], ['app', 'Try it from another app.']], 'Same two taps in any app that can share.');
}

// ---------- before you leave ----------
{
  const root = $('.leave');
  fit(root, (w, h) => w < 1000 ? clamp(Math.min((w - 32) / 360, 1.5), .85, 1.5) : clamp(Math.min((w - 2 * clamp(w * .045, 40, 120)) / 1010, (h - 110) / 592), .72, 1.75));
  const ph = phone($('.at-phone', root)), p = pc($('.at-pc', root), 'flat');
  let did = () => {};
  const pair = new Pair(root, { on: w => did(w), ends: at => narrow.matches
    ? (() => { const a = at(p.el, .5, 1), b = at(ph.el, .5, 0); return [[a[0], a[1] + 6], [a[0], a[1] + 40], [b[0], b[1] - 40], [b[0], b[1] - 15]]; })()
    : (() => { const a = at(p.el, 0, .4), b = at(ph.el, 1, 0); return arch([a[0] - 24, a[1]], [b[0] + 28, a[1]], 150); })() });
  pair.far = 'phone'; pair.desk = p.desk;
  pair.view('pc', win(p.desk)); pair.view('phone', ph.scr);
  const files = mk('<div class="files col"></div>'); p.desk.append(files);
  deskFile(pair, files, { kind: 'file', media: true, name: 'Boarding pass.png', size: 164e3, k: 'pass', pic: PASS });
  deskFile(pair, files, file('Hotel.pdf', 286e3));
  pair.start([{ ...words('Passport, charger, sunglasses'), from: 'phone' }, { ...words('Taxi at 15:20'), from: 'pc' }]);
  did = guide($('.try', root), [['on-phone', 'Drag the boarding pass onto Pairo.', 'Tap the boarding pass on the PC.'], ['look', 'Open it on the phone.'], ['pin', 'Pin it.'], ['clear', 'Press Clear all, twice. The pinned one stays.']], 'Your pass is still there. The rest is gone.');
}

// ---------- away from home ----------
{
  const root = $('.away'), svg = $('.road', root), way = $('.way', svg), lit = $('.lit', svg), range = $('#far'), dot = $('.knob', root), card = $('.card', root), home = $('.home', root), REACH = .3;
  const places = [[.07, 'Desk'], [.22, 'Garden'], [.44, 'Café'], [.68, 'Train'], [.93, 'Abroad']];
  const tags = places.map(([, n]) => { const t = mk(`<span class="tag">${n}</span>`); root.append(t); return t; });
  let any = false, len = 1, W, H;
  const flip = rtl(root);   // in Hebrew, home is on the right and the road goes left
  const point = t => way.getPointAtLength(len * t), t = () => range.value / 100, ok = () => any || t() <= REACH;
  const show = () => {
    if (!W) return;
    const q = point(t()); dot.style.transform = `translate(${q.x}px, ${q.y}px)`;
    const cw = card.offsetWidth; let f = clamp((t() - .22) / .42, 0, 1); let cx = clamp((flip ? W - q.x : q.x) + 28 - f * (cw + 56), 8, W - cw - 8); if (flip) cx = W - cx - cw; let cy = q.y - 22 + 46 * Math.min(1, Math.sin(Math.PI * f) * 4);
    if (!narrow.matches) {   // and never over the words
      const r = root.getBoundingClientRect(), hit = $$('.copy > *', root).filter(e => e.offsetWidth).map(e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); })
        .filter(b => b.left - r.left < cx + cw + 6 && b.right - r.left > cx - 6 && b.top - r.top < cy + 50 && b.bottom - r.top > cy - 6);
      if (hit.length) { cy = $('h2', root).getBoundingClientRect().top - r.top - 58; if (Math.abs(cy + 22 - q.y) < 46) cx = q.x < W / 2 ? q.x + 28 : q.x - 28 - cw; }
    }
    card.style.transform = `translate(${cx}px, ${cy}px)`;   // it hangs inside the arch
    const good = ok(); $('.st', card).className = 'st ' + (good ? 'ok' : 'wait'); $('.cs', card).textContent = good ? 'Connected to PC' : 'Reconnecting';
    lit.style.strokeDasharray = `${len * (any ? 1 : REACH)} ${len * 2}`; root.classList.toggle('lost', !good);
    const near = places.reduce((a, b) => Math.abs(b[0] - t()) < Math.abs(a[0] - t()) ? b : a)[1]; range.setAttribute('aria-valuetext', tr(good ? '{place}, connected' : '{place}, out of reach', { place: tr(near) }));
    tags.forEach((g, i) => g.classList.toggle('on', places[i][1] === near));
  };
  const lay = () => {
    const r = $('.sky', root).getBoundingClientRect(), o = root.getBoundingClientRect(); W = r.width; H = r.height; const m = narrow.matches, l = W * (m ? .21 : W < 1240 ? .075 : .11), y = H - (m ? 74 : 110), top = m ? 58 : 118;
    root.style.setProperty('--oy', r.top - o.top + 'px'); const c = y - (y - top) / .75;
    const a = flip ? W - l : l; way.setAttribute('d', `M${a} ${y} C${a} ${c} ${W - a} ${c} ${W - a} ${y}`); lit.setAttribute('d', way.getAttribute('d')); len = way.getTotalLength();
    home.style.transform = `translate(${a}px, ${y}px)`;
    places.forEach(([at], i) => { const p = point(at), b = point(at + .01), a = point(at - .01), n = Math.atan2(b.y - a.y, b.x - a.x) + (flip ? Math.PI : -Math.PI) / 2, d = m ? 24 : 34, g = tags[i]; const x = p.x + Math.cos(n) * d, yy = p.y + Math.sin(n) * d; g.style.transform = `translate(${x}px, ${yy + (r.top - o.top)}px) translate(${x < W * .42 ? '-100%' : x > W * .58 ? '0' : '-50%'}, -50%)`; });
    show();
  };
  const set = v => { range.value = v; show(); did(ok() ? 'back' : 'lost'); };
  range.oninput = () => set(range.value);
  let held = false;
  const near = e => { const r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = 0, bd = 1e9; for (let i = 0; i <= 100; i++) { const q = point(i / 100), d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; best = i; } } return best; };
  dot.addEventListener('pointerdown', e => { held = true; dot.setPointerCapture(e.pointerId); range.focus({ preventScroll: true }); e.preventDefault(); });
  dot.addEventListener('pointermove', e => { if (held) set(near(e)); });
  for (const n of ['pointerup', 'pointercancel']) dot.addEventListener(n, () => held = false);
  const mode = on => { any = on; $('#mAny').setAttribute('aria-pressed', on); $('#mWifi').setAttribute('aria-pressed', !on); $('.how', root).textContent = on ? 'Works on Wi-Fi or mobile data, with notifications. Nothing to install on the phone.' : 'Both devices need to be on the same Wi-Fi. For notifications, use the Anywhere code.'; show(); if (on) did('any'); };
  $('#mAny').onclick = () => mode(true); $('#mWifi').onclick = () => mode(false);
  const pile = $('.pile', root); let n = 0;
  $('.snap', root).onclick = async e => {
    const b = e.currentTarget; if (!ok()) { $('.how', root).textContent = 'Out of the Wi-Fi’s reach. Switch to the Anywhere code.'; if (!calm.matches) card.animate([0, -5, 5, -3, 0].map(x => ({ translate: x + 'px 0' })), 260); return; }
    const k = ['lake', 'night', 'sea', 'town'][n++ % 4], g = mk('<div class="ghost"></div>'); g.append(photo(k).pic()); $('.sky', root).append(g); g.style.width = '92px'; const from = t();
    if (!calm.matches) await new Promise(done => { const t0 = performance.now(), ms = 460 + from * 900; const f = now => { const x = clamp((now - t0) / ms, 0, 1), e = x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2, q = point(from * (1 - e)); g.style.transform = `translate(${q.x - 46}px, ${q.y - 35}px) scale(${.7 + .3 * Math.sin(Math.PI * x)})`; x < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
    g.remove(); const im = photo(k).pic(); im.style.rotate = [-5, 4, -2, 6][n % 4] + 'deg'; pile.append(im); while (pile.children.length > 3) pile.firstChild.remove(); if (!calm.matches) im.animate([{ scale: .7 }, { scale: 1 }], { duration: 320, easing: SPRING }); say(tr('The photo is on the PC')); if (from > REACH) did('sent');
  };
  let did = () => {};
  did = guide($('.try', root), [['lost', 'Drag the orange dot out of the house.'], ['any', 'You’ve left the Wi-Fi. Switch to Anywhere.'], ['sent', 'Connected again. Send a photo from out there.']], 'From a train to your desk, through your own PC.');
  new ResizeObserver(lay).observe(root); if (was.away) range.value = was.away.v; mode(!!was.away?.any);
  keeps.away = () => ({ v: range.value, any });
}

// ---------- setting it up, as a rehearsal ----------
{
  const root = $('.setup'), area = $('.bench', root), steps = $$('.steps > li', root);
  fit(root, (w, h) => w < 1000 ? clamp(Math.min((w - 32) / 360, 1.5), .85, 1.5) : clamp(Math.min((w - 2 * clamp(w * .045, 40, 120) - clamp(w * .27, 300, 600) - 50) / 800, (h - 100) / 520), .66, 1.75));
  const p = pc(area, 'rig'); p.el.classList.remove('dev');
  // Looks like a pairing code, but it's only a pattern: random dots, no message in it
  const qr = (() => { const N = 29, rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77); let d = ''; const eye = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!eye(x, y) && rnd() < .48) d += `M${x} ${y}h1v1h-1z`; for (const [a, b] of [[0, 0], [N - 7, 0], [0, N - 7]]) d += `M${a} ${b}h7v7h-7zM${a + 1} ${b + 1}v5h5v-5zM${a + 2} ${b + 2}h3v3h-3z`; return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges"><path fill="#15181b" d="${d}"/></svg>`; })();
  let cam, pair, did, ready, stage = 0;
  const step = n => { stage = n; steps.forEach((li, i) => { li.classList.toggle('was', i < n); li.classList.toggle('now', i === n); i === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); }); $('.again', root).hidden = n === 0; };
  const dialog = html => { $('.dlg', p.desk)?.remove(); if (!html) return cam?.refresh(); const d = mk(html); p.desk.append(d); cam?.refresh(); if (!calm.matches) d.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: OUT }); return d; };
  const focus = el => still || el?.focus({ preventScroll: true });
  function begin() {
    if (pair) { Pair.all.splice(Pair.all.indexOf(pair), 1); pair.svg.remove(); pair.air.remove(); pair = null; }
    $$('.win, .dlg, .toast, .dfile', p.desk).forEach(n => n.remove()); cam?.el.remove(); cam = null; area.classList.remove('two'); step(0); did = null; $('.try', root).replaceChildren();
    did = guide($('.try', root), [['open', 'Open Pairo.exe on the PC.'], ['more', 'Press More info.'], ['run', 'Then Run anyway.'], ['connect', 'Press Connect my phone.'], ['allow', 'Choose Allow.'], ['aim', 'Hold the phone up to the code.'], ['scan', 'Tap Open the link.'], ['ready', 'Press Open Pairo on the PC.'], ['sent', 'Type something on the phone and send it.']], 'That’s the whole set-up.');
    const f = mk('<button class="dfile exe" type="button"><span class="fi"><img src="../assets/icon-pairo.svg" alt="" width="44" height="44"></span><span>Pairo.exe</span></button>'); p.desk.append(f); f.onclick = warn;
    if (!narrow.matches) hold();
  }
  function warn() {
    did('open');
    const d = dialog('<div class="dlg blue" role="dialog" aria-label="Rehearsal: Windows protected your PC"><h3>Windows protected your PC</h3><p>An unrecognised app was stopped from starting. Running it might put your PC at risk.</p><button type="button" class="mi">More info</button><p class="ap2" hidden>App: Pairo.exe<br>Publisher: Unknown publisher</p><div><button type="button" class="ra" hidden>Run anyway</button><button type="button" class="no">Don’t run</button></div></div>');
    $('.mi', d).onclick = e => { e.currentTarget.hidden = true; $('.ap2', d).hidden = $('.ra', d).hidden = false; focus($('.ra', d)); did('more'); };
    $('.no', d).onclick = () => { dialog(); focus($('.exe', p.desk)); }; $('.ra', d).onclick = () => { did('run'); welcome(); }; focus($('.mi', d));
  }
  const first = (h, t, b, more = '') => mk(`<div class="first"><span class="mark"><img src="../assets/icon-pairo.svg" alt="" width="26" height="26">Pairo</span><h3>${h}</h3><p>${t}</p>${more}<button type="button" class="go">${b}</button></div>`);
  function welcome() {
    dialog(); $('.exe', p.desk).remove(); const w = win(p.desk, 'mid'), f = first('Your phone and this PC, together', 'Send photos, files, links and text both ways. There is nothing to install on the phone.', 'Connect my phone');
    w.append(f); cam?.refresh(); if (!calm.matches) w.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: OUT });
    $('.go', f).onclick = () => { did('connect'); w.remove(); code(); }; focus($('.go', f));
  }
  function wall2() {
    const d = dialog('<div class="dlg" role="dialog" aria-label="Rehearsal: let Pairo use your network"><h3>Allow Pairo on your network?</h3><p>Windows asks this once. Your phone reaches the PC over your Wi-Fi, so it needs a yes.</p><div><button type="button" class="ra">Allow</button><button type="button" class="no">Cancel</button></div></div>');
    $('.no', d).onclick = () => { $('p', d).textContent = 'If you cancel, Windows blocks Pairo and won’t ask again by itself. Choose Allow.'; focus($('.ra', d)); }; $('.ra', d).onclick = () => { did('allow'); dialog(); if (!cam) hold(); cam.refresh(); cam.to(cam.x, cam.y); focus(cam.el); }; focus($('.ra', d));
  }
  function hold() {   // the phone, lying beside the PC until there's a code to scan
    const m = narrow.matches, copy = () => { const c = p.el.cloneNode(true); c.inert = true; $$('[id]', c).forEach(n => n.removeAttribute('id')); c.style.position = 'absolute'; c.style.left = p.el.offsetLeft + 'px'; c.style.top = p.el.offsetTop + 'px'; return c; };
    area.classList.add('two');
    cam = camera(area, copy, { x: m ? 80 : 640, y: m ? 330 : 60, W: m ? 206 : 226, H: m ? 380 : 440, inner: 30 }); $('.shutter', cam.el).disabled = true; $('.shutter', cam.el).tabIndex = -1; $('.shutter', cam.el).setAttribute('aria-hidden', 'true');
    const chip = mk('<button class="chip" type="button" hidden>Open the link</button>'); cam.lens.append(chip); chip.onclick = join;
    if (m) cam.box = () => [-30, -4, area.offsetWidth - 176, area.offsetHeight - 350];
    cam.moved = () => { const a = cam.lens.getBoundingClientRect(), b = $('.paper', p.desk)?.getBoundingClientRect(); if (!b) return; const hit = !$('.dlg', p.desk) && Math.abs(a.left + a.width / 2 - b.left - b.width / 2) < a.width * .36 && Math.abs(a.top + a.height / 2 - b.top - b.height / 2) < a.height * .36; if (hit && chip.hidden) { did('aim'); if (!calm.matches) requestAnimationFrame(() => chip.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: SPRING })); } chip.hidden = !hit; };
    if (!calm.matches) cam.el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
  }
  function code() {
    step(1);
    const w = win(p.desk, 'mid'); w.append(mk(`<div class="scan"><div class="paper" role="img" aria-label="A made-up pairing code">${qr}</div><b>Point your phone’s camera here</b><p>It needs to be on the same Wi-Fi as this PC.</p></div>`));
    if (!calm.matches) w.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: OUT });
    cam?.refresh(); wall2();
  }
  async function join() {
    const back = still; did('scan'); step(2); cam.moved = () => {}; const el = cam.el, m = narrow.matches; el.classList.add('live'); el.removeAttribute('tabindex'); el.setAttribute('aria-label', 'The phone');
    el.replaceChildren(mk('<div class="scr"></div>')); $('.pairo-win', p.desk).remove(); if (m) el.style.width = '310px';
    pair = new Pair(area, { on: w => { if (w === 'on-pc' || w === 'on-phone') { ready?.remove(); did('sent'); } else did(w); }, ends: at => m ? (() => { const a = at(el, .5, 0), b = at(p.el, .5, 1); return [[a[0], a[1] - 2], [a[0], a[1] - 30], [b[0], b[1] + 30], [b[0], b[1] + 15]]; })() : side(at, { el, x: 0, d: -1 }, { el: p.el, x: 1, d: 1 }, .45, 110, 22) });
    pair.far = 'pc'; pair.desk = p.desk; const w = win(p.desk, 'mid'); pair.view('pc', w);
    ready = first('You’re ready', 'Pairo stays by the clock. Click its icon, then paste or drop anything to send it to your phone.', 'Open Pairo', '<label class="start"><input type="checkbox" checked>Start with Windows</label>'); w.append(ready); $('.go', ready).onclick = () => { did('ready'); ready.remove(); focus(v.text); };
    const v = pair.view('phone', $('.scr', el)); if (!pair.revive()) pair.render();
    cam.box = () => [0, 0, 2e3, 2e3]; await cam.glide(m ? (area.offsetWidth - el.offsetWidth) / 2 : area.offsetWidth - el.offsetWidth, m ? p.el.offsetHeight + 56 : (area.offsetHeight - el.offsetHeight) / 2, 700); pair?.draw(); if (!back && ready.isConnected) focus($('.go', ready));
  }
  $('.again', root).onclick = () => { begin(); focus($('.exe', p.desk)); };
  // the rehearsal is walked back to where it was, by pressing the same buttons
  const reached = new Set(was.guides?.setup), at = was.setup;
  begin();
  keeps.setup = () => cam && [cam.x, cam.y];
  const press = (step, s) => reached.has(step) && ($(s, p.desk)?.click(), true);
  if (reached.has('open')) {
    warn();
    if (press('more', '.mi') && press('run', '.ra') && press('connect', '.first .go') && press('allow', '.dlg .ra')) {
      if (reached.has('scan')) { join(); if (reached.has('ready') || reached.has('sent')) ready.remove(); } else if (at) cam.to(...at);
    }
  }
}

// ---------- the end: the arc comes down on the button ----------
{
  const root = $('.end'), svg = $('.swing', root), a = $$('path', svg);
  const lay = () => { const r = root.getBoundingClientRect(), b = $$('.land', root).find(x => x.offsetWidth).getBoundingClientRect(), h = $('h2', root).getBoundingClientRect(), m = narrow.matches; const ex = b.left - r.left + b.width / 2, ey = b.top - r.top - 20, out = m ? 30 : 40, sx = rtl(root) ? r.width + out : -out, top = m ? h.bottom - r.top + 34 : 60; a.forEach(p => p.setAttribute('d', `M${sx} ${ey + 60} C${sx} ${top - (ey - top) / 4} ${ex} ${top - (ey - top) / 4} ${ex} ${ey}`)); a[1].style.setProperty('--l', a[1].getTotalLength()); };
  new ResizeObserver(lay).observe(root); addEventListener('relay', lay); once(root, () => root.classList.add('in'), .5);
}

// ---------- this page on your own phone, and a coffee for the person who made it ----------
{
  const own = $('.own'), root = $('.treat'), a = $$('.swing path', root);
  fit(own, w => { const k = clamp((w - 2 * clamp(w * .045, 40, 120) - clamp(w * .27, 300, 600) - 50) / 720, .72, 1.6), px = k * devicePixelRatio; own.style.setProperty('--qr', Math.floor(240 * px / 37) * 37 / px + 'px'); return k; });   // whole pixels per square, so every camera reads it
  once(own, () => own.classList.add('in'), .5);
  const lay = () => { if (narrow.matches) return; const r = root.getBoundingClientRect(), at = (s, up) => { const b = $(s, root).getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top - up]; }; const p = arch(at('.till', 14), at('.me', 30), 130); a.forEach(x => x.setAttribute('d', `M${p[0]} C${p.slice(1).join(' ')}`)); a[1].style.setProperty('--l', a[1].getTotalLength()); const d = $('.dot', root); d.setAttribute('cx', p[3][0]); d.setAttribute('cy', p[3][1]); };
  new ResizeObserver(lay).observe(root); once(root, () => root.classList.add('in'), .4);
}

// ---------- getting it ----------
const NEXT = `<ol>${['Open Pairo.exe. Windows may say it protected your PC, because the app isn’t signed. Press <b>More info</b>, then <b>Run anyway</b>.', 'Press <b>Connect my phone</b>. If Windows asks about your network, choose <b>Allow</b>.', 'Scan the code with your phone’s camera.'].map(s => `<li>${tr(s)}</li>`).join('')}</ol><p><a href="#setup">${tr('Rehearse it here first')}</a></p>`;
const got = g => { const n = $('.next', g); if (!n.hidden) return; n.innerHTML = `<h3>Your download is on its way</h3>${NEXT}`; n.hidden = false; g.classList.add('gone'); g.closest('.hero')?.classList.add('got'); if (!calm.matches) n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: OUT }); Pair.all.forEach(p => p.draw()); dispatchEvent(new Event('relay')); if (!still) say(tr('Your download is on its way')); };
$$('[data-get]').forEach(a => a.addEventListener('click', () => got(a.closest('.get') || $('.hero .get'))));
keeps.got = () => $$('.get').map(g => g.classList.contains('gone'));
$$('.get').forEach((g, i) => was.got?.[i] && got(g));
const HERE = 'https://roninkray.github.io/pairo/';
$$('[data-share]').forEach(b => { const label = b.textContent; b.onclick = async () => {
  if (navigator.share) try { await navigator.share({ title: 'Pairo', url: HERE }); return; } catch (e) { if (e.name === 'AbortError') return; }
  let ok = false; try { await navigator.clipboard.writeText(HERE); ok = true; } catch {}
  b.textContent = ok ? 'Link copied' : 'roninkray.github.io/pairo'; setTimeout(() => b.textContent = label, ok ? 2200 : 9000);
}; });
still = false; if (swapped) setTimeout(() => document.documentElement.classList.remove('still'), 400);
})();
