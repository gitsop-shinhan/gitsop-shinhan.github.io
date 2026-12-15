import assert from 'node:assert/strict';
import test from 'node:test';

const {
  buildTagCreateTargetSelectData,
  resolveTagCreateInputFromRefOption,
} = await import(new URL('./presentation.ts', import.meta.url).href);

const COMMIT_SHA = '7bcac511668d124075790482f82e31114794a2c2';

test('buildTagCreateTargetSelectData maps branches and recent commits for the unified target picker', () => {
  const data = buildTagCreateTargetSelectData({
    branchNames: ['main', 'feature/login'],
    recentCommits: [
      {
        sha: COMMIT_SHA,
        title: '로그인 리다이렉트 수정',
      },
    ],
  });

  assert.deepEqual(data.branchOptions, [
    { type: 'branch', name: 'main' },
    { type: 'branch', name: 'feature/login' },
  ]);
  assert.deepEqual(data.tagOptions, []);
  assert.equal(data.commitOptions?.[0]?.type, 'commit');
  assert.equal(data.commitOptions?.[0]?.name, COMMIT_SHA);
  assert.equal(data.commitOptions?.[0]?.label, '로그인 리다이렉트 수정');
  assert.match(data.commitOptions?.[0]?.searchText ?? '', /로그인 리다이렉트 수정/);
  assert.match(data.commitOptions?.[0]?.searchText ?? '', /7bcac511/);
  assert.equal(data.selectedName, '');
  assert.equal(data.selectedType, 'branch');
});

test('resolveTagCreateInputFromRefOption converts a selected ref into tag create form values', () => {
  assert.deepEqual(
    resolveTagCreateInputFromRefOption({ type: 'branch', name: 'main' }),
    { targetType: 'branch', targetRef: 'main' },
  );

  assert.deepEqual(
    resolveTagCreateInputFromRefOption({ type: 'commit', name: COMMIT_SHA, label: '로그인 리다이렉트 수정' }),
    { targetType: 'commit', targetRef: COMMIT_SHA },
  );
});
