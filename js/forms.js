(function () {
  var emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var eduShape = /^[^\s@]+@[^\s@]+\.edu$/i;

  function accountType(form) {
    var picked = form.querySelector('input[name="account"]:checked');
    return picked ? picked.value : null;
  }

  // Returns '' when the field is fine, or the message to show.
  function problem(el, form) {
    if (el.closest('[hidden]')) return ''; // fields in a hidden block don't apply
    var rule = el.dataset.rule;
    var v = el.value.trim();
    if (rule === 'checked') return el.checked ? '' : el.dataset.msg;
    if (rule === 'email') return emailShape.test(v) ? '' : el.dataset.msg;
    if (rule === 'edu') return eduShape.test(v) ? '' : el.dataset.msg;
    if (rule === 'password') return el.value.length >= 8 && /[^A-Za-z0-9\s]/.test(el.value) ? '' : el.dataset.msg;
    if (rule === 'account-email') {
      if (!emailShape.test(v)) return el.dataset.msg;
      // Students can only sign up with a school (.edu) email.
      if (accountType(form) === 'student' && !eduShape.test(v)) return el.dataset.msgEdu;
      return '';
    }
    return v.length > 0 ? '' : el.dataset.msg;
  }

  function paint(el, msg) {
    var wrap = el.closest('.field');
    var err = document.getElementById(el.id + '-err');
    var hint = wrap.querySelector('.field__hint:not([hidden])');
    wrap.classList.toggle('is-error', Boolean(msg));
    if (!msg) {
      el.removeAttribute('aria-invalid');
      if (hint) el.setAttribute('aria-describedby', hint.id);
      else el.removeAttribute('aria-describedby');
      err.hidden = true;
    } else {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', hint ? hint.id + ' ' + err.id : err.id);
      err.querySelector('span').textContent = msg;
      err.hidden = false;
    }
  }

  function labelFor(el) {
    var label = el.closest('.field').querySelector('label');
    return label.textContent.replace(/\s*\(optional\)/, '').trim();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-demo-form]'), function (form) {
    var wrap = form.closest('[data-form-wrap]') || form.closest('.panel');
    var done = wrap.querySelector('.done');
    var facts = done.querySelector('.done__facts');
    var fields = Array.prototype.slice.call(form.querySelectorAll('[data-rule]'));

    fields.forEach(function (el) {
      el.setAttribute('aria-required', 'true');
      el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (el.closest('.field').classList.contains('is-error') && !problem(el, form)) paint(el, '');
      });
    });

    // "Other" in a select reveals a field to type your own answer.
    Array.prototype.forEach.call(form.querySelectorAll('select[data-other]'), function (sel) {
      var extra = document.getElementById(sel.dataset.other);
      function sync() { extra.hidden = sel.value !== 'other'; }
      sel.addEventListener('change', function () {
        sync();
        if (!extra.hidden) extra.querySelector('input').focus();
      });
      form.addEventListener('reset', function () { setTimeout(sync, 0); });
    });

    // Sign-up: the email label, example and hint follow the account type.
    var radios = form.querySelectorAll('input[name="account"]');
    Array.prototype.forEach.call(radios, function (radio) {
      radio.addEventListener('change', function () {
        var type = accountType(form);
        var email = form.querySelector('[data-rule="account-email"]');
        var label = email.closest('.field').querySelector('label');
        var hint = email.closest('.field').querySelector('.field__hint');
        label.textContent = label.dataset[type === 'student' ? 'labelStudent' : 'labelCompany'];
        email.placeholder = email.dataset[type === 'student' ? 'phStudent' : 'phCompany'];
        if (hint) hint.hidden = type !== 'student';
        paint(email, email.closest('.field').classList.contains('is-error') ? problem(email, form) : '');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (el) {
        var msg = problem(el, form);
        paint(el, msg);
        if (msg && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); return; }

      // Show the person what they entered. Nothing leaves the page.
      facts.textContent = '';
      var type = accountType(form);
      var rows = type ? [['Account type', type === 'student' ? 'Student' : 'Company']] : [];
      fields.forEach(function (el) {
        if (el.type === 'checkbox' || el.type === 'password' || el.tagName === 'TEXTAREA') return;
        if (el.closest('[hidden]') || el.value === 'other') return;
        rows.push([labelFor(el), el.value.trim()]);
      });
      rows.forEach(function (r) {
        var row = document.createElement('div');
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = r[0];
        dd.textContent = r[1];
        row.appendChild(dt); row.appendChild(dd);
        facts.appendChild(row);
      });
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });

    done.querySelector('.done__again').addEventListener('click', function () {
      form.reset();
      Array.prototype.forEach.call(radios, function (r) { if (r.checked) r.dispatchEvent(new Event('change')); });
      done.hidden = true;
      form.hidden = false;
      fields[0].focus();
    });
  });

  // Log in / Sign up tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs__tab'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
    });
  });
  if (tabs.length && location.hash === '#signup') select(document.getElementById('tab-signup'), false);
})();
