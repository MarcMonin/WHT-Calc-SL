// Sierra Leone withholding tax (WHT) and optional GST calculation. Pure functions, no DOM.
// All money is handled as integer cents; intermediate products use BigInt so
// rounding is exact for every accepted amount.
(function (root) {
  'use strict';

  var DEFAULT_RATE_BP = 650; // 6.5%, in basis points (1 bp = 0.01%)
  var DEFAULT_GST_BP = 1500; // 15%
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

  function isValidRateBp(bp) {
    return Number.isInteger(bp) && bp > 0 && bp < 10000;
  }

  // Parse a rate like "7", "7.25" or "7.5%" into basis points.
  // Returns { bp } or { error } where error is one of:
  // 'empty', 'not-a-number', 'out-of-range', 'too-many-decimals'.
  function parseRate(str) {
    var s = String(str == null ? '' : str).trim().replace(/\s*%$/, '');
    if (s === '') return { error: 'empty' };

    var m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(s);
    if (!m || (m[2] === '' && !m[3])) return { error: 'not-a-number' };

    var intPart = m[2].replace(/^0+/, '');
    var frac = m[3] || '';
    if (frac.length > 2) return { error: 'too-many-decimals' };
    if (m[1] === '-' || intPart.length > 2) return { error: 'out-of-range' };

    var bp = Number(intPart || '0') * 100 + Number((frac + '00').slice(0, 2));
    if (!isValidRateBp(bp)) return { error: 'out-of-range' };
    return { bp: bp };
  }

  // 650 -> "6.5%", 700 -> "7%", 725 -> "7.25%"
  function formatRate(bp) {
    var frac = String(bp % 100 + 100).slice(1).replace(/0+$/, '');
    return Math.floor(bp / 100) + (frac ? '.' + frac : '') + '%';
  }

  // WHT and GST are both deducted from the total, so together they must stay under 100%.
  function ratesTooHigh(whtBp, gstBp) {
    return whtBp + gstBp >= 10000;
  }

  // "Total" mode: the amount is the total.
  // tax (WHT) = wht x total, gst = gst x total, rest = total - tax - gst.
  // gstBp is optional (0 = no GST). Returns { total, tax, gst, rest }
  // or { error: 'rates-too-high' }.
  function fromTotal(totalCents, whtBp, gstBp) {
    gstBp = gstBp || 0;
    if (ratesTooHigh(whtBp, gstBp)) return { error: 'rates-too-high' };
    var t = BigInt(totalCents);
    var tax = Number(roundDiv(t * BigInt(whtBp), 10000n));
    var gst = gstBp ? Number(roundDiv(t * BigInt(gstBp), 10000n)) : 0;
    return { total: totalCents, tax: tax, gst: gst, rest: totalCents - tax - gst };
  }

  // "To pay" mode: the amount is what is left after tax.
  // total = rest / (1 - wht - gst), tax = wht x total, gst = total - rest - tax.
  // Without GST, tax = total - rest. The derived value absorbs rounding so the
  // parts always add up to the total exactly.
  // Returns { error: 'rates-too-high' } or { error: 'result-too-large' } when
  // the total would exceed the maximum amount.
  function fromRest(restCents, whtBp, gstBp) {
    gstBp = gstBp || 0;
    if (ratesTooHigh(whtBp, gstBp)) return { error: 'rates-too-high' };
    var total = roundDiv(BigInt(restCents) * 10000n, 10000n - BigInt(whtBp) - BigInt(gstBp));
    if (total > BigInt(MAX_CENTS)) return { error: 'result-too-large' };
    total = Number(total);
    if (!gstBp) return { total: total, tax: total - restCents, gst: 0, rest: restCents };
    var tax = Number(roundDiv(BigInt(total) * BigInt(whtBp), 10000n));
    var gst = total - restCents - tax;
    if (gst < 0) { tax += gst; gst = 0; } // tiny amounts: never show a negative GST
    return { total: total, tax: tax, gst: gst, rest: restCents };
  }

  var groupFormat = new Intl.NumberFormat('en-US');

  // 250000000 -> "2,500,000.00"
  function formatAmount(cents) {
    var c = BigInt(cents);
    var frac = String(c % 100n);
    return groupFormat.format(c / 100n) + '.' + (frac.length < 2 ? '0' + frac : frac);
  }

  // 250000000 -> "Le 2,500,000.00"
  function formatLe(cents) {
    return 'Le ' + formatAmount(cents);
  }

  var api = {
    DEFAULT_RATE_BP: DEFAULT_RATE_BP,
    DEFAULT_GST_BP: DEFAULT_GST_BP,
    isValidRateBp: isValidRateBp,
    parseAmount: parseAmount,
    parseRate: parseRate,
    formatRate: formatRate,
    fromTotal: fromTotal,
    fromNet: fromNet,
    formatAmount: formatAmount,
    formatLe: formatLe
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.WHT = api;
  }
})(this);
