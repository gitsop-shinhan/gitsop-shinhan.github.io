import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveSecurityCommentModalState } from './security-comment-modal-state.ts';

test('resolveSecurityCommentModalState returns readonly when approveCheck is true', () => {
  assert.deepEqual(
    resolveSecurityCommentModalState({
      approveCheck: true,
      comment: '보안 의견입니다.',
      commentAuthorUserId: 'author-1',
      commentAuthorName: '작성자',
      commentAuthorProfile: 'author.png',
    }),
    {
      mode: 'readonly',
      comment: '보안 의견입니다.',
      author: {
        userId: 'author-1',
        userName: '작성자',
        userProfile: 'author.png',
      },
    },
  );
});

test('resolveSecurityCommentModalState returns readonly with empty comment when approveCheck is true', () => {
  assert.deepEqual(
    resolveSecurityCommentModalState({
      approveCheck: true,
      comment: '   ',
      commentAuthorUserId: 'author-1',
      commentAuthorName: '작성자',
      commentAuthorProfile: 'author.png',
    }),
    {
      mode: 'readonly',
      comment: '',
      author: {
        userId: 'author-1',
        userName: '작성자',
        userProfile: 'author.png',
      },
    },
  );
});

test('resolveSecurityCommentModalState returns create when approveCheck is false and comment is empty', () => {
  assert.deepEqual(
    resolveSecurityCommentModalState({
      approveCheck: false,
      comment: '   ',
      commentAuthorUserId: 'author-1',
      commentAuthorName: '작성자',
      commentAuthorProfile: 'author.png',
    }),
    {
      mode: 'create',
      comment: '',
    },
  );
});

test('resolveSecurityCommentModalState returns create with prefilled comment when approveCheck is false', () => {
  assert.deepEqual(
    resolveSecurityCommentModalState({
      approveCheck: false,
      comment: '기존 의견',
      commentAuthorUserId: 'author-1',
      commentAuthorName: '작성자',
      commentAuthorProfile: 'author.png',
    }),
    {
      mode: 'create',
      comment: '기존 의견',
    },
  );
});

test('resolveSecurityCommentModalState returns readonly when approveCheck is undefined', () => {
  assert.deepEqual(
    resolveSecurityCommentModalState({
      comment: '의견입니다.',
      commentAuthorUserId: '',
      commentAuthorName: '',
      commentAuthorProfile: '',
    }),
    {
      mode: 'readonly',
      comment: '의견입니다.',
      author: {
        userName: '-',
      },
    },
  );
});

test('resolveSecurityCommentModalState returns readonly when approveCheck is null', () => {
  assert.deepEqual(
    resolveSecurityCommentModalState({
      approveCheck: null,
      comment: '의견입니다.',
      commentAuthorUserId: '',
      commentAuthorName: '',
      commentAuthorProfile: '',
    }),
    {
      mode: 'readonly',
      comment: '의견입니다.',
      author: {
        userName: '-',
      },
    },
  );
});
