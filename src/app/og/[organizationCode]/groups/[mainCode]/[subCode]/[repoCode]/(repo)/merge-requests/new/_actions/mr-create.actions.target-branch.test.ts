import assert from 'node:assert/strict';
import test from 'node:test';

const { filterDisallowedTargetBranches, pickDefaultTargetBranch } = await import(
  new URL('./target-branch-options.ts', import.meta.url).href
);

test('filterDisallowedTargetBranches removes main and test branches from target options', () => {
  const targetBranches = filterDisallowedTargetBranches([
    { value: 'main', label: 'main' },
    { value: 'test', label: 'test' },
    { value: 'dev', label: 'dev' },
    { value: 'release/1.0.0', label: 'release/1.0.0' },
  ]);

  assert.deepEqual(
    targetBranches.map((branch: { value: string }) => branch.value),
    ['dev', 'release/1.0.0'],
  );
});

test('pickDefaultTargetBranch skips disallowed default branches', () => {
  const defaultTargetBranch = pickDefaultTargetBranch(
    ['dev', 'release/1.0.0'],
    'main',
  );

  assert.equal(defaultTargetBranch, 'dev');
});
