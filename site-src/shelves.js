// Shelves page motion (design brief, Dec 4 2026): each shelf fades in slowly and its books settle onto the plank;
// when scrolling stops near a shelf, the page eases onto it, slowly. Nothing runs when reduced motion is asked for,
// and any touch, wheel or key stops the easing at once.
(function () {
  if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var bands = [].slice.call(document.querySelectorAll('.shelf-band'));
  if (!bands.length) return;
  document.documentElement.classList.add('js-shelves');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('here'); });
  }, { threshold: 0.3 });
  bands.forEach(function (b) { io.observe(b); });

  // the slow settle onto the nearest shelf
  var timer = 0, anim = 0, busy = false;
  var SETTLE_MS = 1100, IDLE_MS = 260, REACH = 0.3;
  function stop() { if (anim) cancelAnimationFrame(anim); anim = 0; busy = false; }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) { addEventListener(t, stop, { passive: true }); });
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function settle() {
    var vh = innerHeight, best = null, dist = Infinity;
    bands.forEach(function (b) {
      var r = b.getBoundingClientRect();
      var d = r.top + Math.max(0, (r.height - vh) / 2);   // tall bands: centre them; short ones: top to top
      if (Math.abs(d) < Math.abs(dist)) { dist = d; best = b; }
    });
    if (!best || Math.abs(dist) < 4 || Math.abs(dist) > vh * REACH) return;
    var from = scrollY, start = 0; busy = true;
    function step(now) {
      if (!start) start = now;
      var t = Math.min(1, (now - start) / SETTLE_MS);
      scrollTo(0, from + dist * ease(t));
      if (t < 1 && busy) anim = requestAnimationFrame(step); else stop();
    }
    anim = requestAnimationFrame(step);
  }
  addEventListener('scroll', function () {
    if (busy) return;
    clearTimeout(timer); timer = setTimeout(settle, IDLE_MS);
  }, { passive: true });
})();
// A shelf's note shows when the shelf is picked (Jesse, Dec 16 2026): hover and keyboard focus in CSS, a tap here.
(function () {
  [].forEach.call(document.querySelectorAll('[data-pick]'), function (b) {
    b.addEventListener('click', function (e) { if (!e.target.closest('a')) b.classList.toggle('picked'); });
  });
})();
