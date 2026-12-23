(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---- the looping clips (DUSK, Pairo): still when motion is reduced, paused when off screen ---- */
  [].forEach.call(document.querySelectorAll('video.loop'), function (video) {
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
  });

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
})();

// "New" sticker: a project whose data-updated date is less than 7 days old gets one next to its number.
(function () {
  var now = Date.now(), week = 7 * 864e5;
  document.querySelectorAll('.toy[data-updated]').forEach(function (toy) {
    var t = Date.parse(toy.getAttribute('data-updated'));
    var num = toy.querySelector('.num');
    if (isNaN(t) || !num || now - t > week || now < t - 864e5) return;
    var tag = document.createElement('span');
    tag.className = 'new'; tag.textContent = 'New';
    num.appendChild(tag);
  });
})();
