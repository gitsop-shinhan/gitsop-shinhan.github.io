import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/branches/page.tsx',
  ),
  'utf8',
);

test('repository branches page deletes branches via query-param delete API', () => {
  assert.match(pageSource, /deleteGitProjectsProjectIdRepositoryBranches,/);
  assert.doesNotMatch(pageSource, /deleteGitProjectsProjectIdRepositoryBranchesBranchName,/);
  assert.match(
    pageSource,
    /await deleteGitProjectsProjectIdRepositoryBranches\(getApiClient\(\), \{[\s\S]*pathParams:\s*\{\s*projectId\s*\},[\s\S]*query:\s*\{\s*branchName\s*\}[\s\S]*\}\);/,
  );
});
