import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('MR detail actions fetch branch heads from repository branches and store them on ui state', () => {
  assert.match(source, /getGitProjectsProjectIdRepositoryBranches,/);
  assert.match(source, /const resolveBranchHeadSha = \(/);
  assert.match(source, /const branchResponse = await getGitProjectsProjectIdRepositoryBranches\(client,\s*\{/);
  assert.match(source, /sourceBranchHeadSha: resolveBranchHeadSha\(branchList,\s*sourceBranchForMergeCheck\)/);
  assert.match(source, /targetBranchHeadSha: resolveBranchHeadSha\(branchList,\s*targetBranchForMergeCheck\)/);
});

test('MR detail actions store mergeError from merge check response', () => {
  assert.match(source, /mergeError:\s*toText\(mergeCheckMr\?\.mergeError\)\s*\?\?\s*prev\.mr\.mergeError,/);
});
