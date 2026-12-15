import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApprovalScope } from './approval-scope.ts';

test('resolveApprovalScope returns allMembers when approver list is empty', () => {
  assert.equal(
    resolveApprovalScope({
      approverUserIds: [],
    }),
    'allMembers',
  );
});

test('resolveApprovalScope returns assignedApprovers when approver list has at least one user', () => {
  assert.equal(
    resolveApprovalScope({
      approverUserIds: ['alpha'],
    }),
    'assignedApprovers',
  );
});
