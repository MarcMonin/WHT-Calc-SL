// Calculator screen: Total and Net fields that fill each other in as you type,
// and the Edit rates panel (WHT rate, optional GST).
(function () {
  'use strict';

  var ERRORS = {
    'not-a-number': 'Enter a number, like 1500 or 1,500.50.',
    'not-positive': 'The amount must be greater than zero.',
    'too-many-decimals': 'Use at most 2 decimal places.',
    'too-large': 'That amount is too large (max Le 999,999,999,999.99).',
    'result-too-large': 'The result is too large (max Le 999,999,999,999.99).',
    'rates-too-high': 'WHT and GST together must be under 100%.'
  };

  var RATE_ERRORS = {
    'empty': 'Enter a rate.',
    'not-a-number': 'Enter a number, like 6.5 or 7.25.',
    'out-of-range': 'The rate must be between 0 and 100%.',
    'too-many-decimals': 'Use at most 2 decimal places.'
  };

  var MODES = {
    total: { calc: WHT.fromTotal, label: 'Calculated from the total' },
    rest: { calc: WHT.fromRest, label: 'Calculated from the amount to pay' }
  };

  var GST_ON_KEY = 'gst-on';

  var form = document.getElementById('calc');
  var input = document.getElementById('amount');
  var error = document.getElementById('error');
  var results = document.getElementById('results');
  var gstOn = document.getElementById('gst-on');
  var gstLine = document.getElementById('gst-line');

  // The last successful calculation, so toggling GST can redo it.
  var lastCalc = null;

  function $(id) {
    return document.getElementById(id);
  }

  // Storage may be unavailable; settings then apply until the app is closed.
  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function storageSet(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {}
  }

  function hideResults() {
    results.hidden = true;
    lastCalc = null;
  }

  // An inline rate editor: a button showing the rate opens a small form with
  // Save, Cancel and Reset. A custom rate is kept in localStorage.
  function makeRateEditor(o) {
    var button = document.getElementById(o.button);
    var editor = document.getElementById(o.form);
    var field = document.getElementById(o.input);
    var fieldError = document.getElementById(o.error);
    var badge = document.getElementById(o.badge);

    var stored = Number(storageGet(o.storageKey));
    var bp = WHT.isValidRateBp(stored) ? stored : o.defaultBp;

    function render() {
      var text = WHT.formatRate(bp);
      var custom = bp !== o.defaultBp;
      show(o.value, text);
      badge.hidden = !custom;
      button.setAttribute('aria-label', o.name + ' rate ' + text + (custom ? ' (custom)' : '') + '. Change rate');
    }

    function open() {
      field.value = WHT.formatRate(bp).slice(0, -1);
      fieldError.hidden = true;
      field.removeAttribute('aria-invalid');
      editor.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      field.focus();
      field.select();
    }

    function close() {
      editor.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.focus();
    }

    // Saving or resetting clears the result so it never shows next to a rate
    // it was not calculated with.
    function set(newBp) {
      bp = newBp;
      storageSet(o.storageKey, bp === o.defaultBp ? null : String(bp));
      render();
      hideResults();
      close();
    }

    button.addEventListener('click', function () {
      if (editor.hidden) open();
      else close();
    });

    editor.addEventListener('submit', function (e) {
      e.preventDefault();
      var parsed = WHT.parseRate(field.value);
      if (parsed.error) {
        fieldError.textContent = RATE_ERRORS[parsed.error];
        fieldError.hidden = false;
        field.setAttribute('aria-invalid', 'true');
        field.focus();
        return;
      }
      set(parsed.bp);
    });

    editor.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    document.getElementById(o.cancel).addEventListener('click', close);
    document.getElementById(o.reset).addEventListener('click', function () {
      set(o.defaultBp);
    });

    render();
    return { bp: function () { return bp; } };
  }

  var wht = makeRateEditor({
    name: 'Tax', button: 'rate', form: 'rate-form', input: 'rate-input', error: 'rate-error',
    cancel: 'rate-cancel', reset: 'rate-reset', badge: 'rate-custom', value: 'rate-value',
    storageKey: 'wht-rate-bp', defaultBp: WHT.DEFAULT_RATE_BP
  });

  var gst = makeRateEditor({
    name: 'GST', button: 'gst-edit', form: 'gst-form', input: 'gst-input', error: 'gst-error',
    cancel: 'gst-cancel', reset: 'gst-reset', badge: 'gst-custom', value: 'gst-value',
    storageKey: 'gst-rate-bp', defaultBp: WHT.DEFAULT_GST_BP
  });

  // amountProblem: false for errors caused by the rates, not the amount typed.
  function showError(message, amountProblem) {
    hideResults();
    error.textContent = message;
    error.hidden = false;
    if (amountProblem === false) {
      input.removeAttribute('aria-invalid');
      return;
    }
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }

  // Calculate cents in the given mode with the current rates and GST tick,
  // then show the result or the error.
  function calculate(cents, mode) {
    var whtBp = wht.bp();
    var gstBp = gstOn.checked ? gst.bp() : 0;
    var r = MODES[mode].calc(cents, whtBp, gstBp);
    if (r.error) return showError(ERRORS[r.error], r.error !== 'rates-too-high');

    error.hidden = true;
    input.removeAttribute('aria-invalid');
    show('direction', MODES[mode].label);
    show('total', WHT.formatLe(r.total));
    show('tax-label', 'WHT (' + WHT.formatRate(whtBp) + ')');
    show('tax', WHT.formatLe(r.tax));
    gstLine.hidden = !gstBp;
    if (gstBp) {
      show('gst-label', 'GST (' + WHT.formatRate(gstBp) + ')');
      show('gst', WHT.formatLe(r.gst));
    }
    show('rest', WHT.formatLe(r.rest));
    results.hidden = false;
    lastCalc = { cents: cents, mode: mode };
  }

  // Pressing Enter in the amount field also submits, like "Calculate".
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var parsed = WHT.parseAmount(input.value);
    if (parsed.error) return showError(ERRORS[parsed.error]);
    calculate(parsed.cents, form.elements.mode.value);
  });

  // Switching Total / To pay hides the result until Calculate is pressed again.
  Array.prototype.forEach.call(form.elements.mode, function (radio) {
    radio.addEventListener('change', hideResults);
  });

  // Ticking GST updates a shown result straight away, using the amount it was
  // calculated with rather than whatever is in the field now.
  gstOn.checked = storageGet(GST_ON_KEY) === '1';
  gstOn.addEventListener('change', function () {
    storageSet(GST_ON_KEY, gstOn.checked ? '1' : null);
    if (lastCalc && !results.hidden) calculate(lastCalc.cents, lastCalc.mode);
  });

  // Offline support. Service workers need http(s), so skip when opened as a file.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      return reg.update();
    }).catch(function () {}); // offline: keep using the cached version
  }
})();
