(function () {
  var root = document.documentElement;
  var bulb = document.querySelector('.bulb');

  function setLight(on) {
    root.classList.toggle('lights-off', !on);
    if (bulb) {
      bulb.setAttribute('aria-pressed', String(on));
      bulb.setAttribute('aria-label', on ? 'Switch the light off' : 'Switch the light on');
    }
  }

  if (root.classList.contains('first-visit')) {
    var flicker = [[420, true], [500, false], [590, true], [650, false], [800, true]];
    flicker.forEach(function (f) {
      setTimeout(function () { setLight(f[1]); }, f[0]);
    });
    setTimeout(function () { root.classList.remove('first-visit'); }, 900);
    try { sessionStorage.setItem('gl-lit', '1'); } catch (e) {}
  }

  if (bulb) {
    bulb.addEventListener('click', function () {
      setLight(root.classList.contains('lights-off'));
    });
  }

  var how = document.querySelector('.how');
  if (!how) return;
  var track = how.querySelector('.track');
  var steps = Array.prototype.slice.call(how.querySelectorAll('.step'));
  var last = steps.length - 1;
  var ticking = false;

  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

  function update() {
    ticking = false;
    var rect = track.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = clamp((vh * 0.78 - rect.top) / Math.max(rect.height, vh * 0.5), 0, 1);
    how.style.setProperty('--p', p.toFixed(3));
    steps.forEach(function (step, i) {
      var threshold = i === last ? 0.98 : (i / last) * 0.96 + 0.02;
      step.classList.toggle('is-on', p >= threshold);
    });
    how.classList.toggle('is-hired', p >= 0.98);
  }

  function requestUpdate() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
})();
