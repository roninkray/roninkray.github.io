// Rōnin's main page. No libraries. Every loop stops when its part is off screen, and with "reduce motion" the page stays calm.
(function () {
  'use strict';
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var red = '#D3351A';
  // Hebrew mirrors the page; after a language switch nothing replays and what you did is still there
  var doc = document.documentElement, rtl = doc.dir === 'rtl', swapped = doc.classList.contains('swapped'), kept = (window.LangSwap && window.LangSwap.main) || {};
  function keep(fn) { addEventListener('langswap', function (e) { fn(e.detail.main || (e.detail.main = {})); }); }
  if (swapped) { doc.classList.add('still'); setTimeout(function () { doc.classList.remove('still'); }, 400); }

  // runs fn(time, dt) every frame while el is on screen
  function loop(el, fn) {
    var on = false, id = 0, last = 0;
    function step(t) { if (!on) { id = 0; return; } var dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!el.closest('.covered')) fn(t / 1000, dt); id = requestAnimationFrame(step); }
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !id) { last = performance.now(); id = requestAnimationFrame(step); } }, { rootMargin: '40px' }).observe(el);
  }
  var lite = matchMedia('(max-width: 899px), (pointer: coarse)').matches;
  // a canvas that follows its box, drawn in CSS pixels
  function fit(cv, cap) {
    var o = { w: 0, h: 0, g: cv.getContext('2d') };
    function size() { var d = Math.min(devicePixelRatio || 1, lite ? 1 : cap || 2); o.w = cv.clientWidth; o.h = cv.clientHeight; cv.width = Math.round(o.w * d); cv.height = Math.round(o.h * d); o.g.setTransform(d, 0, 0, d, 0, 0); if (o.redraw) o.redraw(); }
    new ResizeObserver(size).observe(cv); size(); return o;
  }

  /* ---------- the signature: signs itself, again when you press it, and once more by the coffee ---------- */
  if (calm) $('.poster').classList.remove('wait'); else (function () {
    var name = $('.name'), pen = $('#pen'), end = $('.coffee-sign'), ink = $('g', end), poster = $('.poster');
    // a mask with hundreds of animated lines is heavy, so it comes off once the drawing is done
    var masked = $$('[mask]', poster).map(function (el) { return [el, el.getAttribute('mask')]; }), off;
    function rest(ms) { clearTimeout(off); off = setTimeout(function () { masked.forEach(function (m) { m[0].removeAttribute('mask'); }); }, ms); }
    function sign() { poster.classList.add('again'); masked.forEach(function (m) { m[0].setAttribute('mask', m[1]); }); rest(6000); var p = $$('path, .rest', pen).concat($$('.head em path')); p.forEach(function (x) { x.style.animation = 'none'; }); name.getBoundingClientRect(); p.forEach(function (x) { x.style.animation = ''; }); }
    name.addEventListener('click', sign);
    if (swapped) { poster.classList.remove('wait'); rest(0); }
    function ready() { if (document.visibilityState !== 'visible') return; document.removeEventListener('visibilitychange', ready); requestAnimationFrame(function () { poster.classList.remove('wait'); rest(6000); }); }
    function loaded() { document.addEventListener('visibilitychange', ready); ready(); }
    if (!swapped) { if (document.readyState === 'complete') loaded(); else addEventListener('load', loaded); }
    // (the first report only says where you arrived: after a language switch that can be far down, and nothing should replay)
    var away = false, first = true;
    new IntersectionObserver(function (e) { var r = e[e.length - 1].intersectionRatio; if (r === 0) away = true; else if (away && r > .6 && !first) { away = false; sign(); } first = false; }, { threshold: [0, .6] }).observe(name);
    // under the sections that slid over it, the header still counts as "on screen", so also watch how far down you are
    addEventListener('scroll', function () { if (scrollY > innerHeight * 1.2) away = true; else if (away && scrollY < innerHeight * .15) { away = false; sign(); } }, { passive: true });
    if (swapped) return;
    end.style.visibility = 'hidden';
    var io = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return; io.disconnect();
      var m = pen.cloneNode(true); m.id = 'pen2'; end.insertBefore(m, ink); ink.setAttribute('mask', 'url(#pen2)'); end.style.visibility = '';
    }, { threshold: .4 }); io.observe(end);
  })();

  /* ---------- the logo on the face leans a little after the mouse (on phones, after the scroll) ---------- */
  if (!calm && !lite) (function () {
    var poster = $('.poster'), mark = $('.face-mark'), tx = 0, ty = 0, x = 0, y = 0;
    poster.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var f = $('.face').getBoundingClientRect(), k = f.width * .022; tx = clamp((e.clientX - f.left) / f.width - .5, rtl ? -.5 : -1, rtl ? 1 : .5) * k; ty = clamp(e.clientY / innerHeight - .5, -.5, .5) * k; });
    poster.addEventListener('pointerleave', function () { tx = ty = 0; });
    loop(poster, function (t, dt) { var k = 1 - Math.exp(-dt * 6); x += (tx - x) * k; y += (ty - y) * k; mark.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)'; });
  })();

  /* ---------- your brush: deep red over the whole header, and across the photo, so only the drawn face stays clear. On a phone, swipe sideways ---------- */
  if (!calm) (function () {
    var poster = $('.poster'), back = fit($('.paint'), 1.5), wipe = $('.face-wipe'), top = fit(wipe, 1.5), face = $('.face'), pts = [], dirty = false;
    poster.addEventListener('pointermove', function (e) {
      var r = poster.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top }, l = pts[pts.length - 1];
      if (l && !l.gap) { var d = Math.hypot(p.x - l.x, p.y - l.y); if (d < 5) return; if (d > 220) l.gap = true; }
      p.t = performance.now(); p.v = l && !l.gap ? Math.hypot(p.x - l.x, p.y - l.y) / Math.max(8, p.t - l.t) : 0; pts.push(p); if (pts.length > 140) pts.shift();
      if (pts.length > 6) poster.classList.add('used');
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { poster.addEventListener(n, function (e) { if (pts.length && (n !== 'pointerup' || e.pointerType === 'touch')) pts[pts.length - 1].gap = true; }); });
    function paint(g, dx, dy, R, now, life) {
      g.save(); g.translate(dx, dy); g.strokeStyle = '#7E1407'; g.lineCap = 'round';
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i]; if (a.gap) continue;
        var k = Math.max(0, 1 - (now - b.t) / life), w = R * 2 * Math.pow(k, .6) * clamp(1.15 - b.v * .12, .55, 1.1); if (w < .5) continue;
        g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        // dry bristles along the side of a quick stroke
        if (b.v > .7) { var n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; g.lineWidth = Math.max(1, w * .05); for (var j = -1; j < 2; j += 2) { var o = w * (.58 + .06 * Math.sin(i * 1.7)) * j; g.beginPath(); g.moveTo(a.x + Math.cos(n) * o, a.y + Math.sin(n) * o); g.lineTo(b.x + Math.cos(n) * o, b.y + Math.sin(n) * o); g.stroke(); } }
      }
      g.restore();
    }
    loop(poster, function () {
      var now = performance.now(), life = 1500;
      while (pts.length && now - pts[0].t > life) pts.shift();
      if (!pts.length && !dirty) return;
      dirty = pts.length > 0;
      var P = poster.getBoundingClientRect(), W = wipe.getBoundingClientRect(), s = W.width / (top.w || 1), R = clamp(face.offsetWidth * .085, 30, 62);
      back.g.clearRect(0, 0, back.w, back.h); top.g.clearRect(0, 0, top.w, top.h);
      paint(back.g, 0, 0, R, now, life);
      paint(top.g, (P.left - W.left) / s, (P.top - W.top) / s, R, now, life);
    });
  })();

  /* ---------- the logos in the poster: loose things that fall, roll and get pushed around by the mouse ---------- */
  (function () {
    var box = $('.toys'), poster = $('.poster'); if (!box) return;
    var shelf = matchMedia('(max-width: 899px)').matches;
    var items = $$('li', box), B = [], W, N, H, R, TOP, floorPad, phone, hint, last;
    if (calm || shelf) return;
    function measure() {
      phone = innerWidth < 900; if (phone) return; box.classList.add('loose');
      var r = box.getBoundingClientRect(), f = $('.face').getBoundingClientRect(), m = $('.more').getBoundingClientRect(), p = poster.getBoundingClientRect();
      W = r.width; H = r.height; floorPad = 52;
      // their size still comes from the room beside the photo, so they don't grow now that they have the whole header
      N = rtl ? p.right - Math.max(f.right, m.right + 8) : Math.min(f.left, m.left - 8) - p.left;
      R = clamp(Math.min(N * .15, H * .155), 54, 128) / 2; box.style.setProperty('--toy', R * 2 + 'px');
      TOP = R * 1.4;   // a turning square reaches further than its half
      hint = { x: rtl ? r.right - (m.left + m.width / 2) : m.left + m.width / 2 - r.left, y: m.top + m.height / 2 - r.top, r: m.width / 2 };
    }
    function side(x) { var r = box.getBoundingClientRect(); return rtl ? r.right - x : x - r.left; }
    function put(b) { b.el.style.transform = 'translate(' + ((rtl ? W - b.x : b.x) - R).toFixed(1) + 'px,' + (b.y - R).toFixed(1) + 'px) rotate(' + (rtl ? -b.a : b.a).toFixed(3) + 'rad)'; }
    measure();
    items.forEach(function (li, i) {
      var b = { el: li, x: N * (.16 + i * .165), y: -R * 2 - i * 46 - 60, vx: (i % 2 ? 40 : -30), vy: 0, a: (i * 37 % 50 - 25) / 57, w: 0, inside: false }; B.push(b);
      $('a', li).addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    // no button needed: a moving mouse sweeps them along. A slow one leaves them be, so they can still be clicked
    poster.addEventListener('pointermove', function (e) {
      if (phone) return;
      var r = box.getBoundingClientRect(), p = { x: side(e.clientX), y: e.clientY - r.top, t: e.timeStamp }, o = last; last = p;
      if (!o || p.t - o.t > 120) return;
      var dt = Math.max(8, p.t - o.t) / 1000, sx = p.x - o.x, sy = p.y - o.y, len = Math.hypot(sx, sy), speed = len / dt; if (speed < 220) return;
      var k = Math.min(1, 1600 / speed) * clamp((speed - 220) / 400, .25, 1);
      B.forEach(function (b) {
        // nearest point of the path just travelled, so a fast mouse doesn't jump over one
        var u = clamp(((b.x - o.x) * sx + (b.y - o.y) * sy) / (len * len), 0, 1), dx = b.x - o.x - sx * u, dy = b.y - o.y - sy * u, d = Math.hypot(dx, dy) || 1;
        if (d > R + 6) return;
        b.vx = sx / dt * k * .8 + dx / d * speed * k * .35; b.vy = sy / dt * k * .8 + dy / d * speed * k * .35 - speed * k * .3;
        b.vy = Math.max(b.vy, -Math.sqrt(4600 * Math.max(0, b.y - TOP))); b.w = b.vx / R * .5;
      });
    });
    poster.addEventListener('pointerleave', function () { last = null; });
    new ResizeObserver(measure).observe(poster);
    // already fallen: where they were, or in a row on the floor
    if (swapped) B.forEach(function (b, i) { var k = (kept.toys || [])[i] || [.16 + i * .165, 0]; b.x = clamp(k[0] * W, R + 14, W - R - 14); b.y = H - R - floorPad; b.vx = 0; b.a = k[1]; b.inside = true; put(b); });
    keep(function (s) { if (!phone) s.toys = B.map(function (b) { return [b.x / W, b.a]; }); });
    var started = swapped; if (!started) setTimeout(function () { started = true; }, phone ? 300 : 3900);
    loop(poster, function (t, dt) {
      if (!started) { B.forEach(function (b) { b.el.style.transform = 'translate(-500px,-500px)'; }); return; }
      var n = 3, h = dt / n;
      for (var s = 0; s < n; s++) {
        B.forEach(function (b) {
          b.vy += 2300 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h;
          var g = H - R - floorPad;
          if (b.y > g) { b.y = g; b.vy = b.vy > 90 ? -b.vy * .36 : 0; b.vx *= 1 - 2.2 * h; b.w += (b.vx / R - b.w) * .2; var rest = Math.round(b.a / TAU) * TAU; if (Math.abs(b.vx) < 60) { b.a += (rest - b.a) * 6 * h; b.w *= 1 - 8 * h; b.vx *= 1 - 6 * h; } }
          // the header's top is a ceiling (they start above it, so only once they're in)
          if (b.y >= TOP) b.inside = true; else if (b.inside) { b.y = TOP; b.vy = Math.abs(b.vy) * .4; }
          // and the scroll hint is solid, so none hides behind it
          var hx = b.x - hint.x, hy = b.y - hint.y, hd = Math.hypot(hx, hy) || 1, over = hint.r + R - hd;
          if (over > 0) { hx /= hd; hy /= hd; b.x += hx * over; b.y += hy * over; var into = b.vx * hx + b.vy * hy; if (into < 0) { b.vx -= hx * into * 1.4; b.vy -= hy * into * 1.4; } }
          if (b.x < R + 14) { b.x = R + 14; b.vx = Math.abs(b.vx) * .5; } if (b.x > W - R - 14) { b.x = W - R - 14; b.vx = -Math.abs(b.vx) * .5; }
        });
        for (var i = 0; i < B.length; i++) for (var j = i + 1; j < B.length; j++) {
          var p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = R * 2.1 - d; if (m <= 0) continue;
          dx /= d; dy /= d; p.x -= dx * m * .5; p.y -= dy * m * .5; q.x += dx * m * .5; q.y += dy * m * .5;
          var v = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy; if (v < 0) { v *= .72; p.vx += dx * v; p.vy += dy * v; q.vx -= dx * v; q.vy -= dy * v; }
        }
        B.forEach(function (b) { b.x = clamp(b.x, R, W - R); if (b.inside && b.y < TOP) b.y = TOP; });
      }
      B.forEach(put);
    });
  })();

  /* ---------- between the parts: the next one grows to full width as it arrives, the old one steps back and dims ---------- */
  if (!calm) (function () {
    var scenes = $$('.scene'), list = [$('.poster')].concat(scenes, [$('.coffee')]), marks = [null].concat(scenes.map(function (s) { return s.previousElementSibling; }), [null]);
    var stick = matchMedia('(min-width: 900px) and (min-height: 560px)'), phone = matchMedia('(max-width: 899px)'), tick = 0;
    // on a phone each part needs its own height to know where to hold
    var size = new ResizeObserver(function (all) { all.forEach(function (x) { x.target.style.setProperty('--h', x.target.offsetHeight + 'px'); x.target.classList.add('pin'); }); ask(); });
    list.slice(0, -1).forEach(function (el) { size.observe(el); });
    function draw() {
      tick = 0; var vh = innerHeight;
      var p = list.map(function (el, i) { return i ? clamp(1 - (marks[i] || el).getBoundingClientRect().top / vh, 0, 1) : 1; });
      list.forEach(function (el, i) {
        var e = 1 - Math.pow(1 - p[i], 2), side = (1 - e) * 9, round = (1 - e) * 70;
        el.style.clipPath = !lite && i && p[i] > 0 && p[i] < 1 ? 'inset(0 ' + side.toFixed(2) + '% 0 ' + side.toFixed(2) + '% round ' + round.toFixed(1) + 'px ' + round.toFixed(1) + 'px 0 0)' : '';
        if (p[i] > 0) el.style.setProperty('--in', e.toFixed(3));
        var hold = stick.matches || phone.matches, out = hold && i < list.length - 1 ? p[i + 1] : 0;
        el.classList.toggle('covered', out >= 1);
        if (lite) el.style.visibility = out >= 1 ? 'hidden' : '';
        // phones: the arriving part grows with a plain scale (clip-path on a whole screen is heavy there)
        var grow = lite && i && p[i] > 0 && p[i] < 1 && !(out > 0);
        el.style.transformOrigin = grow ? '50% 0' : '';
        el.style.transform = out > 0 && out < 1 ? 'scale(' + (1 - out * .1).toFixed(4) + ')' : grow ? 'scale(' + (1 - (1 - e) * .18).toFixed(4) + ')' : '';
        el.style.borderRadius = out > 0 && out < 1 ? (out * 48).toFixed(1) + 'px' : grow ? round.toFixed(1) + 'px ' + round.toFixed(1) + 'px 0 0' : '';
        el.style.setProperty('--out', out < 1 ? out.toFixed(3) : '0');
        if (i < list.length - 1) el.style.opacity = out >= 1 ? '0' : '';
      });
    }
    function ask() { if (!tick) tick = requestAnimationFrame(draw); }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
  })();

  /* ---------- the rail: every part of the page ---------- */
  (function () {
    var rail = $('.rail'), links = $$('.rail a:not(.rail-me)'), marks = $$('.at, #coffee, #meet, #work'), tick = 0, small = matchMedia('(max-width: 899px)');
    function see() {
      tick = 0; var mid = innerHeight * .5, now = null;
      marks.forEach(function (m) { if (m.getBoundingClientRect().top < mid) now = m.id; });
      var on = !!now || small.matches; rail.classList.toggle('on', on); rail.inert = !on;
      links.forEach(function (a) { var h = a.hash === '#' + now; a.classList.toggle('here', h); if (h) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(see); }, { passive: true }); addEventListener('resize', see); see();
  })();

  /* ---------- DUSK: shake, and the popup flies out of the pointer ---------- */
  (function () {
    var s = $('.s-dusk'), desk = $('.desk'), open = false, dir = 0, turns = [], lx = 0, off;
    function show(x, y) {
      var r = desk.getBoundingClientRect(), w = $('.pop').offsetWidth / 2;
      if (x != null) { desk.style.setProperty('--x', clamp(x - r.left, w + (rtl && innerWidth >= 900 ? 80 : 16), r.width - w - (rtl || innerWidth < 900 ? 16 : 80)) + 'px'); desk.style.setProperty('--y', clamp(y - r.top, 206, r.height - 200) + 'px'); }
      desk.classList.add('open'); open = true; clearTimeout(off); off = setTimeout(hide, 6500);
    }
    function hide() { desk.classList.remove('open'); open = false; }
    s.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var dx = e.clientX - lx; lx = e.clientX; if (Math.abs(dx) < 4) return;
      var d = dx > 0 ? 1 : -1, now = e.timeStamp; if (d !== dir) { dir = d; turns.push(now); } turns = turns.filter(function (t) { return now - t < 650; });
      if (turns.length >= 4 && !open) { turns = []; show(e.clientX, e.clientY); }
    });
    desk.addEventListener('click', function (e) { if (open) hide(); else show(e.detail ? e.clientX : null, e.clientY); });
  })();

  /* ---------- Pairo: throw the photo across ---------- */
  (function () {
    var hop = $('.hop'), snap = $('.snap'), path = $('#arcp'), say = $('.hop-say'), len = path.getTotalLength(), side = kept.photo || 0, flown = 'photo' in kept, pos = { x: 0, y: 0 }, drag = null, moved = 0, busy = false;
    if (flown) say.textContent = side ? 'On your PC, ready to paste. Now send it back' : 'And back on the phone';
    keep(function (s) { if (flown) s.photo = side; });
    function home(i) { var h = hop.getBoundingClientRect(), r = $(i ? '.pc .slot' : '.ph .slot').getBoundingClientRect(), s = snap.offsetWidth; return { x: r.left - h.left + r.width / 2 - s / 2, y: r.top - h.top + r.height / 2 - s / 2 }; }
    function put(p, extra) { pos = p; snap.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)' + (extra || ''); }
    function fly(to) {
      busy = true; var a = { x: pos.x, y: pos.y }, b = home(to), cross = to !== side, t0 = performance.now(), T = calm ? 1 : cross ? 720 : 260, k = hop.offsetWidth / 800, half = snap.offsetWidth / 2;
      (function step(now) {
        var u = clamp((now - t0) / T, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e;
        if (cross) { var p = path.getPointAtLength(len * (side ? 1 - e : e)), m = Math.sin(e * Math.PI); x += (p.x * k - half - x) * m; y += (p.y * k - half - y) * m; }
        put({ x: x, y: y }, cross ? ' rotate(' + ((to ? 1 : -1) * Math.sin(e * Math.PI) * 14).toFixed(1) + 'deg)' : '');
        if (u < 1) requestAnimationFrame(step); else { busy = false; if (cross) { side = to; flown = true; say.textContent = side ? 'On your PC, ready to paste. Now send it back' : 'And back on the phone'; } }
      })(t0);
    }
    snap.addEventListener('pointerdown', function (e) { if (busy || e.button) return; snap.setPointerCapture(e.pointerId); drag = { x: e.clientX - pos.x, y: e.clientY - pos.y, sx: e.clientX, vx: 0, lx: e.clientX, t: e.timeStamp }; moved = 0; });
    snap.addEventListener('pointermove', function (e) { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientX - drag.sx)); drag.vx = (e.clientX - drag.lx) / Math.max(8, e.timeStamp - drag.t); drag.lx = e.clientX; drag.t = e.timeStamp; put({ x: e.clientX - drag.x, y: e.clientY - drag.y }); });
    function up() { if (!drag) return; var vx = drag.vx, mid = pos.x + snap.offsetWidth / 2 > hop.offsetWidth * .4 ? 1 : 0; drag = null; if (moved < 6) return; fly(Math.abs(vx) > .5 ? (vx > 0 ? 1 : 0) : mid); }
    snap.addEventListener('pointerup', up); snap.addEventListener('pointercancel', up);
    snap.addEventListener('click', function () { if (!busy && moved < 6) fly(side ? 0 : 1); moved = 0; });
    new ResizeObserver(function () { if (!drag && !busy) put(home(side)); }).observe(hop);
  })();

  /* ---------- UNTZ: hold the logo, the floor answers. The sound is made here, only while you hold ---------- */
  (function () {
    var s = $('.s-untz'), cv = $('.floor'), c = fit(cv, 1.5), btn = $('.kick'), ac, timer, next = 0, step = 0, hits = [], k = 0, held = false, px = .5, bpm = 145;
    function kick(t) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + .09); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(ac.out); o.start(t); o.stop(t + .32); hits.push(t); }
    function bass(t, n) { var o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 49 * Math.pow(2, n / 12); f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(240 + px * 1500, t); f.frequency.exponentialRampToValueAtTime(110, t + .1); g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); o.connect(f).connect(g).connect(ac.out); o.start(t); o.stop(t + .12); }
    function plan() { while (next < ac.currentTime + .12) { if (step % 4 === 0) kick(next); else bass(next, [0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, -2, -2][step % 16]); next += 60 / bpm / 4; step++; } }
    function audio() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.out = ac.createGain(); ac.out.gain.value = .5; ac.out.connect(ac.destination); } ac.resume(); }
    function start() {
      if (held) return; held = true;
      try { audio(); ac.out.gain.cancelScheduledValues(0); ac.out.gain.value = .5; next = ac.currentTime + .03; step = 0; hits = []; plan(); timer = setInterval(plan, 30); } catch (e) { ac = null; }
    }
    function stop() { clearTimeout(wait); if (!held) return; held = false; clearInterval(timer); if (ac) { ac.out.gain.setTargetAtTime(0, ac.currentTime, .03); hits = []; } }
    // phones: wait a moment, so a scroll that starts on the logo stays silent, and unlock sound on the first tap anywhere (they only allow it as a finger lifts)
    var wait = 0; btn.addEventListener('pointerdown', function (e) { if (e.button) return; if (e.pointerType === 'touch') { clearTimeout(wait); wait = setTimeout(start, 130); return; } try { btn.setPointerCapture(e.pointerId); } catch (x) {} start(); });
    document.addEventListener('pointerup', function unlock(e) { if (e.pointerType !== 'touch') return; document.removeEventListener('pointerup', unlock); try { audio(); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (n) { btn.addEventListener(n, stop); });
    btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }); btn.addEventListener('keyup', stop); btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('visibilitychange', stop);
    s.addEventListener('pointermove', function (e) { px = e.clientX / innerWidth; });
    var eq = [], mx = .5;
    loop(s, function (t, dt) {
      if (ac && held) while (hits.length && hits[0] <= ac.currentTime) { hits.shift(); k = 1; }
      k *= Math.pow(.0025, dt); btn.style.setProperty('--k', (calm ? 0 : k).toFixed(3)); mx += (px - mx) * Math.min(1, dt * 6);
      var g = c.g, n = Math.round(c.w / 17), w = c.w / n; g.clearRect(0, 0, c.w, c.h);
      for (var i = 0; i < n; i++) {
        var u = i / n, near = Math.exp(-Math.pow((u - mx) * 7, 2)), q = calm ? .3 : .5 + .5 * Math.sin(i * 1.9 + t * (2 + i % 5 * .55)) * Math.sin(i * .37 - t * 1.3);
        var v = (.035 + .05 * q + near * (.12 + .1 * q)) * (held ? 1.5 : 1) + k * (.16 + .3 * q * (1 - Math.abs(u - .5)));
        eq[i] = (eq[i] || 0) + (v - (eq[i] || 0)) * Math.min(1, dt * 16); var h = eq[i] * (c.w < 900 ? 320 : c.h);
        g.fillStyle = 'rgba(47,230,217,' + (.2 + near * .5 + k * .4).toFixed(2) + ')';
        for (var y = 0; y < h; y += 9) g.fillRect(i * w + 2, c.h - y - 7, w - 5, 6);
      }
    });
  })();

  /* ---------- WISP: smoke that bends around you ---------- */
  (function () {
    var s = $('.s-wisp'), c = fit($('.smoke'), 1.25), bowl = $('.bowl'), P = [], mx = -999, my = -999, mvx = 0, lx = 0, spr = document.createElement('canvas'), acc = 0;
    var tint = ['#8B78FF', '#C8A8FF', '#FFC4DF'], sprites = tint.map(function (col) { var q = document.createElement('canvas'); q.width = q.height = 128; var g = q.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col + '17'); r.addColorStop(.45, col + '09'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return q; });
    s.addEventListener('pointermove', function (e) { var r = s.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; mvx = mvx * .7 + (e.clientX - lx) * .3; lx = e.clientX; }); s.addEventListener('pointerleave', function () { mx = my = -999; });
    function tick(t, dt) {
      var b = bowl.getBoundingClientRect(), r = s.getBoundingClientRect(), ox = b.left - r.left + b.width / 2, oy = b.top - r.top + 4, sc = clamp(b.width / 230, .6, 1.2);
      acc += dt * 110; while (acc > 1) { acc--; var st = P.length % 2; P.push({ x: ox + (Math.random() - .5) * b.width * .1, y: oy, a: 0, l: 5 + Math.random() * 2, z: 8 * sc, s: st, vx: 0, c: 0 }); }
      mvx *= .92; var g = c.g; g.clearRect(0, 0, c.w, c.h); g.globalCompositeOperation = 'lighter';
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.a += dt; if (p.a > p.l || p.y < -150) { P.splice(i, 1); continue; }
        var h = (oy - p.y) / c.h, ph = p.s ? 1 : -1;
        var flow = Math.sin(p.y * .0105 / sc + t * .9 + (p.s ? .6 : 0)) * (34 + h * 90) * sc + Math.sin(p.y * .023 - t * 1.4) * 20 * ph + ph * (9 + h * 46);
        var dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 190) { var f = 1 - d / 190; p.vx += (dx / (d || 1) * 420 + mvx * 60) * f * f * dt * 4; }
        p.vx *= 1 - 1.6 * dt; p.x += (flow + p.vx) * dt; p.y -= (105 + h * 40) * sc * dt;
        var z = (p.z + p.a * 17 * sc) * 2, al = Math.min(1, p.a * 3) * Math.pow(1 - p.a / p.l, 1.3);
        g.globalAlpha = al; g.drawImage(sprites[h < .25 ? 0 : h < .6 ? 1 : 2], p.x - z / 2, p.y - z / 2, z, z);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    if (calm) { c.redraw = function () { P = []; for (var i = 0; i < 240; i++) tick(i / 40, .025); }; c.redraw(); } else { for (var i = 0; i < 160; i++) tick(i / 40, .025); loop(s, tick); }
  })();

  /* ---------- Homemade TV: four channels that go on without you ---------- */
  (function () {
    var s = $('.s-tv'), cv = $('.tube canvas'), g = cv.getContext('2d'), W = 480, H = 360, knob = $('.knob'), label = $('.ch'), ch = 1, turn = 0, snow = 0, dragA = null, spun = 0;
    var noise = document.createElement('canvas'); noise.width = 160; noise.height = 120; var ng = noise.getContext('2d'), id = ng.createImageData(160, 120);
    function eye(x, y, r, lx, ly) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#15100E'; g.beginPath(); g.arc(x + lx * r * .4, y + ly * r * .4, r * .48, 0, TAU); g.fill(); }
    var shows = {
      1: function (t) { // a snail delivers the post, slowly
        g.fillStyle = '#7CC6D6'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(380, 84, 34, 0, TAU); g.fill();
        g.fillStyle = '#4E9B6B'; for (var i = -1; i < 4; i++) { g.beginPath(); g.arc(i * 190 - (t * 14 % 190), 330, 130, Math.PI, 0); g.fill(); } g.fillStyle = '#2F6B4A'; g.fillRect(0, 282, W, 80);
        for (i = 0; i < 4; i++) { var px = W - ((t * 38 + i * 190) % 760) + 60; g.fillStyle = '#F3EDE1'; g.fillRect(px, 222, 7, 62); g.fillStyle = '#D3351A'; g.fillRect(px - 16, 208, 40, 24); }
        var q = Math.sin(t * 3.4) * 7; g.fillStyle = '#F2C48D'; g.beginPath(); g.ellipse(232, 284, 96 + q, 17, 0, 0, TAU); g.fill(); g.lineWidth = 17; g.lineCap = 'round'; g.strokeStyle = '#F2C48D'; g.beginPath(); g.moveTo(306 + q, 280); g.lineTo(318 + q, 222); g.stroke();
        g.lineWidth = 6; g.beginPath(); g.moveTo(314 + q, 222); g.lineTo(304 + q, 190); g.moveTo(322 + q, 222); g.lineTo(334 + q, 192); g.stroke(); eye(304 + q, 186, 11, 1, 0); eye(335 + q, 188, 11, 1, 0);
        g.fillStyle = '#B4532A'; g.beginPath(); g.arc(212, 232, 57, 0, TAU); g.fill(); g.strokeStyle = '#7A3216'; g.lineWidth = 7; g.beginPath(); for (var a = 0; a < 15; a += .2) g.lineTo(212 + Math.cos(a) * a * 3.1, 232 + Math.sin(a) * a * 3.1); g.stroke();
        g.fillStyle = '#FBF6EA'; g.save(); g.translate(196, 168); g.rotate(-.12 + Math.sin(t * 3.4) * .04); g.fillRect(-26, -16, 56, 36); g.strokeStyle = '#B9AE97'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, -16); g.lineTo(2, 6); g.lineTo(30, -16); g.stroke(); g.restore();
      },
      2: function (t) { // two socks in a washing machine
        g.fillStyle = '#F0A53A'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFF7E8'; g.fillRect(90, 34, 300, 330); g.fillStyle = '#D8CDB8'; g.fillRect(90, 34, 300, 46); g.fillStyle = '#D3351A'; g.beginPath(); g.arc(356, 57, 11, 0, TAU); g.fill();
        g.fillStyle = '#8FA3AE'; g.beginPath(); g.arc(240, 220, 122, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(240, 220, 102, 0, TAU); g.clip(); g.fillStyle = '#1C4E6B'; g.fillRect(120, 100, 240, 240); g.fillStyle = '#3F8FB5'; g.beginPath(); g.moveTo(120, 340); for (var x = 120; x <= 360; x += 8) g.lineTo(x, 236 + Math.sin(x * .05 + t * 5) * 9); g.lineTo(360, 340); g.fill();
        [['#D3351A', 0], ['#FFD75E', Math.PI]].forEach(function (k) { var a = t * 1.7 + k[1] + Math.sin(t * 1.7) * .4; g.save(); g.translate(240 + Math.cos(a) * 52, 222 + Math.sin(a) * 52); g.rotate(a + 1.2); g.strokeStyle = k[0]; g.lineWidth = 32; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 18); g.lineTo(24, 24); g.stroke(); eye(-7, -18, 7, Math.cos(-a), Math.sin(-a)); eye(9, -18, 7, Math.cos(-a), Math.sin(-a)); g.restore(); }); g.restore();
      },
      3: function (t) { // a goldfish reads the weather
        g.fillStyle = '#24306B'; g.fillRect(0, 0, W, H); g.fillStyle = '#3C4C9A'; g.beginPath(); g.ellipse(120, 150, 90, 64, .3, 0, TAU); g.ellipse(210, 232, 62, 44, -.4, 0, TAU); g.fill();
        for (var i = 0; i < 9; i++) { g.strokeStyle = '#9FD8FF'; g.lineWidth = 4; g.lineCap = 'round'; var y = 170 + ((t * 120 + i * 41) % 120); g.beginPath(); g.moveTo(66 + i * 15, y); g.lineTo(60 + i * 15, y + 15); g.stroke(); } g.fillStyle = '#E8EEFF'; g.beginPath(); g.arc(90, 140, 26, 0, TAU); g.arc(124, 126, 36, 0, TAU); g.arc(162, 142, 25, 0, TAU); g.fill();
        g.fillStyle = 'rgba(190,226,255,.24)'; g.beginPath(); g.arc(356, 196, 92, 0, TAU); g.fill(); var b = Math.sin(t * 2) * 6; g.fillStyle = '#FF8A3D'; g.beginPath(); g.ellipse(352, 200 + b, 46, 32, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(392, 200 + b); g.lineTo(424, 176 + b + Math.sin(t * 9) * 8); g.lineTo(424, 226 + b - Math.sin(t * 9) * 8); g.fill(); eye(330, 192 + b, 11, -1, -.2); g.fillStyle = '#8E2F10'; g.beginPath(); g.ellipse(310, 212 + b, 5, 3 + Math.abs(Math.sin(t * 8)) * 6, 0, 0, TAU); g.fill(); g.fillStyle = '#D3351A'; g.beginPath(); g.moveTo(340, 232 + b); g.lineTo(328, 246 + b); g.lineTo(352, 246 + b); g.fill();
        g.fillStyle = '#FFD75E'; g.fillRect(0, 304, W, 56); g.fillStyle = '#15100E'; g.font = '700 25px Madefor, sans-serif'; var m = 'Wet again tomorrow, says our fish.     And on Thursday: wet.     ', w = g.measureText(m).width, x = -(t * 70 % w); g.fillText(m, x, 341); g.fillText(m, x + w, 341);
      },
      4: function (t) { // the station's own clock
        var q = g.createLinearGradient(0, H, W, 0); q.addColorStop(0, '#FF3D7F'); q.addColorStop(1, '#FFB21A'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save(); g.translate(240, 180); g.rotate(t * .5); g.strokeStyle = '#fff'; g.lineCap = 'round'; for (var i = 0; i < 60; i++) { g.lineWidth = 27 - i * .22; g.beginPath(); g.arc(0, 0, 100, .5 + i * .088, .5 + (i + 1.2) * .088); g.stroke(); } g.restore();
        g.fillStyle = '#fff'; g.save(); g.translate(240, 184); g.scale(1 + Math.sin(t * 3) * .05, 1 + Math.sin(t * 3) * .05); g.beginPath(); for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 55; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
      }
    };
    if (kept.tv) { ch = kept.tv[0]; turn = kept.tv[1]; label.textContent = ch; knob.style.setProperty('--r', turn + 'deg'); }
    keep(function (s) { s.tv = [ch, turn]; });
    function go(d) { ch = (ch - 1 + d + 4) % 4 + 1; turn += d * 40; snow = calm ? 0 : .34; label.textContent = ch; knob.style.setProperty('--r', turn + 'deg'); if (calm) draw(20); }
    function draw(t) {
      if (snow > 0) { for (var i = 0; i < id.data.length; i += 4) { var v = Math.random() * 235; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } ng.putImageData(id, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(noise, 0, 0, W, H); return; }
      shows[ch](t);
    }
    knob.addEventListener('click', function () { if (spun) { spun = 0; return; } go(1); });
    function ang(e) { var r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }
    knob.addEventListener('pointerdown', function (e) { knob.setPointerCapture(e.pointerId); dragA = ang(e); spun = 0; });
    knob.addEventListener('pointermove', function (e) { if (dragA == null) return; var a = ang(e), d = Math.atan2(Math.sin(a - dragA), Math.cos(a - dragA)); if (Math.abs(d) > .62) { go(d > 0 ? 1 : -1); dragA = a; spun = 1; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { knob.addEventListener(n, function () { dragA = null; }); });
    knob.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
    if (calm) draw(20); else loop(s, function (t, dt) { snow -= dt; draw(Date.now() / 1000 % 36000); });
  })();

  var meet = $('.meet');
  if (kept.lit) meet.classList.add('seen', 'in');
  keep(function (s) { s.lit = meet.classList.contains('in'); });
  if (!calm) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { meet.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' }).observe(meet);

  /* ---------- back to the top, and the scroll hint ---------- */
  (function () {
    var up = $('.up'), poster = $('.poster'), turn = $('.sticker .turn');
    var last = scrollY, back = false, small = matchMedia('(max-width: 899px)');
    function see() { var y = scrollY, end = y + innerHeight > document.documentElement.scrollHeight - 80; if (Math.abs(y - last) > 4) { back = y < last; last = y; } up.classList.toggle('on', y > innerHeight * .7 && (!small.matches || back || end)); var wide = innerWidth >= 900; poster.classList.toggle('gone', y > (wide ? 90 : innerHeight * .45)); if (!calm && !small.matches && y < innerHeight) turn.style.rotate = (y * 1.6) + 'deg'; }
    addEventListener('scroll', see, { passive: true }); addEventListener('resize', see); see();
  })();

  /* ---------- the suggestion box. With a Web3Forms key it sends from the page; without one it offers Gmail, the mail app or copy ---------- */
  (function () {
    var KEY = 'b01787ca-9dbd-420f-a6bc-d9cf950363cb';   // free key from web3forms.com, sent to RoninKray@Gmail.com. It is meant to be public.
    var form = $('form.idea'); if (!form) return;
    var area = $('textarea', form), mail = $('.reply input', form), note = $('.note', form), ways = $('.ways', form), drop = $('.drop', form), to = 'RoninKray@Gmail.com';
    function kind() { return $('input:checked', form).value; }
    function subject() { return kind() === 'Inquiry' ? 'Inquiry' : 'Suggestion: a new ' + kind().toLowerCase(); }
    function fall() { form.classList.remove('dropping'); void form.offsetWidth; if (!calm) form.classList.add('dropping'); }
    function links() {
      var text = area.value.trim(), q = encodeURIComponent;
      $('.gmail', ways).href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + to + '&su=' + q(subject()) + '&body=' + q(text);
      $('.by-mail', ways).href = 'mailto:' + to + '?subject=' + q(subject()) + '&body=' + q(text);
    }
    function offer(say) { links(); ways.hidden = false; note.textContent = say; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = area.value.trim();
      if (!text) { note.textContent = 'Write something on the slip first.'; area.focus(); return; }
      var from = mail.value.trim();
      if (from ? !mail.checkValidity() : kind() === 'Inquiry') { note.textContent = from ? 'That email doesn’t look right.' : 'Add your email, so I can answer.'; mail.focus(); return; }
      if (!KEY) { offer('Almost in. How would you like to send it?'); return; }
      drop.disabled = true; note.textContent = 'Sending...';
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: KEY, subject: subject(), message: text, from_name: 'Suggestion box', email: from || undefined }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (!d.success) throw 0; fall(); ways.hidden = true; note.textContent = 'It’s in the box. Thank you!'; setTimeout(function () { area.value = ''; mail.value = ''; }, 700); })
        .catch(function () { offer('That didn’t go through. Send it one of these ways:'); })
        .then(function () { drop.disabled = false; });
    });
    ways.addEventListener('click', function (e) { if (e.target.closest('a')) { links(); fall(); note.textContent = 'Press send there, and it’s in.'; } });
    $('.copy', ways).addEventListener('click', function () {
      var all = 'To: ' + to + '\nSubject: ' + subject() + '\n\n' + area.value.trim();
      navigator.clipboard.writeText(all).then(function () { note.textContent = 'Copied. Paste it in any message to ' + to + '.'; }, function () { note.textContent = 'Couldn’t copy. The address is ' + to + '.'; });
    });
    form.addEventListener('change', function () {
      var ask = kind() === 'Inquiry';
      $('legend', form).textContent = ask ? 'What would you like to ask?' : 'What should I make next?';
      area.placeholder = ask ? 'Hi Rōnin, I wanted to ask...' : 'I wish there was a thing that...';
      if (!ways.hidden) links();
    });
    area.addEventListener('input', function () { if (!ways.hidden) links(); });
    keep(function (s) { s.idea = [kind(), area.value, mail.value]; });
    if (kept.idea) { $$('input[name=kind]', form).forEach(function (i) { i.checked = i.value === kept.idea[0]; }); area.value = kept.idea[1]; mail.value = kept.idea[2]; form.dispatchEvent(new Event('change')); }
  })();

  /* ---------- the desk and the easter eggs ---------- */
  (function () {
    var meet = $('.meet'), poster = $('.poster'), bench = $('.bench'), neon = $('.neon');
    var at = kept.bench == null ? .46 : kept.bench;
    function centre() { bench.scrollLeft = (bench.scrollWidth - bench.clientWidth) * at; }
    keep(function (s) { var w = bench.scrollWidth - bench.clientWidth; if (w > 0) s.bench = bench.scrollLeft / w; s.night = meet.classList.contains('night'); });
    if (kept.night) { meet.classList.add('night'); neon.setAttribute('aria-pressed', true); }
    centre(); addEventListener('load', centre);
    var tag = $('.tag'), top = $('.bench-top');
    $$('.glows a').forEach(function (a) {
      function show() { var r = a.getBoundingClientRect(), o = top.getBoundingClientRect(); tag.textContent = a.getAttribute('aria-label'); tag.style.left = clamp(r.left + r.width / 2 - o.left, 80, o.width - 80) + 'px'; tag.style.top = Math.max(34, r.top - o.top - 8) + 'px'; tag.classList.add('on'); }
      function hide() { tag.classList.remove('on'); }
      a.addEventListener('pointerenter', show); a.addEventListener('focus', show); a.addEventListener('pointerleave', hide); a.addEventListener('blur', hide);
    });
    neon.addEventListener('click', function () { var on = meet.classList.toggle('night'); neon.setAttribute('aria-pressed', on); });
    var apps = [['untz', 'https://untz.co.il/'], ['pairo', 'pairo/'], ['dusk', 'dusk/'], ['wisp', 'wisp/'], ['tv', 'tv/']];
    // 1. shake the mouse over the header, like DUSK: a ring of the apps opens under it
    var turns = [], last = 0, dir = 0, ring = null, timer;
    function shut() { if (ring) { ring.remove(); ring = null; } }
    poster.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var dx = e.clientX - last; last = e.clientX;
      if (Math.abs(dx) < 14 || Math.abs(dx) > 400) return;
      var d = dx > 0 ? 1 : -1, now = Date.now(); if (d === dir) return; dir = d;
      turns.push(now); while (turns.length && now - turns[0] > 700) turns.shift();
      if (turns.length < 5 || ring) return;
      ring = document.createElement('div'); ring.className = 'ring-egg';
      ring.style.left = clamp(e.clientX, 110, innerWidth - 110) + 'px'; ring.style.top = clamp(e.clientY, 110, innerHeight - 110) + 'px';
      apps.forEach(function (a, i) {
        var l = document.createElement('a'), g = -Math.PI / 2 + i * Math.PI * 2 / apps.length;
        l.href = a[1]; l.style.setProperty('--dx', Math.cos(g) * 82 + 'px'); l.style.setProperty('--dy', Math.sin(g) * 82 + 'px'); l.style.animationDelay = i * 45 + 'ms';
        l.innerHTML = '<img alt="' + a[0] + '" src="assets/icon-' + a[0] + '.png">'; ring.appendChild(l);
      });
      document.body.appendChild(ring); clearTimeout(timer); timer = setTimeout(shut, 6000); turns = [];
    });
    addEventListener('scroll', shut, { passive: true }); addEventListener('click', shut);
    // 2. type a word
    var typed = '';
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1 || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      typed = (typed + e.key.toLowerCase()).slice(-5);
      if (/untz$/.test(typed) && !calm) { poster.classList.remove('rave'); void poster.offsetWidth; poster.classList.add('rave'); }
      if (/dusk$/.test(typed)) { poster.classList.add('dusky'); setTimeout(function () { poster.classList.remove('dusky'); }, 8000); }
      if (/ronin$/.test(typed)) boss();
    });
    // 3. the owner's: the little mark in the footer, five times (or type ronin)
    var taps = 0, wait, mark = $('.rf-me');
    function boss() {
      if ($('.boss')) return;
      var b = document.createElement('p'); b.className = 'boss'; b.setAttribute('role', 'status'); b.textContent = 'Welcome back, boss. Go make something.'; document.body.appendChild(b);
      setTimeout(function () { b.remove(); }, 3600);
      for (var i = 0; !calm && i < 26; i++) {
        var m = document.createElement('img'); m.className = 'rain'; m.alt = ''; m.src = 'assets/icon-' + apps[i % 5][0] + '.png';
        m.style.left = Math.random() * 94 + 'vw'; m.style.animationDelay = Math.random() * 1.2 + 's'; m.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
        m.addEventListener('animationend', function () { this.remove(); }); document.body.appendChild(m);
      }
    }
    if (mark) mark.addEventListener('click', function (e) { e.preventDefault(); clearTimeout(wait); if (++taps >= 5) { taps = 0; boss(); return; } wait = setTimeout(function () { taps = 0; scrollTo(0, 0); }, 450); });
    console.log('Hi, curious one. Try shaking your mouse at the top, or type "dusk" or "untz".');
  })();
})();
