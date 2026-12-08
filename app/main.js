// Calculator screen: reads the amount, validates it and shows the results.
(function () {
  'use strict';

  var ERRORS = {
    'empty': 'Enter an amount.',
    'not-a-number': 'Enter a number, like 1500 or 1,500.50.',
    'not-positive': 'The amount must be greater than zero.',
    'too-many-decimals': 'Use at most 2 decimal places.',
    'too-large': 'That amount is too large (max Le 999,999,999,999.99).'
  };

  var DIRECTIONS = {
    total: { calc: WHT.fromTotal, label: 'Tax taken from the total' },
    rest: { calc: WHT.fromRest, label: 'Tax added to the total' }
  };

  var form = document.getElementById('calc');
  var input = document.getElementById('amount');
  var error = document.getElementById('error');
  var results = document.getElementById('results');

  function show(id, text) {
    document.getElementById(id).textContent = text;
  }

  // Pressing Enter in the field submits with the first button ("Calculate tax from total").
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var direction = DIRECTIONS[(e.submitter && e.submitter.value) || 'total'];
    var parsed = WHT.parseAmount(input.value);

    if (parsed.error) {
      results.hidden = true;
      error.textContent = ERRORS[parsed.error];
      error.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }

    var r = direction.calc(parsed.cents);
    error.hidden = true;
    input.removeAttribute('aria-invalid');
    show('direction', direction.label);
    show('total', WHT.formatLe(r.total));
    show('tax', WHT.formatLe(r.tax));
    show('rest', WHT.formatLe(r.rest));
    results.hidden = false;
  });

  // Offline support. Service workers need http(s), so skip when opened as a file.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      return reg.update();
    }).catch(function () {}); // offline: keep using the cached version
  }
})();
