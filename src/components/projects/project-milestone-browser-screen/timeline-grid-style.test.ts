import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveTimelineGridBackgroundStyle } from './timeline-grid-style.ts';

test('month scale grid uses weekly divider spacing aligned to sunday', () => {
  const style = resolveTimelineGridBackgroundStyle({
    selectedScale: 'month',
    baseTimelineDayWidth: 40,
    windowStartDate: '2026-02-03',
  });

  assert.equal(style.backgroundSize, '280px 100%');
  assert.equal(style.backgroundPositionX, '200px');
});

test('quarter scale grid draws lines from provided weekly boundary offsets', () => {
  const style = resolveTimelineGridBackgroundStyle({
    selectedScale: 'quarter',
    baseTimelineDayWidth: 10,
    windowStartDate: '2026-02-03',
    intervalBoundaryOffsetsDays: [7, 14, 21],
  });

  assert.equal(style.backgroundSize, '100% 100%');
  assert.equal(style.backgroundRepeat, 'no-repeat');
  assert.match(String(style.backgroundImage), /70px/);
  assert.match(String(style.backgroundImage), /140px/);
  assert.match(String(style.backgroundImage), /210px/);
});

test('year scale grid draws lines from provided bi-weekly boundary offsets', () => {
  const style = resolveTimelineGridBackgroundStyle({
    selectedScale: 'year',
    baseTimelineDayWidth: 4,
    windowStartDate: '2026-02-03',
    intervalBoundaryOffsetsDays: [14, 28, 42],
  });

  assert.equal(style.backgroundSize, '100% 100%');
  assert.equal(style.backgroundRepeat, 'no-repeat');
  assert.match(String(style.backgroundImage), /56px/);
  assert.match(String(style.backgroundImage), /112px/);
  assert.match(String(style.backgroundImage), /168px/);
});
