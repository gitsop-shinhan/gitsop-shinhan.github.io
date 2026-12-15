import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveSecuritiesEmptyState } from './securities-screen.empty-state.ts';

test('resolveSecuritiesEmptyState keeps repository-unselected copy without dedicated image metadata', () => {
  assert.deepEqual(
    resolveSecuritiesEmptyState({
      emptyStateVariant: 'repositoryPrompt',
      emptyDescription: '우측 상단에서 저장소를 선택해 주세요.',
      emptyPromptDescription: 'Git 저장소 선택 혹은 검색해 주세요.',
    }),
    {
      kind: 'default',
      description: 'Git 저장소 선택 혹은 검색해 주세요.',
    },
  );
});

test('resolveSecuritiesEmptyState falls back to emptyDescription for repositoryPrompt without prompt description', () => {
  assert.deepEqual(
    resolveSecuritiesEmptyState({
      emptyStateVariant: 'repositoryPrompt',
      emptyDescription: '발견된 취약점이 없습니다.',
    }),
    {
      kind: 'default',
      description: '발견된 취약점이 없습니다.',
    },
  );
});

test('resolveSecuritiesEmptyState falls back to generic empty description for plain variant', () => {
  assert.deepEqual(
    resolveSecuritiesEmptyState({
      emptyStateVariant: 'plain',
      emptyDescription: '발견된 취약점이 없습니다.',
    }),
    {
      kind: 'default',
      description: '발견된 취약점이 없습니다.',
    },
  );
});
