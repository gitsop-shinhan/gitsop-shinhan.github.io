import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveMilestoneResizePreview } from './timeline-milestone-resize-preview';

test('keeps original left/width when resize delta is zero', () => {
  const preview = resolveMilestoneResizePreview({
    initialLeftPx: 120,
    initialWidthPx: 80,
  });

  assert.deepEqual(preview, {
    leftPx: 120,
    widthPx: 80,
    isResizing: false,
  });
});

test('expands from left edge when start handle moves left', () => {
  const preview = resolveMilestoneResizePreview({
    initialLeftPx: 100,
    initialWidthPx: 60,
    resizeStartDeltaPx: -20,
  });

  assert.deepEqual(preview, {
    leftPx: 80,
    widthPx: 80,
    isResizing: true,
  });
});

test('shrinks from left edge when start handle moves right', () => {
  const preview = resolveMilestoneResizePreview({
    initialLeftPx: 100,
    initialWidthPx: 60,
    resizeStartDeltaPx: 20,
  });

  assert.deepEqual(preview, {
    leftPx: 120,
    widthPx: 40,
    isResizing: true,
  });
});

test('expands from right edge when end handle moves right', () => {
  const preview = resolveMilestoneResizePreview({
    initialLeftPx: 100,
    initialWidthPx: 60,
    resizeEndDeltaPx: 24,
  });

  assert.deepEqual(preview, {
    leftPx: 100,
    widthPx: 84,
    isResizing: true,
  });
});

test('never collapses below minimum width', () => {
  const preview = resolveMilestoneResizePreview({
    initialLeftPx: 100,
    initialWidthPx: 60,
    resizeStartDeltaPx: 400,
    minWidthPx: 8,
  });

  assert.deepEqual(preview, {
    leftPx: 152,
    widthPx: 8,
    isResizing: true,
  });
});
