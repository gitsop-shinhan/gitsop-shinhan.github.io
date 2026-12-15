import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveApprovalStatus,
  shouldIncludeApprovalNeededItem,
  toApprovalStatus,
} from './mr-approval-status.ts';

const pendingApproverInfo = {
  process: { total: 1 },
  mrApproveUsers: [
    { userId: 'reviewer-a', status: false },
  ],
};

const approvedApproverInfo = {
  process: { total: 1 },
  mrApproveUsers: [
    { userId: 'reviewer-a', status: true },
  ],
};

test('toApprovalStatus maps API approveStatus codes to shared tag statuses', () => {
  assert.equal(toApprovalStatus('R1'), 'changes_requested');
  assert.equal(toApprovalStatus('RP'), 'approved');
  assert.equal(toApprovalStatus('RM'), 'approved');
  assert.equal(toApprovalStatus('R'), 'pending');
  assert.equal(toApprovalStatus(''), 'pending');
});

test('resolveApprovalStatus treats 1/1 approver progress as approved even when approveStatus stays R', () => {
  assert.equal(
    resolveApprovalStatus({
      approveStatus: 'R',
      approverInfo: approvedApproverInfo,
    }),
    'approved',
  );
});

test('resolveApprovalStatus keeps rejected status when approveStatus is rejected', () => {
  assert.equal(
    resolveApprovalStatus({
      approveStatus: 'R1',
      approverInfo: approvedApproverInfo,
    }),
    'changes_requested',
  );
});

test('shouldIncludeApprovalNeededItem excludes fully-approved rows from approval-needed tab', () => {
  assert.equal(
    shouldIncludeApprovalNeededItem({
      approveStatus: 'R',
      approverInfo: approvedApproverInfo,
      currentUserHasApproved: false,
    }),
    false,
  );
});

test('shouldIncludeApprovalNeededItem excludes rows already approved by current user', () => {
  assert.equal(
    shouldIncludeApprovalNeededItem({
      approveStatus: 'R',
      approverInfo: pendingApproverInfo,
      currentUserHasApproved: true,
    }),
    false,
  );
});

test('shouldIncludeApprovalNeededItem keeps truly pending rows that still require approval', () => {
  assert.equal(
    shouldIncludeApprovalNeededItem({
      approveStatus: 'R',
      approverInfo: pendingApproverInfo,
      currentUserHasApproved: false,
    }),
    true,
  );
});
