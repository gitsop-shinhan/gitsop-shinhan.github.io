import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveProjectMrDetailRequestId } from './project-mr-detail-request-id.ts';

test('resolveProjectMrDetailRequestId prefers MR request id over merge request iid', () => {
  const requestId = resolveProjectMrDetailRequestId({
    requestId: 9013,
    mergeRequestIid: '345',
  });

  assert.equal(requestId, 9013);
});
