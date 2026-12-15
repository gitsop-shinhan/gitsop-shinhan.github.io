import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

test('MR create uses branch.commit first and lazily replaces it with repository commits api for the selected branch', () => {
  assert.match(source, /getGitProjectsProjectIdRepositoryCommits,/);
  assert.match(source, /const commit = latestCommitByBranch\.get\(branchName\) \?\? branch\.commit;/);
  assert.match(source, /const loadLatestCommitForBranch = async \(/);
  assert.match(source, /getGitProjectsProjectIdRepositoryCommits\(getApiClient\(\),\s*\{/);
  assert.match(source, /query:\s*\{\s*branchName,\s*perPage:\s*'1'/);
  assert.doesNotMatch(source, /const latestCommitByBranch = await loadLatestCommitByBranch\(/);
  assert.match(source, /onChangeSourceBranch: async \(sourceBranch\) => updateLatestBranchCommit\(sourceBranch\)/);
  assert.match(source, /onChangeTargetBranch: async \(targetBranch\) => updateLatestBranchCommit\(targetBranch\)/);
  assert.match(source, /const latestCommit = await loadLatestCommitForBranch\(payload\.projectId,\s*normalizedBranchName\)/);
});
