import assert from 'node:assert/strict';
import test from 'node:test';
import type { TimelineRenderedBar, TimelineRenderedRow } from './timeline-render-metrics';
import { resolveTimelineOffscreenState } from './timeline-offscreen-state';

const createRenderedBar = (overrides: Partial<TimelineRenderedBar> = {}): TimelineRenderedBar => ({
  leftPercent: 0,
  widthPercent: 10,
  tone: 'ticket',
  layout: 'tight',
  renderedLeftPercent: 0,
  renderedLeftPx: 0,
  renderedDurationLeftPx: 0,
  renderedWidthPercent: 10,
  renderedWidthPx: 100,
  renderedContentWidthPx: 100,
  ...overrides,
});

const createRow = (overrides: Partial<TimelineRenderedRow> = {}): TimelineRenderedRow => ({
  key: 'row-1',
  milestoneId: 'm-1',
  label: '테스트',
  kind: 'ticket',
  depth: 1,
  status: 'in_progress',
  ...overrides,
});

test('sets offscreenFlag=1 for fully hidden viewport-left bars', () => {
  const row = createRow({
    renderedBar: createRenderedBar({
      renderedLeftPx: 100,
      renderedWidthPx: 40,
      renderedContentWidthPx: 40,
    }),
  });

  const result = resolveTimelineOffscreenState({
    row,
    timelineScrollLeft: 160,
    timelineViewportWidth: 120,
  });

  assert.deepEqual(result, {
    offscreenFlag: 1,
    direction: 'left',
    source: 'viewport',
  });
});

test('sets offscreenFlag=1 for fully hidden viewport-right bars', () => {
  const row = createRow({
    renderedBar: createRenderedBar({
      renderedLeftPx: 420,
      renderedWidthPx: 60,
      renderedContentWidthPx: 60,
    }),
  });

  const result = resolveTimelineOffscreenState({
    row,
    timelineScrollLeft: 200,
    timelineViewportWidth: 120,
  });

  assert.deepEqual(result, {
    offscreenFlag: 1,
    direction: 'right',
    source: 'viewport',
  });
});

test('keeps offscreenFlag=0 when bar is partially visible in viewport', () => {
  const row = createRow({
    renderedBar: createRenderedBar({
      renderedLeftPx: 250,
      renderedWidthPx: 100,
      renderedContentWidthPx: 100,
    }),
  });

  const result = resolveTimelineOffscreenState({
    row,
    timelineScrollLeft: 300,
    timelineViewportWidth: 120,
  });

  assert.deepEqual(result, { offscreenFlag: 0 });
});

test('uses rendered content width to avoid false fully-hidden detection', () => {
  const row = createRow({
    renderedBar: createRenderedBar({
      renderedLeftPx: 240,
      renderedWidthPx: 40,
      renderedContentWidthPx: 200,
    }),
  });

  const result = resolveTimelineOffscreenState({
    row,
    timelineScrollLeft: 300,
    timelineViewportWidth: 60,
  });

  assert.deepEqual(result, { offscreenFlag: 0 });
});

test('uses date-window source and anchor date for left/right rows without rendered bars', () => {
  const leftRow = createRow({
    renderedBar: undefined,
    offscreenDirection: 'left',
    startDate: '2026-01-01',
    endDate: '2026-01-11',
  });
  const rightRow = createRow({
    renderedBar: undefined,
    offscreenDirection: 'right',
    startDate: '2026-03-01',
    endDate: '2026-03-11',
  });

  const left = resolveTimelineOffscreenState({
    row: leftRow,
    timelineScrollLeft: 0,
    timelineViewportWidth: 100,
  });
  const right = resolveTimelineOffscreenState({
    row: rightRow,
    timelineScrollLeft: 0,
    timelineViewportWidth: 100,
  });

  assert.deepEqual(left, {
    offscreenFlag: 1,
    direction: 'left',
    source: 'date_window',
    anchorDate: '2026-01-11',
  });
  assert.deepEqual(right, {
    offscreenFlag: 1,
    direction: 'right',
    source: 'date_window',
    anchorDate: '2026-03-01',
  });
});

test('keeps offscreenFlag=0 when date-window direction has no anchor date', () => {
  const row = createRow({
    renderedBar: undefined,
    offscreenDirection: 'right',
    startDate: undefined,
    endDate: '2026-04-20',
  });

  const result = resolveTimelineOffscreenState({
    row,
    timelineScrollLeft: 0,
    timelineViewportWidth: 120,
  });

  assert.deepEqual(result, { offscreenFlag: 0 });
});
