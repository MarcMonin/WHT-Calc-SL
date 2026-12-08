import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseAmount, fromTotal, fromRest, formatLe } = require('../app/wht.js');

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

test('fromTotal matches spec examples', () => {
  assert.deepEqual(fromTotal(100000), { total: 100000, tax: 6500, rest: 93500 });
  assert.deepEqual(fromTotal(12345), { total: 12345, tax: 802, rest: 11543 });
  assert.deepEqual(fromTotal(250000000), { total: 250000000, tax: 16250000, rest: 233750000 });
});

test('fromTotal rounds halves up', () => {
  // 0.10 * 6.5% = 0.0065 -> 0.01; 0.07 * 6.5% = 0.00455 -> 0.00
  assert.equal(fromTotal(10).tax, 1);
  assert.equal(fromTotal(7).tax, 0);
});

test('fromRest matches spec examples', () => {
  assert.deepEqual(fromRest(93500), { total: 100000, tax: 6500, rest: 93500 });
  assert.deepEqual(fromRest(10000), { total: 10695, tax: 695, rest: 10000 });
});

test('tax + rest always equals total', () => {
  const amounts = [];
  for (let c = 1; c <= 10000; c++) amounts.push(c);
  for (let i = 0; i < 2000; i++) amounts.push(1 + Math.floor(Math.random() * 99999999999999));
  amounts.push(99999999999999);
  for (const c of amounts) {
    for (const r of [fromTotal(c), fromRest(c)]) {
      assert.ok(Number.isSafeInteger(r.total) && r.tax >= 0, `bad result for ${c}`);
      assert.equal(r.tax + r.rest, r.total, `mismatch for ${c}`);
    }
  }
});

test('formatLe', () => {
  assert.equal(formatLe(1), 'Le 0.01');
  assert.equal(formatLe(100000), 'Le 1,000.00');
  assert.equal(formatLe(250000000), 'Le 2,500,000.00');
  assert.equal(formatLe(99999999999999), 'Le 999,999,999,999.99');
});
