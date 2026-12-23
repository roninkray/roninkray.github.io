(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---- DUSK's loop: still when motion is reduced, paused when off screen ---- */
  var video = document.querySelector('video.loop');
  if (video) {
    var seen = true;
    var sync = function () {
      if (calm.matches || !seen) { video.pause(); }
      else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    };
    if (calm.matches) { video.removeAttribute('autoplay'); video.pause(); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }, { threshold: 0.1 }).observe(video);
    }
    if (calm.addEventListener) calm.addEventListener('change', sync);
  }

  /* ---- gentle tilt on the pictures (mouse only) ---- */
  if (fine.matches && !calm.matches) {
    [].forEach.call(document.querySelectorAll('.tilt'), function (frame) {
      var host = frame.closest('.toy-look') || frame;
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        frame.classList.add('live');
        frame.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
        frame.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      });
      host.addEventListener('pointerleave', function () {
        frame.classList.remove('live');
        frame.style.setProperty('--ry', '0deg');
        frame.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---- Pairo: things hop along the arc, phone to PC and back ---- */
  var scene = document.querySelector('.hop-scene');
  if (!scene) return;
  var NS = 'http://www.w3.org/2000/svg';
  var arc = scene.querySelector('#arc'), dot = scene.querySelector('.dot');
  var pcBox = scene.querySelector('.pc-items'), phBox = scene.querySelector('.ph-items');
  var toast = scene.querySelector('.toast'), say = document.querySelector('.hop-say');
  var len = arc.getTotalLength();

  function photo(cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="url(#pic)"/>' +
      '<circle cx="' + (x + w * 0.72) + '" cy="' + (y + h * 0.32) + '" r="' + (h * 0.12) + '" fill="#FFE7C8"/>' +
      '<path d="M' + x + ' ' + (y + h) + ' l' + (w * 0.32) + ' -' + (h * 0.42) + ' l' + (w * 0.2) + ' ' + (h * 0.22) + ' l' + (w * 0.18) + ' -' + (h * 0.14) + ' L' + (x + w) + ' ' + (y + h * 0.84) + ' V' + (y + h) + ' z" fill="#1E1C58" opacity=".85"/>';
  }
  function note(cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2, s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#F1F2F3"/>';
    [0.28, 0.5, 0.72].forEach(function (f, i) {
      s += '<rect x="' + (x + 7) + '" y="' + (y + h * f - 2) + '" width="' + ((w - 14) * (i === 2 ? 0.55 : 1)) + '" height="4" rx="2" fill="#9CA4AC"/>';
    });
    return s;
  }
  function file(cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2, c = w * 0.3;
    return '<path d="M' + (x + 4) + ' ' + y + ' H' + (x + w - c) + ' L' + (x + w) + ' ' + (y + c) + ' V' + (y + h - 4) + ' q0 4 -4 4 H' + (x + 4) + ' q-4 0 -4 -4 V' + (y + 4) + ' q0 -4 4 -4 z" fill="#F1F2F3"/>' +
      '<path d="M' + (x + w - c) + ' ' + y + ' V' + (y + c) + ' H' + (x + w) + '" fill="#C9CED3"/>' +
      '<rect x="' + (x + 5) + '" y="' + (y + h * 0.58) + '" width="' + (w * 0.62) + '" height="' + (h * 0.24) + '" rx="3" fill="#FF6A3A"/>' +
      '<text x="' + (x + 5 + w * 0.31) + '" y="' + (y + h * 0.58 + h * 0.18) + '" text-anchor="middle" font-size="' + (h * 0.17) + '" font-weight="700" fill="#fff" font-family="system-ui,Segoe UI,sans-serif">PDF</text>';
  }

  var steps = [
    { name: 'Photo', to: 'pc', draw: photo },
    { name: 'Note', to: 'pc', draw: note },
    { name: 'File', to: 'phone', draw: file }
  ];

  function place(box, step) {
    var old = box.querySelector('.item');
    if (old) { old.classList.add('out'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 360); }
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'item');
    g.innerHTML = box === pcBox ? step.draw(318, 180, 64, 48) : step.draw(74, 222, 46, 54);
    box.appendChild(g);
  }
  function at(t) { var p = arc.getPointAtLength(len * t); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); }
  function caption(step) { say.innerHTML = '<b>' + step.name + '</b> → ' + (step.to === 'pc' ? 'PC' : 'phone'); }

  // Rest state = Pairo's logo: the dot sits at the end of the arc, a photo is on the PC.
  at(1);
  place(pcBox, steps[0]);
  caption(steps[0]);
  if (calm.matches) return;

  var i = 0, running = false, timer = 0, visible = false;
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function hop() {
    if (!visible) { running = false; return; }
    running = true;
    i = (i + 1) % steps.length;
    var step = steps[i], toPc = step.to === 'pc', start = 0, dur = 1150;
    caption(step);
    toast.classList.remove('on');
    function frame(now) {
      if (!start) start = now;
      var t = Math.min(1, (now - start) / dur), e = ease(t);
      at(toPc ? e : 1 - e);
      if (t < 1) { requestAnimationFrame(frame); return; }
      place(toPc ? pcBox : phBox, step);
      if (toPc) toast.classList.add('on');
      timer = setTimeout(hop, 1900);
    }
    requestAnimationFrame(frame);
  }
  function wake() { clearTimeout(timer); if (visible && !running) timer = setTimeout(hop, 900); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }, { threshold: 0.35 }).observe(scene);
  } else { visible = true; wake(); }
})();
