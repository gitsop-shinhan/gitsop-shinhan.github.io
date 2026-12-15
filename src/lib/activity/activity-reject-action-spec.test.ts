import assert from 'node:assert/strict';
import test from 'node:test';

import { normalizeActivityActionToken } from './activity-render-map.ts';
import { resolveActivityRenderVariant } from './activity-render-rules.ts';

test('REJECTED is the canonical normalized raw action token for activity render input', () => {
  assert.equal(normalizeActivityActionToken('REJECTED'), 'REJECTED');
  assert.equal(normalizeActivityActionToken('REJECT'), 'REJECTED');
});

test('MR rejected activities still resolve to the rejected render variant with the REJECTED raw action', () => {
  assert.equal(
    resolveActivityRenderVariant({
      eventCode: 'MR_APPROVAL_REJECT',
      actor: 'USER',
      object: 'MR',
      action: 'REJECTED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    'mrRejected',
  );
});
