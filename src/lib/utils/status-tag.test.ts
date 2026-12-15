import assert from 'node:assert/strict';
import test from 'node:test';
import {
  mrStatusToTone,
  pmsProjectStatusToTone,
  pmsRequestedStatusToTone,
} from './status-tag.ts';

test('mrStatusToTone keeps MR lifecycle tones stable', () => {
  assert.equal(mrStatusToTone('open'), 'success');
  assert.equal(mrStatusToTone('merged'), 'info');
  assert.equal(mrStatusToTone('closed'), 'error');
  assert.equal(mrStatusToTone('draft'), 'neutral');
  assert.equal(mrStatusToTone('unknown'), 'neutral');
});

test('pmsProjectStatusToTone maps PMS lifecycle statuses to neutral/info tones', () => {
  assert.equal(pmsProjectStatusToTone('scheduled'), 'neutral');
  assert.equal(pmsProjectStatusToTone('in_progress'), 'info');
  assert.equal(pmsProjectStatusToTone('completed'), 'neutral');
});

test('pmsRequestedStatusToTone keeps requested project status tones stable', () => {
  assert.equal(pmsRequestedStatusToTone('approved'), 'success');
  assert.equal(pmsRequestedStatusToTone('pending'), 'neutral');
  assert.equal(pmsRequestedStatusToTone('rejected'), 'error');
  assert.equal(pmsRequestedStatusToTone('cancelled'), 'warning');
});
