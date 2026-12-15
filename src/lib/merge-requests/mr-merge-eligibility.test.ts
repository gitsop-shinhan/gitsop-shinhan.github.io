import assert from 'node:assert/strict';
import test from 'node:test';

import {
  resolveMrApprovalsSatisfied,
  resolveMrMergeEligibility,
} from './mr-merge-eligibility.ts';

test('counts MR as mergeable when all merge gates are satisfied', () => {
  const eligibility = resolveMrMergeEligibility({
    approvalsSatisfied: true,
    approveStatus: 'RP',
    canCurrentUserMerge: true,
    isSecurityMergeApproved: true,
    mergeCheck: {
      hasConflicts: false,
      mergeStatus: 'can_be_merged',
      rebase: false,
      rebaseInProgress: false,
    },
  });

  assert.equal(eligibility.hasRejectedApproval, false);
  assert.equal(eligibility.isMergeBlockedByConflict, false);
  assert.equal(eligibility.shouldShowRebaseAction, false);
  assert.equal(eligibility.canMergeNow, true);
  assert.equal(eligibility.isCountedAsMergeable, true);
});

test('treats cannot_be_merged as a merge blocker without marking conflict guidance state', () => {
  const eligibility = resolveMrMergeEligibility({
    approvalsSatisfied: true,
    approveStatus: 'RP',
    canCurrentUserMerge: true,
    isSecurityMergeApproved: true,
    mergeCheck: {
      hasConflicts: false,
      mergeStatus: 'cannot_be_merged',
      rebase: false,
      rebaseInProgress: false,
    },
  });

  assert.equal(eligibility.isMergeBlockedByConflict, false);
  assert.equal(eligibility.canMergeNow, false);
  assert.equal(eligibility.isCountedAsMergeable, false);
});

test('requires rebase action when rebase is needed and there is no conflict', () => {
  const eligibility = resolveMrMergeEligibility({
    approvalsSatisfied: true,
    approveStatus: 'RP',
    canCurrentUserMerge: true,
    isSecurityMergeApproved: true,
    mergeCheck: {
      hasConflicts: false,
      mergeStatus: 'can_be_merged',
      rebase: true,
      rebaseInProgress: false,
    },
  });

  assert.equal(eligibility.rebaseDone, false);
  assert.equal(eligibility.shouldShowRebaseAction, true);
  assert.equal(eligibility.canMergeNow, false);
});

test('blocks merge count when the current user cannot merge', () => {
  const eligibility = resolveMrMergeEligibility({
    approvalsSatisfied: true,
    approveStatus: 'RP',
    canCurrentUserMerge: false,
    isSecurityMergeApproved: true,
    mergeCheck: {
      hasConflicts: false,
      mergeStatus: 'can_be_merged',
      rebase: false,
      rebaseInProgress: false,
    },
  });

  assert.equal(eligibility.canMergeNow, true);
  assert.equal(eligibility.isCountedAsMergeable, false);
});

test('derives approval satisfaction from approver info when available', () => {
  assert.equal(
    resolveMrApprovalsSatisfied({
      approveStatus: 'R',
      approverInfo: {
        process: { total: 2, processing: 0 },
        mrApproveUsers: [
          { userId: 'user-a', status: true },
          { userId: 'user-b', status: true },
        ],
      },
    }),
    true,
  );
});

test('falls back to approveStatus when approver info is unavailable', () => {
  assert.equal(resolveMrApprovalsSatisfied({ approveStatus: 'RP' }), true);
  assert.equal(resolveMrApprovalsSatisfied({ approveStatus: 'RM' }), true);
  assert.equal(resolveMrApprovalsSatisfied({ approveStatus: 'R' }), false);
  assert.equal(resolveMrApprovalsSatisfied({ approveStatus: 'R1' }), false);
});
