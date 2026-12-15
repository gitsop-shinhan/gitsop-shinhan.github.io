import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatMilestoneTimelineDateLabel,
  formatMilestoneTimelineRangeLabel,
  formatMilestoneTimelineTodayLabel,
} from './milestone-timeline-tooltips.ts';

test('formatMilestoneTimelineDateLabel renders a date with a weekday for Korean locale', () => {
  assert.equal(
    formatMilestoneTimelineDateLabel('2026-04-01', 'ko'),
    '2026-04-01(수)',
  );
});

test('formatMilestoneTimelineRangeLabel joins start and end dates with weekday labels', () => {
  assert.equal(
    formatMilestoneTimelineRangeLabel('2026-04-01', '2026-04-03', 'ko'),
    '2026-04-01(수) ~ 2026-04-03(금)',
  );
});

test('formatMilestoneTimelineTodayLabel prefixes the formatted date with the provided today label', () => {
  assert.equal(
    formatMilestoneTimelineTodayLabel(new Date('2026-04-01T09:30:00+09:00'), 'ko', '오늘'),
    '오늘: 2026-04-01(수)',
  );
  assert.equal(
    formatMilestoneTimelineTodayLabel(new Date('2026-04-01T00:30:00Z'), 'en', 'Today'),
    'Today: 2026-04-01(Wed)',
  );
});
