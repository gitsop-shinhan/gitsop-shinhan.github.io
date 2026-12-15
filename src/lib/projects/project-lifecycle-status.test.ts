import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveProjectLifecycleStatusFromDates } from './project-lifecycle-status.ts';

test('resolveProjectLifecycleStatusFromDates keeps same-day projects in progress on that day', () => {
  const status = resolveProjectLifecycleStatusFromDates({
    startDate: '2026-03-27',
    endDate: '2026-03-27',
    nowTimestamp: new Date('2026-03-27T00:00:00+09:00').getTime(),
  });

  assert.equal(status, 'in_progress');
});

test('resolveProjectLifecycleStatusFromDates marks a future start date as scheduled', () => {
  const status = resolveProjectLifecycleStatusFromDates({
    startDate: '2026-03-28',
    endDate: '2026-03-28',
    nowTimestamp: new Date('2026-03-27T00:00:00+09:00').getTime(),
  });

  assert.equal(status, 'scheduled');
});

test('resolveProjectLifecycleStatusFromDates marks a past end date as completed', () => {
  const status = resolveProjectLifecycleStatusFromDates({
    startDate: '2026-03-26',
    endDate: '2026-03-26',
    nowTimestamp: new Date('2026-03-27T00:00:00+09:00').getTime(),
  });

  assert.equal(status, 'completed');
});

test('resolveProjectLifecycleStatusFromDates accepts dotted date-only values', () => {
  const status = resolveProjectLifecycleStatusFromDates({
    startDate: '2026.03.27',
    endDate: '2026.03.27',
    nowTimestamp: new Date('2026-03-27T00:00:00+09:00').getTime(),
  });

  assert.equal(status, 'in_progress');
});
