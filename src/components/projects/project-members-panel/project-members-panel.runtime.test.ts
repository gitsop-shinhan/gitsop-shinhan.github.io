import assert from 'node:assert/strict';
import test from 'node:test';
import {
  beginProjectMemberSearchReset,
  createProjectMemberSearchResetState,
  resolveProjectMemberSearchKeyword,
} from './project-members-panel.runtime.ts';

test('resolveProjectMemberSearchKeyword ignores the first stale keyword event after a member is selected', () => {
  const resetState = beginProjectMemberSearchReset('김신');

  assert.deepEqual(
    resolveProjectMemberSearchKeyword(resetState, '김신'),
    {
      shouldIgnore: true,
      nextState: createProjectMemberSearchResetState(),
    },
  );
});

test('resolveProjectMemberSearchKeyword keeps new typing after a member selection reset', () => {
  const resetState = beginProjectMemberSearchReset('김신');

  assert.deepEqual(
    resolveProjectMemberSearchKeyword(resetState, '김신한'),
    {
      shouldIgnore: false,
      nextState: createProjectMemberSearchResetState(),
    },
  );
});

test('beginProjectMemberSearchReset does not track empty keywords', () => {
  assert.deepEqual(
    beginProjectMemberSearchReset(''),
    createProjectMemberSearchResetState(),
  );
});

test('resolveProjectMemberSearchKeyword ignores selected option label emitted after selection', () => {
  const resetState = beginProjectMemberSearchReset('홍인택', '홍인택 (Tech혁신Unit)');

  assert.deepEqual(
    resolveProjectMemberSearchKeyword(resetState, '홍인택 (Tech혁신Unit)'),
    {
      shouldIgnore: true,
      nextState: createProjectMemberSearchResetState(),
    },
  );
});
