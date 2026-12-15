import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/commits/page.tsx',
  ),
  'utf8',
);

test('commits page enriches list items with repository tags and exact per-commit pipeline queries', () => {
  assert.match(pageSource, /getGitProjectsProjectIdRepositoryTags/);
  assert.match(pageSource, /useQueries/);
  assert.match(pageSource, /getBuildPipelineProjectId/);
  assert.match(pageSource, /sha:\s*item\.id/);
});
