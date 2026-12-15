import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveAutoShiftTimelineWindowDirection,
  resolveAutoShiftTimelineWindowDirectionOnEdge,
} from './timeline-auto-window-shift.ts';

test('returns true when wheel intent is leftward at left edge', () => {
  const result = resolveAutoShiftTimelineWindowDirection({
    deltaX: -36,
    deltaY: 0,
    shiftKey: false,
    scrollLeft: 0,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 1_000,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });

  assert.equal(result, 'prev');
});

test('returns false when not at left edge', () => {
  const result = resolveAutoShiftTimelineWindowDirection({
    deltaX: -48,
    deltaY: 0,
    shiftKey: false,
    scrollLeft: 24,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 2_000,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });

  assert.equal(result, undefined);
});

test('returns true for shift-wheel vertical input at left edge', () => {
  const result = resolveAutoShiftTimelineWindowDirection({
    deltaX: 0,
    deltaY: -60,
    shiftKey: true,
    scrollLeft: 0,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 3_000,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });

  assert.equal(result, 'prev');
});

test('returns false during cooldown interval', () => {
  const result = resolveAutoShiftTimelineWindowDirection({
    deltaX: -48,
    deltaY: 0,
    shiftKey: false,
    scrollLeft: 0,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 4_120,
    lastTriggeredAtMs: 4_000,
    cooldownMs: 320,
  });

  assert.equal(result, undefined);
});

test('returns false for rightward or weak wheel intent', () => {
  const rightward = resolveAutoShiftTimelineWindowDirection({
    deltaX: 40,
    deltaY: 0,
    shiftKey: false,
    scrollLeft: 0,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 5_000,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });
  const weak = resolveAutoShiftTimelineWindowDirection({
    deltaX: -4,
    deltaY: 0,
    shiftKey: false,
    scrollLeft: 0,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 5_500,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });

  assert.equal(rightward, undefined);
  assert.equal(weak, undefined);
});

test('returns next when wheel intent is rightward at right edge', () => {
  const result = resolveAutoShiftTimelineWindowDirection({
    deltaX: 48,
    deltaY: 0,
    shiftKey: false,
    scrollLeft: 800,
    maxScrollLeft: 800,
    edgeThresholdPx: 2,
    intentThresholdPx: 8,
    nowMs: 6_000,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });

  assert.equal(result, 'next');
});

test('returns edge direction even without wheel intent when edge detector is used', () => {
  const leftEdge = resolveAutoShiftTimelineWindowDirectionOnEdge({
    scrollLeft: 0,
    maxScrollLeft: 600,
    edgeThresholdPx: 2,
    nowMs: 7_000,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });
  const rightEdge = resolveAutoShiftTimelineWindowDirectionOnEdge({
    scrollLeft: 600,
    maxScrollLeft: 600,
    edgeThresholdPx: 2,
    nowMs: 7_500,
    lastTriggeredAtMs: undefined,
    cooldownMs: 320,
  });

  assert.equal(leftEdge, 'prev');
  assert.equal(rightEdge, 'next');
});
