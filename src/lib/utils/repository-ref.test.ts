import assert from 'node:assert/strict';
import test from 'node:test';
const {
  applyRepositoryCommitSelection,
  applyRepositoryRefStateToSearchParams,
  resolveRepositoryRefState,
  toRepositoryRevisionQuery,
} = await import(new URL('./repository-ref.ts', import.meta.url).href);

const COMMIT_SHA = '7bcac511668d124075790482f82e31114794a2c2';

test('resolveRepositoryRefState treats sha-only queries as commit refs', () => {
  assert.deepEqual(
    resolveRepositoryRefState({
      searchBranch: 'main',
      searchSha: COMMIT_SHA,
    }),
    {
      branchName: 'main',
      sha: COMMIT_SHA,
      currentRefType: 'commit',
      currentRefName: COMMIT_SHA,
    },
  );
});

test('applyRepositoryCommitSelection keeps branch and sets sha while clearing tag state', () => {
  const params = new URLSearchParams({
    branch: 'release/1.0.0',
    tag: 'v1.0.0',
    path: 'src/app',
  });

  applyRepositoryCommitSelection(params, {
    branchName: 'main',
    sha: COMMIT_SHA,
  });

  assert.equal(params.get('branch'), 'main');
  assert.equal(params.get('sha'), COMMIT_SHA);
  assert.equal(params.get('tag'), null);
  assert.equal(params.get('path'), 'src/app');
});

test('applyRepositoryRefStateToSearchParams preserves sha for commit refs', () => {
  const params = new URLSearchParams();

  applyRepositoryRefStateToSearchParams(
    params,
    resolveRepositoryRefState({
      searchBranch: 'main',
      searchSha: COMMIT_SHA,
    }),
  );

  assert.equal(params.get('branch'), 'main');
  assert.equal(params.get('sha'), COMMIT_SHA);
  assert.equal(params.get('tag'), null);
});

test('toRepositoryRevisionQuery includes sha for commit refs', () => {
  const refState = resolveRepositoryRefState({
    searchBranch: 'main',
    searchSha: COMMIT_SHA,
  });

  assert.deepEqual(toRepositoryRevisionQuery(refState), {
    branchName: 'main',
    sha: COMMIT_SHA,
  });
});
