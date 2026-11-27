(function () {
  var form = document.getElementById('apply-form');
  if (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll('[data-rule]'));
    var done = form.querySelector('.form__done');
    var emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function isValid(el) {
      var v = el.value.trim();
      return el.dataset.rule === 'email' ? emailShape.test(v) : v.length > 0;
    }

    function paint(el, ok) {
      var wrap = el.closest('.field');
      var err = document.getElementById(el.id + '-err');
      wrap.classList.toggle('is-error', !ok);
      if (ok) {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        err.hidden = true;
      } else {
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', err.id);
        err.querySelector('span').textContent = el.dataset.msg;
        err.hidden = false;
      }
    }

    fields.forEach(function (el) {
      el.addEventListener('input', function () {
        done.hidden = true;
        if (el.closest('.field').classList.contains('is-error') && isValid(el)) paint(el, true);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (el) {
        var ok = isValid(el);
        paint(el, ok);
        if (!ok && !firstBad) firstBad = el;
      });
      done.hidden = Boolean(firstBad);
      if (firstBad) firstBad.focus();
    });
  }

  var range = document.getElementById('p-range');
  if (range) {
    var on = document.getElementById('p-on');
    var halo = document.getElementById('p-halo');
    var value = document.getElementById('p-value');
    var level = document.getElementById('p-level');

    function render() {
      var n = Math.round(Number(range.value));
      var p = n / 100;
      value.textContent = n;
      on.style.opacity = (0.06 + 0.94 * p).toFixed(2);
      halo.style.opacity = p.toFixed(2);
      level.textContent = n < 34 ? 'Dim for now' : n < 67 ? 'Getting brighter' : 'Bright';
    }

    range.addEventListener('input', render);
    render();
  }
})();
