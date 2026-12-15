import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveActivityInlineDiffRenderPreset } from './activity-inline-diff-rendering.ts';

test('inline diff threads always use dashboard feed rendering preset', () => {
  assert.equal(resolveActivityInlineDiffRenderPreset('dashboardHome', true), 'dashboardFeed');
  assert.equal(resolveActivityInlineDiffRenderPreset('mrDetailFigma', true), 'dashboardFeed');
  assert.equal(resolveActivityInlineDiffRenderPreset('ticketDetail', true), 'dashboardFeed');
});

test('threads without inline diff keep their original preset', () => {
  assert.equal(resolveActivityInlineDiffRenderPreset('dashboardHome', false), 'dashboardHome');
  assert.equal(resolveActivityInlineDiffRenderPreset('mrDetailFigma', false), 'mrDetailFigma');
});
