import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getMilestoneTimelineDayOffset,
  resizeMilestoneTimelineStartDate,
  resizeMilestoneTimelineEndDate,
  shiftMilestoneTimelineDateRange,
} from './milestone-timeline-drag.ts';

test('getMilestoneTimelineDayOffset rounds drag distance to whole days away from zero', () => {
  assert.equal(getMilestoneTimelineDayOffset(19, 40), 0);
  assert.equal(getMilestoneTimelineDayOffset(20, 40), 1);
  assert.equal(getMilestoneTimelineDayOffset(61, 40), 2);
  assert.equal(getMilestoneTimelineDayOffset(-19, 40), 0);
  assert.equal(getMilestoneTimelineDayOffset(-20, 40), -1);
  assert.equal(getMilestoneTimelineDayOffset(-61, 40), -2);
});

test('shiftMilestoneTimelineDateRange keeps duration while moving both boundary dates', () => {
  assert.deepEqual(
    shiftMilestoneTimelineDateRange('2026-04-01', '2026-04-10', 3),
    {
      startDate: '2026-04-04',
      endDate: '2026-04-13',
    },
  );
  assert.deepEqual(
    shiftMilestoneTimelineDateRange('2026-04-01', '2026-04-10', -2),
    {
      startDate: '2026-03-30',
      endDate: '2026-04-08',
    },
  );
});

test('resizeMilestoneTimelineEndDate adjusts only the end date and keeps end >= start', () => {
  assert.deepEqual(
    resizeMilestoneTimelineEndDate('2026-04-01', '2026-04-10', 3),
    {
      startDate: '2026-04-01',
      endDate: '2026-04-13',
    },
  );
  assert.deepEqual(
    resizeMilestoneTimelineEndDate('2026-04-01', '2026-04-10', -2),
    {
      startDate: '2026-04-01',
      endDate: '2026-04-08',
    },
  );
  assert.deepEqual(
    resizeMilestoneTimelineEndDate('2026-04-01', '2026-04-10', -30),
    {
      startDate: '2026-04-01',
      endDate: '2026-04-01',
    },
  );
});

test('resizeMilestoneTimelineStartDate adjusts only the start date and keeps start <= end', () => {
  assert.deepEqual(
    resizeMilestoneTimelineStartDate('2026-04-01', '2026-04-10', -3),
    {
      startDate: '2026-03-29',
      endDate: '2026-04-10',
    },
  );
  assert.deepEqual(
    resizeMilestoneTimelineStartDate('2026-04-01', '2026-04-10', 2),
    {
      startDate: '2026-04-03',
      endDate: '2026-04-10',
    },
  );
  assert.deepEqual(
    resizeMilestoneTimelineStartDate('2026-04-01', '2026-04-10', 30),
    {
      startDate: '2026-04-10',
      endDate: '2026-04-10',
    },
  );
});
