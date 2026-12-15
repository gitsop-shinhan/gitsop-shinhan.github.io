import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canShiftForestQuarterPeriod,
  formatForestQuarterLabel,
  getMinimumForestQuarterPeriod,
  shiftForestQuarterPeriod,
} from './my-forest.ts';

test('getMinimumForestQuarterPeriod returns the quarter from two years earlier', () => {
  assert.deepEqual(
    getMinimumForestQuarterPeriod({ year: 2026, quarter: 2 }),
    { year: 2024, quarter: 2 },
  );
});

test('canShiftForestQuarterPeriod allows movement down to the two-year limit', () => {
  const currentQuarterPeriod = { year: 2026, quarter: 2 } as const;
  const minimumQuarterPeriod = getMinimumForestQuarterPeriod(currentQuarterPeriod);

  assert.equal(
    canShiftForestQuarterPeriod(shiftForestQuarterPeriod(minimumQuarterPeriod, 1), -1, currentQuarterPeriod),
    true,
  );
});

test('canShiftForestQuarterPeriod blocks movement before the two-year limit', () => {
  assert.equal(
    canShiftForestQuarterPeriod({ year: 2024, quarter: 2 }, -1, { year: 2026, quarter: 2 }),
    false,
  );
});

test('quarter labels use the full year across the year boundary', () => {
  const q4 = { year: 2026, quarter: 4 } as const;
  assert.equal(formatForestQuarterLabel(q4), 'Q4 2026');
  assert.equal(formatForestQuarterLabel(shiftForestQuarterPeriod(q4, 1)), 'Q1 2027');
});
