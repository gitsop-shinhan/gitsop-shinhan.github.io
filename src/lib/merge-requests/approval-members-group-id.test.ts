import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApprovalMembersGroupId } from './approval-members-group-id.model.ts';

test('resolveApprovalMembersGroupId prefers subgroup id when subgroup route exists', () => {
  const groupId = resolveApprovalMembersGroupId({
    mainCode: 'ocp',
    subCode: 'dmz',
    rootGroups: [
      { id: 11, name: 'ocp' },
    ],
    subGroups: [
      { id: 22, name: 'dmz' },
    ],
  });

  assert.equal(groupId, 22);
});

test('resolveApprovalMembersGroupId falls back to root group id when subgroup route is placeholder', () => {
  const groupId = resolveApprovalMembersGroupId({
    mainCode: 'ocp',
    subCode: '-',
    rootGroups: [
      { id: 11, name: 'ocp' },
    ],
    subGroups: [],
  });

  assert.equal(groupId, 11);
});

test('resolveApprovalMembersGroupId returns undefined when subgroup route exists but subgroup id is not found', () => {
  const groupId = resolveApprovalMembersGroupId({
    mainCode: 'ocp',
    subCode: 'dmz',
    rootGroups: [
      { id: 11, name: 'ocp' },
    ],
    subGroups: [],
  });

  assert.equal(groupId, undefined);
});
