import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveActivityEventCode } from './feed.ts';

test('resolveActivityEventCode maps remaining dashboard raw-label families to stable event codes', () => {
  const cases = [
    [{ object: 'GROUP', action: 'ADDED' }, 'GROUP_MEMBER_ADDED'],
    [{ object: 'GROUP', action: 'REMOVED' }, 'GROUP_MEMBER_REMOVED'],
    [{ object: 'REPOSITORY', action: 'CREATED' }, 'REPOSITORY_CREATE_REQUESTED'],
    [{ object: 'REPOSITORY', action: 'APPROVED' }, 'REPOSITORY_APPROVAL'],
    [{ object: 'REPOSITORY', action: 'REJECTED' }, 'REPOSITORY_APPROVAL_REJECT'],
    [{ object: 'REPOSITORY', action: 'CANCELED' }, 'REPOSITORY_CANCELED'],
    [{ actor: 'SYSTEM', object: 'MR', action: 'REQUESTED' }, 'REBASE_REQUIRED'],
    [{ actor: 'SYSTEM', object: 'MR', action: 'DETETED' }, 'CONFLICT_DETECTED'],
    [{ actor: 'SYSTEM', object: 'MR', action: 'DETECTED' }, 'CONFLICT_DETECTED'],
    [{ object: 'TESTMR', action: 'CHANGED' }, 'TESTMR_CHANGED'],
    [{ object: 'TESTMR', action: 'SUCCEEDED' }, 'TESTMR_SUCCEEDED'],
    [{ actor: 'eCAMS', object: 'TESTMR', action: 'CHECKED' }, 'TESTMR_CHECKED'],
    [{ object: 'BOARD', action: 'CREATED' }, 'BOARD_CREATED'],
    [{ object: 'TICKET_COMMENT', action: 'ADDED' }, 'TICKET_COMMENT_CREATED'],
    [{ object: 'TICKET_COMMENT', action: 'CREATED' }, 'TICKET_COMMENT_CREATED'],
    [{ object: 'TICKET_COMMENT', action: 'CHANGED' }, 'TICKET_COMMENT_CHANGED'],
    [{ object: 'TICKET_COMMENT', action: 'DELETED' }, 'TICKET_COMMENT_DELETED'],
    [{ object: 'MILESTONE', action: 'CREATED' }, 'MILESTONE_CREATED'],
    [{ object: 'MILESTONE', action: 'CHANGED' }, 'MILESTONE_CHANGED'],
    [{ object: 'MILESTONE', action: 'DELETED' }, 'MILESTONE_DELETED'],
    [{ object: 'MILESTONE', action: 'EXPORT' }, 'MILESTONE_EXPORT'],
  ] as const;

  cases.forEach(([input, expected]) => {
    assert.equal(resolveActivityEventCode(input), expected);
  });
});
