// The coffee panel: Ko-fi's own, fetched only when the visitor gets near it. Shared by every page.
(function () {
  [].forEach.call(document.querySelectorAll('.kofi-crop'), function (crop) {
    var io = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return; io.disconnect();
      var f = document.createElement('iframe'), n = 0; f.title = 'Buy Rōnin a coffee on Ko-fi'; f.setAttribute('scrolling', 'no');
      f.onload = function () { var w = crop.querySelector('.kofi-wait'); if (w) w.remove(); if (++n > 1) { crop.classList.add('full'); f.removeAttribute('scrolling'); } }; // a second page inside (paying): show all of it
      f.src = 'https://ko-fi.com/roninkr/?hidefeed=true&widget=true&embed=true&preview=true'; crop.appendChild(f);
    }, { rootMargin: '500px' }); io.observe(crop);
  });
})();
