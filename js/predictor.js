(function () {
  var form = document.getElementById('predict-form');
  if (!form) return;

  var MODEL_URL = 'data/greenlight_us_model.json';
  var LOOKUP_URL = 'data/greenlight_us_lookup.csv';
  // Age is held at one value. The model has no interaction terms, so the order of majors is the same at every age and in every region.
  var AGE = 24;

  var majorEl = document.getElementById('p-major');
  var regionEl = document.getElementById('p-region');
  var on = document.getElementById('p-on');
  var halo = document.getElementById('p-halo');
  var value = document.getElementById('p-value');
  var level = document.getElementById('p-level');
  var fulltime = document.getElementById('p-fulltime');
  var rank = document.getElementById('p-rank');
  var sample = document.getElementById('p-sample');

  var model = null;
  var lookup = {};

  function setLamp(p) {
    on.style.opacity = (0.06 + 0.94 * p).toFixed(2);
    halo.style.opacity = p.toFixed(2);
  }

  function parseLookup(text) {
    var lines = text.trim().split(/\r?\n/);
    var head = lines.shift().split(',');
    lines.forEach(function (line) {
      var cells = line.split(',');
      var row = {};
      head.forEach(function (h, i) { row[h] = cells[i]; });
      lookup[row.major + '|' + row.region] = {
        rate: Number(row.college_level_rate),
        fullTime: Number(row.full_time_rate),
        people: Math.round(Number(row.people_in_sample)),
        small: row.small_sample === 'True'
      };
    });
  }

  // Same formula as the notebook: z = intercept + sum(coef * (value - mean) / scale)
  function score(major, region, age) {
    var z = model.intercept;
    model.features.forEach(function (name, i) {
      var v = name === 'age' ? age : (name === 'major_' + major || name === 'region_' + region) ? 1 : 0;
      z += model.coefficients[i] * (v - model.means[i]) / model.scales[i];
    });
    return 1 / (1 + Math.exp(-z));
  }

  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function fill(el, options, selected) {
    options.forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o; opt.textContent = o;
      if (String(o) === String(selected)) opt.selected = true;
      el.appendChild(opt);
    });
  }

  function render() {
    var major = majorEl.value, region = regionEl.value, age = AGE;
    var row = lookup[major + '|' + region];
    if (!row) return;

    var pct = Math.round(row.rate * 100);
    value.textContent = pct;
    setLamp(row.rate);
    level.textContent = pct < 45 ? 'Dim for now' : pct < 60 ? 'Getting brighter' : 'Bright';
    fulltime.textContent = Math.round(row.fullTime * 100) + '%';

    var mine = score(major, region, age);
    var ahead = model.major_options.filter(function (m) { return score(m, region, age) > mine; }).length;
    rank.textContent = ordinal(ahead + 1) + ' of ' + model.major_options.length + ' majors';
    sample.textContent = row.people.toLocaleString('en-US') + (row.small ? ' (small sample)' : '');
  }

  function fail() {
    value.textContent = '–';
    setLamp(0);
    level.textContent = 'The data could not be loaded. Refresh the page to try again.';
  }

  function get(url, asJson) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return asJson ? r.json() : r.text();
    });
  }

  Promise.all([get(MODEL_URL, true), get(LOOKUP_URL, false)]).then(function (res) {
    model = res[0];
    parseLookup(res[1]);
    var majors = model.major_options.filter(function (m) { return m !== 'Other'; });
    if (model.major_options.indexOf('Other') > -1) majors.push('Other');
    fill(majorEl, majors, 'Business');
    fill(regionEl, model.region_options, 'Midwest');
    form.addEventListener('change', render);
    render();
  }).catch(fail);
})();
