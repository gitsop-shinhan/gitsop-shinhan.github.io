import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/[secId]/_components/SecurityExecutionPageContent.tsx',
  ),
  'utf8',
);

test('security execution detail summary branch tag does not fallback to selectedBranch query', () => {
  assert.match(source, /branchName:\s*detail\.branchName\s*\|\|\s*'-'/);
  assert.doesNotMatch(source, /branchName:\s*detail\.branchName\s*\|\|\s*selectedBranch/);
});
