// Calculator screen: reads the amount, validates it and shows the results.
(function () {
  'use strict';

  var ERRORS = {
    'empty': 'Enter an amount.',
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

  var DIRECTIONS = {
    total: { calc: WHT.fromTotal, label: 'Tax taken from the total' },
    rest: { calc: WHT.fromRest, label: 'Tax added to the total' }
  };

  var STORAGE_KEY = 'wht-rate-bp';

  var form = document.getElementById('calc');
  var input = document.getElementById('amount');
  var error = document.getElementById('error');
  var results = document.getElementById('results');
  var rateButton = document.getElementById('rate');
  var rateCustom = document.getElementById('rate-custom');
  var rateForm = document.getElementById('rate-form');
  var rateInput = document.getElementById('rate-input');
  var rateError = document.getElementById('rate-error');

  function show(id, text) {
    document.getElementById(id).textContent = text;
  }

  // The custom rate lives in localStorage; when storage is unavailable it
  // still applies until the app is closed.
  function loadRate() {
    try {
      var bp = Number(localStorage.getItem(STORAGE_KEY));
      if (WHT.isValidRateBp(bp)) return bp;
    } catch (e) {}
    return WHT.DEFAULT_RATE_BP;
  }

  function storeRate(bp) {
    try {
      if (bp === WHT.DEFAULT_RATE_BP) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, String(bp));
    } catch (e) {}
  }

  var rateBp = loadRate();

  function renderRate() {
    var text = WHT.formatRate(rateBp);
    var custom = rateBp !== WHT.DEFAULT_RATE_BP;
    show('rate-value', text);
    rateCustom.hidden = !custom;
    rateButton.setAttribute('aria-label', 'Tax rate ' + text + (custom ? ' (custom)' : '') + '. Change rate');
  }

  function openRateEditor() {
    rateInput.value = WHT.formatRate(rateBp).slice(0, -1);
    rateError.hidden = true;
    rateInput.removeAttribute('aria-invalid');
    rateForm.hidden = false;
    rateButton.setAttribute('aria-expanded', 'true');
    rateInput.focus();
    rateInput.select();
  }

  function closeRateEditor() {
    rateForm.hidden = true;
    rateButton.setAttribute('aria-expanded', 'false');
    rateButton.focus();
  }

  // Saving or resetting clears the result so it never shows next to a rate it
  // was not calculated with.
  function setRate(bp) {
    rateBp = bp;
    storeRate(bp);
    renderRate();
    results.hidden = true;
    closeRateEditor();
  }

  rateButton.addEventListener('click', function () {
    if (rateForm.hidden) openRateEditor();
    else closeRateEditor();
  });

  rateForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var parsed = WHT.parseRate(rateInput.value);
    if (parsed.error) {
      rateError.textContent = RATE_ERRORS[parsed.error];
      rateError.hidden = false;
      rateInput.setAttribute('aria-invalid', 'true');
      rateInput.focus();
      return;
    }
    setRate(parsed.bp);
  });

  rateForm.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeRateEditor();
  });

  document.getElementById('rate-cancel').addEventListener('click', closeRateEditor);

  document.getElementById('rate-reset').addEventListener('click', function () {
    setRate(WHT.DEFAULT_RATE_BP);
  });

  function showError(message) {
    results.hidden = true;
    error.textContent = message;
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }

  // Pressing Enter in the field submits with the first button ("Calculate tax from total").
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var direction = DIRECTIONS[(e.submitter && e.submitter.value) || 'total'];
    var parsed = WHT.parseAmount(input.value);
    if (parsed.error) return showError(ERRORS[parsed.error]);

    var r = direction.calc(parsed.cents, rateBp);
    if (r.error) return showError(ERRORS[r.error]);

    error.hidden = true;
    input.removeAttribute('aria-invalid');
    show('direction', direction.label);
    show('total', WHT.formatLe(r.total));
    show('tax-label', 'Tax (' + WHT.formatRate(rateBp) + ')');
    show('tax', WHT.formatLe(r.tax));
    show('rest', WHT.formatLe(r.rest));
    results.hidden = false;
  });

  renderRate();

  // Offline support. Service workers need http(s), so skip when opened as a file.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      return reg.update();
    }).catch(function () {}); // offline: keep using the cached version
  }
})();
