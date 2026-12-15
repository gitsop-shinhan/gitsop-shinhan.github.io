import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/target-branch-options.ts',
  ),
  'utf8',
);

test('defines type-aware MR create branch policy helpers', () => {
  assert.match(source, /import type \{ MRCreateType \} from '@\/components\/merge-requests\/mr-create-screen\/actions';/);
  assert.match(source, /const SPECIAL_BRANCH_NAMES = new Set\(\['main', 'test'\]\);/);
  assert.match(source, /export const filterSourceBranchOptionsByCreateType = <T extends \{ value: string \}>\(/);
  assert.match(source, /export const filterTargetBranchOptionsByCreateType = <T extends \{ value: string \}>\(/);
  assert.match(source, /if \(mrCreateType === 'general'\)/);
  assert.match(source, /if \(mrCreateType === 'releaseTransfer'\)/);
});

test('keeps general MR away from main and test, while release transfer keeps them only for target', () => {
  assert.match(source, /filterSourceBranchOptionsByCreateType[\s\S]*return branchOptions\.filter\(\(branch\) => \([\s\S]*!SPECIAL_BRANCH_NAMES\.has\(normalizeBranchName\(branch\.value\)\)/);
  assert.match(source, /filterTargetBranchOptionsByCreateType[\s\S]*if \(mrCreateType === 'releaseTransfer'\) \{[\s\S]*SPECIAL_BRANCH_NAMES\.has\(normalizeBranchName\(branch\.value\)\)/);
  assert.match(source, /filterTargetBranchOptionsByCreateType[\s\S]*return branchOptions\.filter\(\(branch\) => \([\s\S]*!SPECIAL_BRANCH_NAMES\.has\(normalizeBranchName\(branch\.value\)\)/);
});
