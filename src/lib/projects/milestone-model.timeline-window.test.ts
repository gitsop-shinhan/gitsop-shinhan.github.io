import assert from 'node:assert/strict';
import test from 'node:test';
import { shiftTimelineWindow } from './milestone-model.ts';

const toIsoDay = (value: Date) => {
  const year = String(value.getFullYear());
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

test('month timeline shift moves by one month', () => {
  const referenceDate = new Date('2026-01-15T00:00:00');

  assert.equal(toIsoDay(shiftTimelineWindow(referenceDate, 'month', 'next')), '2026-02-01');
  assert.equal(toIsoDay(shiftTimelineWindow(referenceDate, 'month', 'prev')), '2025-12-01');
});

test('quarter timeline shift moves by three months', () => {
  const referenceDate = new Date('2026-01-15T00:00:00');

  assert.equal(toIsoDay(shiftTimelineWindow(referenceDate, 'quarter', 'next')), '2026-04-01');
  assert.equal(toIsoDay(shiftTimelineWindow(referenceDate, 'quarter', 'prev')), '2025-10-01');
});

test('year timeline shift moves by one year', () => {
  const referenceDate = new Date('2026-01-15T00:00:00');

  assert.equal(toIsoDay(shiftTimelineWindow(referenceDate, 'year', 'next')), '2027-01-01');
  assert.equal(toIsoDay(shiftTimelineWindow(referenceDate, 'year', 'prev')), '2025-01-01');
});
