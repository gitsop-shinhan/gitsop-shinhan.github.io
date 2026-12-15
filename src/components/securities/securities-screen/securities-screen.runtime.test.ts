import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveRunPipelineFormValues } from './securities-screen.runtime.ts';

test('resolveRunPipelineFormValues prefers explicit initial values over selected branch defaults', () => {
  assert.deepEqual(
    resolveRunPipelineFormValues({
      branchOptions: ['main', 'develop'],
      selectedBranch: 'develop',
      runSecurityPipelineInitialValues: {
        branch: 'release',
        imageTag: '20260331',
        deployCode: 'A001',
      },
    }),
    {
      branch: 'release',
      imageTag: '20260331',
      deployCode: 'A001',
    },
  );
});

test('resolveRunPipelineFormValues falls back to selected branch and first branch option', () => {
  const result = resolveRunPipelineFormValues({
    branchOptions: ['main', 'develop'],
    selectedBranch: 'develop',
  });

  assert.equal(result.branch, 'develop');
  assert.equal(result.deployCode, '');
  assert.match(result.imageTag, /^\d{8}$/);
});
