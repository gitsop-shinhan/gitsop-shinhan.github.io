import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ACTIVITY_RAW_SENTENCE_ACTION_ALIASES,
  ACTIVITY_RAW_SENTENCE_ACTION_CODES,
} from './activity.ts';

test('activity raw action codes use REJECTED as the API-facing rejection action', () => {
  assert.ok(ACTIVITY_RAW_SENTENCE_ACTION_CODES.includes('REJECTED'));
  assert.ok(!ACTIVITY_RAW_SENTENCE_ACTION_CODES.includes('REJECT'));
  assert.equal(ACTIVITY_RAW_SENTENCE_ACTION_ALIASES.REJECT, 'REJECTED');
});
