// Sierra Leone withholding tax (WHT) calculation. Pure functions, no DOM.
// All money is handled as integer cents; intermediate products use BigInt so
// rounding is exact for every accepted amount.
(function (root) {
  'use strict';

  var RATE_PER_MILLE = 65n; // 6.5%
  var MAX_CENTS = 99999999999999; // Le 999,999,999,999.99
  var MAX_INT_DIGITS = 12;

  // Integer division of n by d, rounding halves up (n, d positive BigInt).
  function roundDiv(n, d) {
    return (n * 2n + d) / (2n * d);
  }

  // Parse user text into integer cents.
  // Returns { cents } or { error } where error is one of:
  // 'empty', 'not-a-number', 'not-positive', 'too-many-decimals', 'too-large'.
  function parseAmount(str) {
    var s = String(str == null ? '' : str).replace(/[\s,]/g, '');
    if (s === '') return { error: 'empty' };

    var m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(s);
    if (!m || (m[2] === '' && !m[3])) return { error: 'not-a-number' };

    var intPart = m[2].replace(/^0+/, '');
    var frac = m[3] || '';
    if (frac.length > 2) return { error: 'too-many-decimals' };
    if (intPart.length > MAX_INT_DIGITS) return { error: 'too-large' };

    var cents = Number(intPart || '0') * 100 + Number((frac + '00').slice(0, 2));
    if (m[1] === '-' || cents === 0) return { error: 'not-positive' };
    if (cents > MAX_CENTS) return { error: 'too-large' };
    return { cents: cents };
  }

  // "Calculate tax from total": the amount is the total,
  // tax = 6.5% of total, rest = total - tax.
  function fromTotal(totalCents) {
    var tax = Number(roundDiv(BigInt(totalCents) * RATE_PER_MILLE, 1000n));
    return { total: totalCents, tax: tax, rest: totalCents - tax };
  }

  // "Add tax to total": the amount is what is left after tax,
  // total = rest / 0.935, tax = total - rest.
  function fromRest(restCents) {
    var total = Number(roundDiv(BigInt(restCents) * 1000n, 1000n - RATE_PER_MILLE));
    return { total: total, tax: total - restCents, rest: restCents };
  }

  var groupFormat = new Intl.NumberFormat('en-US');

  // 250000000 -> "Le 2,500,000.00"
  function formatLe(cents) {
    var c = BigInt(cents);
    var frac = String(c % 100n);
    return 'Le ' + groupFormat.format(c / 100n) + '.' + (frac.length < 2 ? '0' + frac : frac);
  }

  var api = {
    RATE_PERCENT: '6.5%',
    parseAmount: parseAmount,
    fromTotal: fromTotal,
    fromRest: fromRest,
    formatLe: formatLe
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.WHT = api;
  }
})(this);
