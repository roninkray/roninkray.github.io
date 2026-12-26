// The page's cursor: a little character that changes with the part you're in, trailing a ribbon of that colour.
// Only for a mouse, and not when motion is reduced.
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var doc = document.documentElement, head = document.createElement('div'), art = document.createElement('span'), say = document.createElement('b'), dot = document.createElement('i'), cv = document.createElement('canvas'), g = cv.getContext('2d');
  head.className = 'cur-head'; art.className = 'cur-art'; dot.className = 'cur-dot'; cv.className = 'cur-tail'; head.appendChild(art); head.appendChild(say);
  [cv, head, dot].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); });

  function svg(body) { return '<svg viewBox="-24 -24 48 48" width="48" height="48">' + body + '</svg>'; }
  var INK = '#17121F';
  var SHAPE = {
    brush: '<g transform="rotate(45)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M0 0C-6-4-7-10-4-14h8c3 4 2 10-4 14z" fill="#D92A12"/><path d="M-4.5-19h9v5h-9z" fill="#C9C9D2"/><path d="M-3-19-2-34a2 2 0 0 1 4 0l1 15z" fill="#17121F"/></g>',
    planet: '<g class="bob"><circle r="10" fill="#A58BFF" stroke="' + INK + '" stroke-width="1.6"/><path d="M-9-3c5 3 13 3 18 0" fill="none" stroke="#FFC59A" stroke-width="3" stroke-linecap="round"/><ellipse rx="18" ry="5.5" transform="rotate(-18)" fill="none" stroke="#fff" stroke-width="2"/><g class="spin"><circle cx="19" r="3" fill="#FFC59A" stroke="' + INK + '" stroke-width="1.2"/></g></g>',
    plane: '<path d="M0 0 22 8 12 11 9 22z" fill="#FF6A3A" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M0 0 12 11" stroke="#fff" stroke-width="1.6"/>',
    beat: '<g fill="none" stroke="#2CE8DC" stroke-width="2.5"><circle class="pulse" r="11"/><circle class="pulse late" r="11"/></g><circle class="thump" r="8" fill="#2CE8DC" stroke="' + INK + '" stroke-width="1.6"/><circle r="3" fill="' + INK + '"/>',
    smoke: '<g class="bob" stroke="' + INK + '" stroke-width="1.4" fill="#C58BFF"><circle class="puff" cx="7" cy="-12" r="4"/><circle class="puff late" cx="-6" cy="-15" r="3"/><path d="M0 11c-8 0-11-6-8-11 2-4 6-3 6-8 6 3 12 7 11 12-1 4-4 7-9 7z"/><circle cx="-2" cy="4" r="2" fill="#fff" stroke="none"/></g>',
    tv: '<g class="bob" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"><path class="aerial" d="M-8-16 0-8 9-17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="-14" y="-8" width="28" height="21" rx="5" fill="#FF8A5C"/><rect x="-10" y="-4" width="16" height="13" rx="3" fill="#BFF3FF"/><circle cx="10" cy="0" r="1.8" fill="#fff"/></g>',
    cup: '<g stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"><path class="steam" d="M-5-10c-4-4 3-6 0-10M3-10c-4-4 3-6 0-10" fill="none" stroke="#FFF3E8" stroke-width="2" stroke-linecap="round"/><path d="M11-3h3a5 5 0 0 1 0 10h-4" fill="none" stroke="#FFD27A" stroke-width="3"/><path d="M-12-6h23v10a9 9 0 0 1-9 9h-5a9 9 0 0 1-9-9z" fill="#FFD27A"/></g>',
    star: '<g class="spin slow"><path d="M0-15C2-4 4-2 15 0 4 2 2 4 0 15-2 4-4 2-15 0-4-2-2-4 0-15z" fill="#B892FF" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></g>'
  };
  // where you are: the drawing, the ribbon's colour
  var PART = [['.s-dusk', 'planet', '#A58BFF'], ['.s-pairo', 'plane', '#FF6A3A'], ['.s-untz', 'beat', '#2CE8DC'], ['.s-wisp', 'smoke', '#C58BFF'], ['.s-tv', 'tv', '#FFF3E8'], ['.coffee', 'cup', '#FFD27A'], ['.poster', 'brush', '']];

  var x = -100, y = -100, px = -100, py = -100, tilt = 0, down = false, on = false, run = 0, kind = '', tint = '', tail = [], W = 0, H = 0;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  function start() { if (on) return; on = true; size(); addEventListener('resize', size); document.body.appendChild(cv); document.body.appendChild(head); document.body.appendChild(dot); doc.classList.add('cur'); px = x; py = y; }
  function look(el) {
    if (!el || !el.closest) return;
    var near = [].some.call(document.querySelectorAll('iframe'), function (f) { var r = f.getBoundingClientRect(); return r.width > 0 && x > r.left - 40 && x < r.right + 40 && y > r.top - 40 && y < r.bottom + 40; });
    doc.classList.toggle('cur-off', near || !!el.closest('iframe, textarea, input[type=email]'));
    var k = 'star', c = '#B892FF';
    for (var i = 0; i < PART.length; i++) if (el.closest(PART[i][0])) { k = PART[i][1]; c = PART[i][2]; break; }
    tint = c;
    if (k !== kind) { kind = k; art.innerHTML = svg(SHAPE[k]); head.dataset.kind = k; art.animate([{ transform: 'scale(.2) rotate(-90deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.2,1.4)' }); }
    var grab = el.closest('.toys.loose a, .snap, .kick'), link = el.closest('a, button, label, [role=button], .name');
    var text = grab ? (grab.classList.contains('kick') ? 'hold' : 'grab me') : el.closest('.glows a') ? 'open' : el.closest('.neon') ? 'lights' : el.closest('.tile, .bench a') ? 'see it' : '';
    head.classList.toggle('big', !!(grab || link)); head.classList.toggle('say', !!text); say.textContent = text;
  }
  function frame() {
    var dx = x - px, dy = y - py; px = x; py = y;
    tilt += (Math.max(-28, Math.min(28, dx * 1.6)) - tilt) * .16;
    head.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + tilt.toFixed(2) + 'deg) scale(' + (down ? .8 : 1) + ')';
    dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    var now = performance.now();
    if ((dx || dy) && tint) tail.push({ x: x, y: y, t: now, c: tint });
    while (tail.length && (now - tail[0].t > 260 || tail.length > 60)) tail.shift();
    g.clearRect(0, 0, W, H); g.lineCap = 'round';
    for (var i = 1; i < tail.length; i++) {
      var a = tail[i - 1], b = tail[i]; if (Math.hypot(b.x - a.x, b.y - a.y) > 160) continue;
      var k = Math.max(0, 1 - (now - b.t) / 260);
      g.strokeStyle = b.c; g.lineWidth = 11 * k; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    run = tail.length || Math.abs(tilt) > .1 ? requestAnimationFrame(frame) : 0;
  }
  function go() { if (!run) run = requestAnimationFrame(frame); }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; start(); look(e.target); go(); }, { passive: true });
  addEventListener('pointerover', function (e) { if (on && e.pointerType === 'mouse') look(e.target); }, { passive: true });
  addEventListener('scroll', function () { if (on) { look(document.elementFromPoint(x, y)); go(); } }, { passive: true });
  doc.addEventListener('pointerleave', function () { doc.classList.add('cur-off'); });
  addEventListener('blur', function () { doc.classList.add('cur-off'); });
  addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || !on) return; down = true; go();
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('i'), q = i * Math.PI / 4; s.className = 'cur-spark'; s.style.background = tint || '#FFF3E8'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s);
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(q) * 46 + 'px,' + Math.sin(q) * 46 + 'px) scale(0)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = function () { this.effect.target.remove(); };
    }
  });
  addEventListener('pointerup', function () { down = false; go(); });
})();
