// The page's cursor. Only for a mouse, and not when motion is reduced.
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var doc = document.documentElement, ring = document.createElement('div'), dot = document.createElement('i'), say = document.createElement('b');
  ring.className = 'cur-ring'; dot.className = 'cur-dot'; ring.appendChild(say); ring.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true');
  var x = -100, y = -100, rx = -100, ry = -100, vx = 0, vy = 0, held = null, down = false, on = false, run = 0;
  var TINT = [['.s-dusk', '#A58BFF'], ['.s-pairo', '#FF6A3A'], ['.s-untz', '#2CE8DC'], ['.s-wisp', '#C58BFF'], ['.s-tv', '#FF8A5C'], ['.coffee', '#FFD27A'], ['.meet', '#8B4DFF'], ['.work', '#8B4DFF'], ['.poster', '#FFE3D6']];
  function start() { if (on) return; on = true; document.body.appendChild(ring); document.body.appendChild(dot); doc.classList.add('cur'); rx = x; ry = y; }
  function look(el) {
    if (!el || !el.closest) return;
    var near = [].some.call(document.querySelectorAll('iframe'), function (f) { var r = f.getBoundingClientRect(); return r.width > 0 && x > r.left - 40 && x < r.right + 40 && y > r.top - 40 && y < r.bottom + 40; });
    doc.classList.toggle('cur-off', near || !!el.closest('iframe, textarea, input[type=email]'));
    for (var i = 0; i < TINT.length; i++) if (el.closest(TINT[i][0])) { ring.style.setProperty('--c', TINT[i][1]); break; }
    var grab = el.closest('.toys.loose a, .snap, .kick'), link = el.closest('a, button, label, [role=button], .name');
    var text = grab ? (grab.classList.contains('kick') ? 'hold' : 'grab me') : el.closest('.glows a') ? 'open' : el.closest('.neon') ? 'lights' : el.closest('.tile, .bench a') ? 'see it' : '';
    var box = !grab && link && !link.closest('.glows') && !link.classList.contains('neon') ? link.getBoundingClientRect() : null;
    held = box && box.width < 340 && box.height < 110 && box.width > 0 ? link : null;
    ring.classList.toggle('wrap', !!held); ring.classList.toggle('say', !!text); say.textContent = text;
    var big = grab || link || text;
    if (held) { ring.style.width = box.width + 12 + 'px'; ring.style.height = box.height + 12 + 'px'; var br = parseFloat(getComputedStyle(held).borderTopLeftRadius) || 0; ring.style.borderRadius = Math.max(12, br && br + 6) + 'px'; }
    else { ring.style.width = ring.style.height = (big ? 64 : 40) + 'px'; ring.style.borderRadius = '50%'; }
  }
  function frame() {
    var tx = x, ty = y;
    if (held) { if (!held.isConnected) held = null; else { var r = held.getBoundingClientRect(); tx = r.left + r.width / 2 + (x - r.left - r.width / 2) * .12; ty = r.top + r.height / 2 + (y - r.top - r.height / 2) * .12; } }
    vx = (vx + (tx - rx) * .22) * .62; vy = (vy + (ty - ry) * .22) * .62; rx += vx; ry += vy;
    var sp = Math.min(Math.hypot(vx, vy) / 60, .55), a = Math.atan2(vy, vx), w = ring.offsetWidth, h = ring.offsetHeight, k = down ? .78 : 1;
    ring.style.transform = 'translate(' + (rx - w / 2) + 'px,' + (ry - h / 2) + 'px)' + (held || say.textContent ? ' scale(' + k + ')' : ' rotate(' + a + 'rad) scale(' + (1 + sp) * k + ',' + (1 - sp * .6) * k + ')');
    dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    run = Math.abs(vx) + Math.abs(vy) + Math.abs(tx - rx) + Math.abs(ty - ry) > .05 ? requestAnimationFrame(frame) : 0;
  }
  function go() { if (!run) run = requestAnimationFrame(frame); }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; start(); look(e.target); go(); }, { passive: true });
  addEventListener('pointerover', function (e) { if (on && e.pointerType === 'mouse') look(e.target); }, { passive: true });
  addEventListener('scroll', function () { if (on) { look(document.elementFromPoint(x, y)); go(); } }, { passive: true });
  doc.addEventListener('pointerleave', function () { doc.classList.add('cur-off'); });
  addEventListener('blur', function () { doc.classList.add('cur-off'); });
  addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || !on) return; down = true; go();
    var c = ring.style.getPropertyValue('--c') || '#fff';
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('i'), g = i * Math.PI / 4; s.className = 'cur-spark'; s.style.background = c; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s);
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(g) * 46 + 'px,' + Math.sin(g) * 46 + 'px) scale(0)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = function () { this.effect.target.remove(); };
    }
  });
  addEventListener('pointerup', function () { down = false; go(); });
})();
