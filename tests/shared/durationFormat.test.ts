import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDurationHours } from '../../shared/durationFormat';

test('duration rounds elapsed time up to a whole minute', () => {
  assert.equal(formatDurationHours(0), '0m');
  assert.equal(formatDurationHours(0.0001), '1m');
  assert.equal(formatDurationHours(1 / 60), '1m');
  assert.equal(formatDurationHours(1 + 1.01 / 60), '1h 2m');
});

test('duration carries rounded minutes into the correct larger unit', () => {
  assert.equal(formatDurationHours(24 - 1 / 3600), '1d');
  assert.equal(formatDurationHours(24 - 1 / 3600), '1d');
  assert.equal(formatDurationHours(24 * 30 - 1 / 3600), '1mo');
  assert.equal(formatDurationHours(24 * 30), '1mo');
  assert.equal(formatDurationHours(24 * 365 - 1 / 3600), '1y');
  assert.equal(formatDurationHours(24 * 365), '1y');
});

test('duration uses calendar-like fixed unit sizes and at most two units', () => {
  assert.equal(formatDurationHours(24 * 31), '1mo 1d');
  assert.equal(formatDurationHours(24 * 365 + 24 * 30 + 24), '1y 1mo');
  assert.equal(formatDurationHours(24 * 365 * 12), '12y');
});

test('duration rejects negative and non-finite inputs', () => {
  for (const value of [-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.throws(() => formatDurationHours(value), RangeError);
  }
});



