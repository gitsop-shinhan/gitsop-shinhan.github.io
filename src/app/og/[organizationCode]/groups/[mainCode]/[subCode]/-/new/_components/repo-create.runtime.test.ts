import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertRepoCreateRepositoryNameAvailable,
  isRepoCreateDuplicateRepositoryName,
} from './repo-create.runtime.ts';

test('isRepoCreateDuplicateRepositoryName returns true when the same repository exists in the same subgroup', () => {
  const duplicated = isRepoCreateDuplicateRepositoryName({
    projects: [
      {
        name: 'root-sub-same-project',
        path: 'root-sub-same-project',
        namespace: {
          full_path: 'root/sub',
        },
      },
    ],
    repositoryName: 'root-sub-same-project',
    rootGroup: 'root',
    subGroup: 'sub',
  });

  assert.equal(duplicated, true);
});

test('isRepoCreateDuplicateRepositoryName returns false when same name exists in a different subgroup', () => {
  const duplicated = isRepoCreateDuplicateRepositoryName({
    projects: [
      {
        name: 'root-sub-same-project',
        path: 'root-sub-same-project',
        namespace: {
          full_path: 'root/other-sub',
        },
      },
    ],
    repositoryName: 'root-sub-same-project',
    rootGroup: 'root',
    subGroup: 'sub',
  });

  assert.equal(duplicated, false);
});

test('assertRepoCreateRepositoryNameAvailable blocks submit when duplicate check call fails', async () => {
  await assert.rejects(
    () => assertRepoCreateRepositoryNameAvailable({
      repositoryName: 'root-sub-same-project',
      rootGroup: 'root',
      subGroup: 'sub',
      subGroupId: 101,
      duplicateMessage: 'duplicate',
      checkFailedMessage: 'failed',
      fetchProjects: async () => {
        throw new Error('network failed');
      },
    }),
    (error: unknown) => {
      return error instanceof Error && error.message === 'failed';
    },
  );
});
