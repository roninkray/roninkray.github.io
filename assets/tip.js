// The coffee panel: Ko-fi's own, fetched only when the visitor gets near it. Shared by every page.
(function () {
  // phones get a light button: the panel alone costs hundreds of MB, enough for an iPhone to kill the page
  var lite = matchMedia('(max-width: 899px), (pointer: coarse)').matches;
  [].forEach.call(document.querySelectorAll('.kofi-crop'), function (crop) {
    if (lite) {
      crop.classList.add('lite'); crop.closest('.kofi') && crop.closest('.kofi').classList.add('lite');
      crop.innerHTML = '<a class="kofi-go" href="https://ko-fi.com/RoninKr" target="_blank" rel="noopener">Buy me a coffee</a>';
      return;
    }
    var io = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return; io.disconnect();
      var f = document.createElement('iframe'), n = 0; f.title = 'Buy Rōnin a coffee on Ko-fi'; f.setAttribute('scrolling', 'no');
      f.onload = function () { var w = crop.querySelector('.kofi-wait'); if (w) w.remove(); if (++n > 1) { crop.classList.add('full'); f.removeAttribute('scrolling'); } }; // a second page inside (paying): show all of it
      f.src = 'https://ko-fi.com/roninkr/?hidefeed=true&widget=true&embed=true&preview=true'; crop.appendChild(f);
    }, { rootMargin: '500px' }); io.observe(crop);
  });
})();
