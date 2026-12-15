import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('changes tab derives comments from reviews api data instead of activity threads', () => {
  assert.match(screenSource, /resolvedData\.reviews/);
  assert.doesNotMatch(screenSource, /const changeTabThreads = resolvedData\.ui\.threads/);
  assert.doesNotMatch(screenSource, /currentDiffRefs/);
  assert.doesNotMatch(screenSource, /isPositionValidForCurrentDiff/);
});

test('mr detail actions keep reviews api loading separate from activity thread mapping', () => {
  assert.match(actionsSource, /getGitProjectsMergeReviews\(client,/);
  assert.doesNotMatch(actionsSource, /reviews:\s*mapped\.reviews/);
});
