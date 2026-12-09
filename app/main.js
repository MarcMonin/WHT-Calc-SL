// Calculator screen: Total and Net fields that fill each other in as you type,
// and the Edit rates panel (WHT rate, optional GST).
(function () {
  'use strict';

  var ERRORS = {
    'not-a-number': 'Enter a number, like 1500 or 1,500.50.',
    'not-positive': 'The amount must be greater than zero.',
    'too-many-decimals': 'Use at most 2 decimal places.',
    'too-large': 'That amount is too large (max Le 999,999,999,999.99).',
    'result-too-large': 'The result is too large (max Le 999,999,999,999.99).'
  };

  var RATE_ERRORS = {
    'empty': 'Enter a rate.',
    'not-a-number': 'Enter a number, like 6.5 or 7.25.',
    'out-of-range': 'The rate must be between 0 and 100%.',
    'too-many-decimals': 'Use at most 2 decimal places.'
  };

  var KEYS = { wht: 'wht-rate-bp', gstOn: 'wht-gst-on', gst: 'wht-gst-bp' };

  function $(id) {
    return document.getElementById(id);
  }

  // Settings live in localStorage; when storage is unavailable they still
  // apply until the app is closed. Defaults are not stored.
  function load(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {}
  }

  function loadBp(key, fallback) {
    var bp = Number(load(key));
    return WHT.isValidRateBp(bp) ? bp : fallback;
  }

  function storeBp(key, bp, fallback) {
    store(key, bp === fallback ? null : String(bp));
  }

  var whtBp = loadBp(KEYS.wht, WHT.DEFAULT_RATE_BP);
  var gstBp = loadBp(KEYS.gst, WHT.DEFAULT_GST_BP);
  var gstOn = load(KEYS.gstOn) === '1';

  function saveSettings() {
    storeBp(KEYS.wht, whtBp, WHT.DEFAULT_RATE_BP);
    storeBp(KEYS.gst, gstBp, WHT.DEFAULT_GST_BP);
    store(KEYS.gstOn, gstOn ? '1' : null);
  }

  function renderRates() {
    $('wht-label').textContent = 'WHT (' + WHT.formatRate(whtBp) + ')';
    $('rate-custom').hidden = whtBp === WHT.DEFAULT_RATE_BP;
    $('gst-label').textContent = 'GST (' + WHT.formatRate(gstBp) + ')';
    $('gst-line').hidden = !gstOn;
  }

  // --- Total / Net fields -------------------------------------------------

  var fields = {
    total: { input: $('total'), box: $('total-field'), error: $('total-error'), calc: WHT.fromTotal },
    net: { input: $('net'), box: $('net-field'), error: $('net-error'), calc: WHT.fromNet }
  };
  var source = null; // the field the user last typed in: 'total' or 'net'

  function other(name) {
    return name === 'total' ? 'net' : 'total';
  }

  function setError(f, message) {
    f.error.textContent = message || '';
    f.error.hidden = !message;
    if (message) f.input.setAttribute('aria-invalid', 'true');
    else f.input.removeAttribute('aria-invalid');
  }

  // Empty the calculated side: the other field and the tax lines.
  function blankResults() {
    if (source) {
      var o = fields[other(source)];
      o.input.value = '';
      o.box.removeAttribute('data-calculated');
    }
    $('gst').textContent = '';
    $('wht').textContent = '';
  }

  function recalc() {
    if (!source) return;
    var f = fields[source];
    var o = fields[other(source)];
    setError(o);
    f.box.removeAttribute('data-calculated');

    var parsed = WHT.parseAmount(f.input.value);
    var r = parsed.error ? parsed : f.calc(parsed.cents, whtBp, gstOn ? gstBp : 0);
    if (r.error) {
      setError(f, ERRORS[r.error]); // an empty field just blanks the results
      return blankResults();
    }

    setError(f);
    o.input.value = WHT.formatAmount(source === 'total' ? r.net : r.total);
    o.box.setAttribute('data-calculated', '');
    $('gst').textContent = WHT.formatLe(r.gst);
    $('wht').textContent = WHT.formatLe(r.wht);
  }

  Object.keys(fields).forEach(function (name) {
    var f = fields[name];
    f.input.addEventListener('input', function () {
      source = name;
      recalc();
    });
    // Tapping a calculated value selects it, so typing replaces it. Deferred
    // so the tap itself does not undo the selection on Android.
    f.input.addEventListener('focus', function () {
      if (!f.box.hasAttribute('data-calculated')) return;
      setTimeout(function () {
        f.input.select();
      }, 0);
    });
  });

  // Nothing to submit: the fields calculate as you type.
  $('calc').addEventListener('submit', function (e) {
    e.preventDefault();
  });

  $('clear').addEventListener('click', function () {
    Object.keys(fields).forEach(function (name) {
      fields[name].input.value = '';
      fields[name].box.removeAttribute('data-calculated');
      setError(fields[name]);
    });
    source = null;
    blankResults();
    fields.total.input.focus();
  });

  // --- Edit rates panel ---------------------------------------------------

  var editButton = $('edit-rates');
  var ratesForm = $('rates-form');
  var whtInput = $('wht-rate');
  var gstCheck = $('gst-on');
  var gstInput = $('gst-rate');
  var gstGroup = $('gst-rate-group');

  function rateText(bp) {
    return WHT.formatRate(bp).slice(0, -1); // without the "%"
  }

  function showRateError(input, error) {
    var p = $(input.id + '-error');
    p.textContent = error ? RATE_ERRORS[error] : '';
    p.hidden = !error;
    if (error) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function openRates() {
    whtInput.value = rateText(whtBp);
    gstCheck.checked = gstOn;
    gstInput.value = rateText(gstBp);
    gstGroup.hidden = !gstOn;
    showRateError(whtInput);
    showRateError(gstInput);
    ratesForm.hidden = false;
    editButton.setAttribute('aria-expanded', 'true');
    whtInput.focus();
    whtInput.select();
  }

  function closeRates() {
    ratesForm.hidden = true;
    editButton.setAttribute('aria-expanded', 'false');
    editButton.focus();
  }

  // Saving or resetting recalculates from the amount the user typed.
  function applySettings() {
    saveSettings();
    renderRates();
    closeRates();
    recalc();
  }

  editButton.addEventListener('click', function () {
    if (ratesForm.hidden) openRates();
    else closeRates();
  });

  gstCheck.addEventListener('change', function () {
    gstGroup.hidden = !gstCheck.checked;
  });

  ratesForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var wht = WHT.parseRate(whtInput.value);
    var gst = gstCheck.checked ? WHT.parseRate(gstInput.value) : {};
    showRateError(whtInput, wht.error);
    showRateError(gstInput, gst.error);
    if (wht.error || gst.error) {
      (wht.error ? whtInput : gstInput).focus();
      return;
    }
    whtBp = wht.bp;
    gstOn = gstCheck.checked;
    if (gstOn) gstBp = gst.bp;
    applySettings();
  });

  ratesForm.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeRates();
  });

  $('rates-cancel').addEventListener('click', closeRates);

  // Resets both rates but leaves GST on or off as it is.
  $('rates-reset').addEventListener('click', function () {
    whtBp = WHT.DEFAULT_RATE_BP;
    gstBp = WHT.DEFAULT_GST_BP;
    applySettings();
  });

  renderRates();

  // Offline support. Service workers need http(s), so skip when opened as a file.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      return reg.update();
    }).catch(function () {}); // offline: keep using the cached version
  }
})();
