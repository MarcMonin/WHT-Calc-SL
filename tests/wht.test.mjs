import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { DEFAULT_RATE_BP, DEFAULT_GST_BP, parseAmount, parseRate, formatRate, fromTotal, fromNet, formatAmount, formatLe } = require('../app/wht.js');

const BP = DEFAULT_RATE_BP; // 6.5%
const GST = DEFAULT_GST_BP; // 15%

test('parseAmount accepts valid amounts', () => {
  assert.deepEqual(parseAmount('1000'), { cents: 100000 });
  assert.deepEqual(parseAmount('1,500.50'), { cents: 150050 });
  assert.deepEqual(parseAmount(' 123.4 '), { cents: 12340 });
  assert.deepEqual(parseAmount('.5'), { cents: 50 });
  assert.deepEqual(parseAmount('0.01'), { cents: 1 });
  assert.deepEqual(parseAmount('999999999999.99'), { cents: 99999999999999 });
});

test('parseAmount rejects invalid amounts', () => {
  assert.deepEqual(parseAmount(''), { error: 'empty' });
  assert.deepEqual(parseAmount('   '), { error: 'empty' });
  assert.deepEqual(parseAmount('abc'), { error: 'not-a-number' });
  assert.deepEqual(parseAmount('1e5'), { error: 'not-a-number' });
  assert.deepEqual(parseAmount('.'), { error: 'not-a-number' });
  assert.deepEqual(parseAmount('0'), { error: 'not-positive' });
  assert.deepEqual(parseAmount('0.00'), { error: 'not-positive' });
  assert.deepEqual(parseAmount('-50'), { error: 'not-positive' });
  assert.deepEqual(parseAmount('10.555'), { error: 'too-many-decimals' });
  assert.deepEqual(parseAmount('1000000000000'), { error: 'too-large' });
});

// Old "add tax to total" formula, kept to prove results without GST did not change.
const oldRestTotal = (rest, bp) => {
  const n = BigInt(rest) * 10000n, d = 10000n - BigInt(bp);
  return Number((n * 2n + d) / (2n * d));
};

test('fromTotal matches spec examples', () => {
  assert.deepEqual(fromTotal(100000, BP), { total: 100000, gst: 0, wht: 6500, net: 93500 });
  assert.deepEqual(fromTotal(12345, BP), { total: 12345, gst: 0, wht: 802, net: 11543 });
  assert.deepEqual(fromTotal(250000000, BP), { total: 250000000, gst: 0, wht: 16250000, net: 233750000 });
});

test('fromTotal rounds halves up', () => {
  // 0.10 * 6.5% = 0.0065 -> 0.01; 0.07 * 6.5% = 0.00455 -> 0.00
  assert.equal(fromTotal(10, BP).wht, 1);
  assert.equal(fromTotal(7, BP).wht, 0);
  // 1.00 * 6.5% = 0.065 -> 0.07, so typing "1" in Total gives Net 0.93
  assert.equal(fromTotal(100, BP).net, 93);
});

test('custom rates', () => {
  assert.deepEqual(fromTotal(100000, 725), { total: 100000, gst: 0, wht: 7250, net: 92750 });
  assert.deepEqual(fromNet(93000, 700), { total: 100000, gst: 0, wht: 7000, net: 93000 });
});

test('fromNet matches spec examples', () => {
  assert.deepEqual(fromNet(93500, BP), { total: 100000, gst: 0, wht: 6500, net: 93500 });
  assert.deepEqual(fromNet(10000, BP), { total: 10695, gst: 0, wht: 695, net: 10000 });
});

test('GST examples', () => {
  assert.deepEqual(fromTotal(100000, BP, GST), { total: 100000, gst: 15000, wht: 6500, net: 108500 });
  assert.deepEqual(fromTotal(12345, BP, GST), { total: 12345, gst: 1852, wht: 802, net: 13395 });
  assert.deepEqual(fromNet(108500, BP, GST), { total: 100000, gst: 15000, wht: 6500, net: 108500 });
  // No total gives exactly 100.00, so the WHT absorbs the cent (5.99 -> 6.00).
  assert.deepEqual(fromNet(10000, BP, GST), { total: 9217, gst: 1383, wht: 600, net: 10000 });
  assert.deepEqual(fromTotal(100000, BP, 1800), { total: 100000, gst: 18000, wht: 6500, net: 111500 });
});

test('results above the maximum are rejected', () => {
  assert.deepEqual(fromNet(99999999999999, 9999), { error: 'result-too-large' });
  // At 6.5% the largest net that still fits is Le 934,999,999,999.99
  assert.deepEqual(fromNet(93499999999999, BP), { total: 99999999999999, gst: 0, wht: 6500000000000, net: 93499999999999 });
  assert.deepEqual(fromNet(93500000000000, BP), { error: 'result-too-large' });
  // GST can push the net over the maximum when typing the total
  assert.deepEqual(fromTotal(99999999999999, BP, 9999), { error: 'result-too-large' });
  assert.equal(fromTotal(99999999999999, BP).error, undefined);
});

test('without GST, fromNet gives the same total as before', () => {
  for (const bp of [1, 650, 725, 5000, 9999]) {
    for (let c = 1; c <= 20000; c++) {
      assert.equal(fromNet(c, bp).total, oldRestTotal(c, bp), `changed for ${c} at ${bp}`);
    }
  }
});

test('total + GST - WHT always equals net, taxes never negative', () => {
  const amounts = [];
  for (let c = 1; c <= 10000; c++) amounts.push(c);
  for (let i = 0; i < 2000; i++) amounts.push(1 + Math.floor(Math.random() * 99999999999999));
  amounts.push(99999999999999);
  const rates = [[1, 0], [650, 0], [725, 0], [5000, 0], [9999, 0], [650, 1500], [1, 9999], [9999, 1], [650, 1]];
  for (const [w, g] of rates) {
    for (const c of amounts) {
      for (const r of [fromTotal(c, w, g), fromNet(c, w, g)]) {
        if (r.error) {
          assert.equal(r.error, 'result-too-large');
          continue;
        }
        const ok = Number.isSafeInteger(r.total) && r.total >= 1 && r.total <= 99999999999999 &&
          r.net >= 0 && r.net <= 99999999999999 && r.wht >= 0 && r.gst >= 0;
        assert.ok(ok, `bad result for ${c} at ${w}/${g}: ${JSON.stringify(r)}`);
        assert.equal(r.total + r.gst - r.wht, r.net, `mismatch for ${c} at ${w}/${g}`);
      }
    }
  }
});

test('typing the net gives exact taxes whenever a total allows it', () => {
  for (const [w, g] of [[650, 1500], [650, 0], [725, 1800]]) {
    for (let B = 1; B <= 20000; B++) {
      const net = fromTotal(B, w, g).net;
      const r = fromNet(net, w, g);
      const exact = fromTotal(r.total, w, g);
      assert.deepEqual(r, exact, `inexact for net ${net} at ${w}/${g}`);
    }
  }
});

test('formatLe', () => {
  assert.equal(formatLe(1), 'Le 0.01');
  assert.equal(formatLe(100000), 'Le 1,000.00');
  assert.equal(formatLe(250000000), 'Le 2,500,000.00');
  assert.equal(formatLe(99999999999999), 'Le 999,999,999,999.99');
  assert.equal(formatAmount(100000), '1,000.00');
  assert.equal(formatAmount(5), '0.05');
});

test('parseRate accepts valid rates', () => {
  assert.deepEqual(parseRate('7'), { bp: 700 });
  assert.deepEqual(parseRate('7.25'), { bp: 725 });
  assert.deepEqual(parseRate('7.5%'), { bp: 750 });
  assert.deepEqual(parseRate(' 6.5 '), { bp: 650 });
  assert.deepEqual(parseRate('0.01'), { bp: 1 });
  assert.deepEqual(parseRate('99.99 %'), { bp: 9999 });
});

test('parseRate rejects invalid rates', () => {
  assert.deepEqual(parseRate(''), { error: 'empty' });
  assert.deepEqual(parseRate('%'), { error: 'empty' });
  assert.deepEqual(parseRate('abc'), { error: 'not-a-number' });
  assert.deepEqual(parseRate('0'), { error: 'out-of-range' });
  assert.deepEqual(parseRate('100'), { error: 'out-of-range' });
  assert.deepEqual(parseRate('-3'), { error: 'out-of-range' });
  assert.deepEqual(parseRate('7.125'), { error: 'too-many-decimals' });
});

test('formatRate', () => {
  assert.equal(formatRate(650), '6.5%');
  assert.equal(formatRate(700), '7%');
  assert.equal(formatRate(725), '7.25%');
  assert.equal(formatRate(1), '0.01%');
  assert.equal(formatRate(9999), '99.99%');
});
