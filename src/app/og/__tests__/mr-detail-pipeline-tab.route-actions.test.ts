import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/page.tsx',
  ),
  'utf8',
);

test('MR detail page wires pipeline-tab branch and commit navigation off the repository base path', () => {
  assert.match(pageSource, /onOpenBranch:\s*\(branchName:\s*string\)\s*=>\s*\{/);
  assert.match(pageSource, /router\.push\(`\$\{basePath\}\?\$\{nextQuery\.toString\(\)\}`\);/);
  assert.match(pageSource, /onOpenCommit:\s*\(commitSha:\s*string,\s*branchName\?:\s*string\)\s*=>\s*\{/);
  assert.match(pageSource, /const\s+query\s*=\s*nextQuery\.toString\(\);/);
  assert.match(pageSource, /router\.push\(`\$\{basePath\}\/commits\/\$\{encodeURIComponent\(trimmedCommitId\)\}\$\{query\s*\?/);
});

test('MR detail page opens pipeline detail using only pipeline id and default dev branch query', () => {
  assert.match(pageSource, /onSelectPipeline:\s*\(pipelineIid:\s*string\)\s*=>\s*\{/);
  assert.match(pageSource, /router\.push\(`\$\{basePath\}\/pipelines\/\$\{encodeURIComponent\(pipelineIid\)\}\?branch=dev`\);/);
});
