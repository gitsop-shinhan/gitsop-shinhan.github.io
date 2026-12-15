import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMilestoneTimelineHeader } from './milestone-timeline-header.ts';

test('quarter header groups anchor to weekly month boundaries near the first day', () => {
  const referenceDate = new Date(2026, 2, 2);
  const header = buildMilestoneTimelineHeader('quarter', referenceDate, referenceDate);

  assert.deepEqual(
    header.headerGroups.map((group) => ({
      label: group.label,
      spanDays: group.spanDays,
    })),
    [
      { label: '2026/02', spanDays: 35 },
      { label: '2026/03', spanDays: 35 },
      { label: '2026/04', spanDays: 14 },
    ],
  );
});

test('quarter header cells are weekly segments and label only mondays', () => {
  const referenceDate = new Date(2026, 2, 30);
  const header = buildMilestoneTimelineHeader('quarter', referenceDate, referenceDate);

  assert.deepEqual(
    header.headerCells.map((cell) => ({
      spanDays: cell.spanDays,
      label: cell.label,
    })),
    [
      { spanDays: 7, label: '23' },
      { spanDays: 7, label: '2' },
      { spanDays: 7, label: '9' },
      { spanDays: 7, label: '16' },
      { spanDays: 7, label: '23' },
      { spanDays: 7, label: '30' },
      { spanDays: 7, label: '6' },
      { spanDays: 7, label: '13' },
      { spanDays: 7, label: '20' },
      { spanDays: 7, label: '27' },
      { spanDays: 7, label: '4' },
      { spanDays: 7, label: '11' },
    ],
  );
});

test('year header groups use actual month lengths instead of two-week bucket counts', () => {
  const referenceDate = new Date(2026, 2, 30);
  const header = buildMilestoneTimelineHeader('year', referenceDate, referenceDate);

  assert.deepEqual(
    header.headerGroups.slice(0, 5).map((group) => ({
      label: group.label,
      spanDays: group.spanDays,
    })),
    [
      { label: '2025/11', spanDays: 30 },
      { label: '2025/12', spanDays: 31 },
      { label: '2026/01', spanDays: 31 },
      { label: '2026/02', spanDays: 28 },
      { label: '2026/03', spanDays: 31 },
    ],
  );
});

test('year header cells label only monday and keep two-week intervals', () => {
  const referenceDate = new Date(2026, 2, 30);
  const header = buildMilestoneTimelineHeader('year', referenceDate, referenceDate);

  const labeledDates = header.headerCells
    .filter((cell) => Boolean(cell.label))
    .map((cell) => {
      const dateText = cell.key.replace('year-', '');
      return new Date(`${dateText}T00:00:00`);
    });

  assert.ok(labeledDates.length > 1);
  labeledDates.forEach((date) => {
    assert.equal(date.getDay(), 1);
  });

  for (let index = 1; index < labeledDates.length; index += 1) {
    const prev = labeledDates[index - 1] as Date;
    const current = labeledDates[index] as Date;
    const dayDiff = Math.round((current.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000));
    assert.equal(dayDiff, 14);
  }
});

test('month header marks saturday/sunday independently and only uses week divider at week boundaries', () => {
  const referenceDate = new Date(2026, 1, 18);
  const header = buildMilestoneTimelineHeader('month', referenceDate, referenceDate);

  const friday = header.headerCells.find((cell) => cell.key === 'month-2026-02-06');
  const saturday = header.headerCells.find((cell) => cell.key === 'month-2026-02-07');
  const sunday = header.headerCells.find((cell) => cell.key === 'month-2026-02-08');
  const endBoundary = header.headerCells.find((cell) => cell.key === 'month-2026-03-12');

  assert.ok(friday);
  assert.ok(saturday);
  assert.ok(sunday);
  assert.ok(endBoundary);

  assert.equal(friday.isSaturday, false);
  assert.equal(friday.isSunday, false);
  assert.equal(friday.isWeekDivider, false);

  assert.equal(saturday.isSaturday, true);
  assert.equal(saturday.isSunday, false);
  assert.equal(saturday.isWeekDivider, true);

  assert.equal(sunday.isSaturday, false);
  assert.equal(sunday.isSunday, true);
  assert.equal(sunday.isWeekDivider, false);

  assert.equal(endBoundary.isWeekDivider, true);
});
