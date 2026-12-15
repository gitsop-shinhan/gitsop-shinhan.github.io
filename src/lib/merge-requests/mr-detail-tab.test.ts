import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_MR_DETAIL_TAB,
  MR_DETAIL_TAB_QUERY_KEY,
  isChangesMrDetailTab,
  normalizeMrDetailTab,
} from './mr-detail-tab.ts';

test('normalizes missing and invalid MR detail tabs to overview', () => {
  assert.equal(MR_DETAIL_TAB_QUERY_KEY, 'mrTab');
  assert.equal(DEFAULT_MR_DETAIL_TAB, 'overview');
  assert.equal(normalizeMrDetailTab(undefined), 'overview');
  assert.equal(normalizeMrDetailTab(null), 'overview');
  assert.equal(normalizeMrDetailTab(''), 'overview');
  assert.equal(normalizeMrDetailTab('activity'), 'overview');
});

test('accepts supported MR detail tabs', () => {
  assert.equal(normalizeMrDetailTab('overview'), 'overview');
  assert.equal(normalizeMrDetailTab('commits'), 'commits');
  assert.equal(normalizeMrDetailTab('pipelines'), 'pipelines');
  assert.equal(normalizeMrDetailTab('changes'), 'changes');
});

test('detects only the changes tab as flexible layout target', () => {
  assert.equal(isChangesMrDetailTab('overview'), false);
  assert.equal(isChangesMrDetailTab('commits'), false);
  assert.equal(isChangesMrDetailTab('pipelines'), false);
  assert.equal(isChangesMrDetailTab('changes'), true);
});
