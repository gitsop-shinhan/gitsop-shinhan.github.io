import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveRejectedApprovalActor } from './mr-detail-rejection.ts';

test('resolveRejectedApprovalActor prefers the latest rejected approval entry over MR reviewer metadata', () => {
  assert.deepEqual(
    resolveRejectedApprovalActor({
      reviewerId: 'approved-reviewer',
      reviewerNm: 'Approved Reviewer',
      rejectedApprovalEntries: [
        {
          userId: 'rejected-reviewer',
          userNm: 'Rejected Reviewer',
          threadId: 10,
          reviewId: 20,
        },
      ],
    }),
    {
      userId: 'rejected-reviewer',
      userNm: 'Rejected Reviewer',
    },
  );
});

test('resolveRejectedApprovalActor falls back to MR reviewer metadata when there is no rejected activity entry', () => {
  assert.deepEqual(
    resolveRejectedApprovalActor({
      reviewerId: 'fallback-reviewer',
      reviewerNm: 'Fallback Reviewer',
      rejectedApprovalEntries: [],
    }),
    {
      userId: 'fallback-reviewer',
      userNm: 'Fallback Reviewer',
    },
  );
});
