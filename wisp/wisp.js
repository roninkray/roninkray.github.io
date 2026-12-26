// The Home / Lounge / Shop switch: it shows while one of the three is on screen, and marks which.
(function () {
  var bar = document.querySelector('.switch');
  if (!bar || !('IntersectionObserver' in window)) return;
  var links = [].slice.call(bar.querySelectorAll('a'));
  var on = {};
  // after a change of language the bar is simply there, it doesn't slide up again
  if (document.documentElement.classList.contains('swapped')) { bar.style.transition = 'none'; setTimeout(function () { bar.style.transition = ''; }, 500); }
  var io = new IntersectionObserver(function (all) {
    all.forEach(function (e) { on[e.target.id] = e.isIntersecting; });
    var now = null;
    links.forEach(function (a) {
      var id = a.hash.slice(1);
      if (on[id]) { now = id; a.setAttribute('aria-current', 'true'); } else a.removeAttribute('aria-current');
    });
    bar.classList.toggle('show', !!now);
  }, { rootMargin: '-55% 0px -44% 0px' }); // a thin line a little below the middle of the screen
  links.forEach(function (a) { io.observe(document.getElementById(a.hash.slice(1))); });
})();
