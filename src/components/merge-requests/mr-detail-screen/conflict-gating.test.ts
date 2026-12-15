import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('MR detail treats only hasConflicts as the conflict UI trigger', () => {
  assert.match(source, /mergeCheck: \{[\s\S]*hasConflicts: resolvedData\.mr\.hasConflicts,/);
  assert.match(source, /const isMergeBlockedByConflict = mergeEligibility\.isMergeBlockedByConflict;/);
  assert.doesNotMatch(source, /const isMergeBlockedByConflict = .*mergeStatus === 'cannot_be_merged'/);
});

test('MR detail still keeps cannot_be_merged in the broader merge blocking path', () => {
  assert.match(source, /mergeCheck: \{[\s\S]*mergeStatus: resolvedData\.mr\.mergeStatus,/);
  assert.match(source, /const canMergeNow = mergeEligibility\.canMergeNow;/);
  assert.match(source, /const mergeStatusHint =[\s\S]*t\('detail\.mergeBlockedHint'\)/);
});

test('MR detail uses branch head equality to split conflict hints', () => {
  assert.match(source, /const sourceBranchHeadSha = resolvedData\.ui\.sourceBranchHeadSha\?\.trim\(\) \?\? '';/);
  assert.match(source, /const targetBranchHeadSha = resolvedData\.ui\.targetBranchHeadSha\?\.trim\(\) \?\? '';/);
  assert.match(source, /const isConflictWithoutBranchDiff =[\s\S]*sourceBranchHeadSha === targetBranchHeadSha/);
  assert.match(source, /isMergeBlockedByConflict \? isConflictWithoutBranchDiff[\s\S]*t\('detail\.mergeConflictNoChangesHint'\)[\s\S]*t\('detail\.mergeConflictHint'\)/);
});
