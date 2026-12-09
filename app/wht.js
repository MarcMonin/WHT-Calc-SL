// Sierra Leone withholding tax (WHT) and optional GST calculation. Pure functions, no DOM.
// All money is handled as integer cents; intermediate products use BigInt so
// rounding is exact for every accepted amount.
(function (root) {
  'use strict';

  var DEFAULT_RATE_BP = 650; // WHT 6.5%, in basis points (1 bp = 0.01%)
  var DEFAULT_GST_BP = 1500; // GST 15%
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

  // Taxes on a total B (cents) at WHT rate w and GST rate g (basis points,
  // g = 0 when GST is off): GST is added on top, WHT is taken from B.
  function split(B, w, g) {
    var gst = roundDiv(B * g, 10000n);
    var wht = roundDiv(B * w, 10000n);
    return { total: B, gst: gst, wht: wht, net: B + gst - wht };
  }

  function toNumbers(r) {
    return { total: Number(r.total), gst: Number(r.gst), wht: Number(r.wht), net: Number(r.net) };
  }

  // The user typed the total: net = total + GST - WHT.
  // Returns { error: 'result-too-large' } when the net would exceed the maximum amount.
  function fromTotal(totalCents, whtBp, gstBp) {
    var r = split(BigInt(totalCents), BigInt(whtBp), BigInt(gstBp || 0));
    if (r.net > BigInt(MAX_CENTS)) return { error: 'result-too-large' };
    return toNumbers(r);
  }

  // The user typed the net: find the total that leaves exactly that net, so
  // both taxes match their rates. Rounding means one may not exist; then the
  // WHT absorbs the one-cent difference so the values still add up.
  // Returns { error: 'result-too-large' } when the total would exceed the maximum amount.
  function fromNet(netCents, whtBp, gstBp) {
    var N = BigInt(netCents), w = BigInt(whtBp), g = BigInt(gstBp || 0);
    var B0 = roundDiv(N * 10000n, 10000n + g - w);
    var tries = [B0, B0 - 1n, B0 + 1n];
    for (var i = 0; i < tries.length; i++) {
      var B = tries[i];
      if (B < 1n || B > BigInt(MAX_CENTS)) continue;
      var r = split(B, w, g);
      if (r.net === N) return toNumbers(r);
    }
    if (B0 > BigInt(MAX_CENTS)) return { error: 'result-too-large' };
    var gst = roundDiv(B0 * g, 10000n);
    return toNumbers({ total: B0, gst: gst, wht: B0 + gst - N, net: N });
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
