import assert from 'node:assert/strict';
import test from 'node:test';
import { canCurrentUserApproveAllMembers } from './all-members-approval.ts';

test('canCurrentUserApproveAllMembers returns true when current user id is included in reviewerIds', () => {
  assert.equal(
    canCurrentUserApproveAllMembers({
      reviewerIds: 'alpha,beta,gamma',
      currentUserCandidateIds: ['gamma'],
    }),
    true,
  );
});

test('canCurrentUserApproveAllMembers returns false when current user id is not included in reviewerIds', () => {
  assert.equal(
    canCurrentUserApproveAllMembers({
      reviewerIds: 'alpha,beta,gamma',
      currentUserCandidateIds: ['delta'],
    }),
    false,
  );
});
