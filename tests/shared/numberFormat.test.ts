import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCompactNumber, formatEurCents, formatNumber, formatPercent, formatRatio, formatScore } from '../../shared/numberFormat';

test('formats EU decimal and grouping separators deterministically', () => {
  assert.equal(formatNumber(1234567.5), '1.234.568');
  assert.equal(formatNumber(-0), '0');
  assert.equal(formatEurCents(123456), '1.234,56€');
  assert.equal(formatEurCents(-5), '-0,05€');
  assert.equal(formatEurCents(12345678901234567890n), '123.456.789.012.345.678,90€');
});

test('supports fixed precision, adaptive near-zero detail, and rounded-zero markers', () => {
  assert.equal(formatNumber(1.2, { fractionDigits: 3 }), '1,200');
  assert.equal(formatNumber(0.0000123), '0,00001');
  assert.equal(formatNumber(-0.0000000000001), '>-0,0000000000005');
  assert.equal(formatNumber(0.0001, { maximumFractionDigits: 2, adaptivePrecision: false }), '<0,005');
});

test('scales compact values across rounding boundaries including bigint', () => {
  assert.equal(formatCompactNumber(999999), '1 M');
  assert.equal(formatCompactNumber(999999, { maximumFractionDigits: 0 }), '1 M');
  assert.equal(formatCompactNumber(1234), '1,2 k');
  assert.equal(formatCompactNumber(123456789012345678901234567890n), '123,5 R');
  assert.equal(formatCompactNumber(1234567890123456789012345678901234n), '1.234.567.890.123.456.789.012.345.678.901.234');
});

test('formats normalized ratio, score, and percentage with consistent defaults', () => {
  assert.equal(formatRatio(0.125), '0,125');
  assert.equal(formatScore(0.75), '75/100');
  assert.equal(formatPercent(0.125), '12,5 %');
});

test('validates precision options and unsafe numeric cents', () => {
  assert.throws(() => formatNumber(1, { fractionDigits: 2, minimumFractionDigits: 1 }), RangeError);
  assert.throws(() => formatNumber(1, { minimumFractionDigits: 3, maximumFractionDigits: 2 }), RangeError);
  assert.throws(() => formatEurCents(Number.MAX_SAFE_INTEGER + 1), RangeError);
});


