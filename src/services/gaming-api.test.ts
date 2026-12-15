import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-expect-error node strip-types requires explicit .ts extension here.
import {
  resolveGamificationDailyStatsDateRange,
  splitGamificationDailyStatsDateRange,
} from './gaming-api-range.ts';

test('resolveGamificationDailyStatsDateRange uses calendar-week boundaries around the target year', () => {
  assert.deepEqual(resolveGamificationDailyStatsDateRange(2026), {
    from: '2025-12-29',
    to: '2027-01-03',
  });
});

test('splitGamificationDailyStatsDateRange splits the annual calendar range into 9-week chunks', () => {
  assert.deepEqual(splitGamificationDailyStatsDateRange({
    from: '2025-12-29',
    to: '2027-01-03',
  }), [
    { from: '2025-12-29', to: '2026-03-01' },
    { from: '2026-03-02', to: '2026-05-03' },
    { from: '2026-05-04', to: '2026-07-05' },
    { from: '2026-07-06', to: '2026-09-06' },
    { from: '2026-09-07', to: '2026-11-08' },
    { from: '2026-11-09', to: '2027-01-03' },
  ]);
});
