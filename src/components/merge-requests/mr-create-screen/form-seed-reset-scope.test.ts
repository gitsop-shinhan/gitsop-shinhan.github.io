import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('MR create reset effect reacts only to seeded form fields, not option list refreshes', () => {
  const resetEffectBlock = source.match(
    /useEffect\(\(\) => \{\s*setSourceBranch\(initialValues\.sourceBranch\);[\s\S]*?\n  \}, \[[\s\S]*?\]\);/,
  )?.[0] ?? '';

  assert.match(resetEffectBlock, /initialValues\.sourceBranch/);
  assert.match(resetEffectBlock, /initialValues\.targetBranch/);
  assert.match(resetEffectBlock, /initialValues\.title/);
  assert.match(resetEffectBlock, /initialValues\.description/);
  assert.match(resetEffectBlock, /initialValues\.taskValue/);
  assert.match(resetEffectBlock, /initialValues\.deleteSourceBranch/);
  assert.match(resetEffectBlock, /initialValues\.isDraft/);
  assert.match(resetEffectBlock, /stableInitialApproverIds/);
  assert.match(resetEffectBlock, /stableInitialEnabledPluginIds/);

  assert.doesNotMatch(resetEffectBlock, /resolvedData\.taskOptions/);
  assert.doesNotMatch(resetEffectBlock, /resolvedData\.reviewerOptions/);
  assert.doesNotMatch(resetEffectBlock, /resolvedData\.branchPairRules/);
  assert.doesNotMatch(resetEffectBlock, /searchedTaskOptions/);
  assert.doesNotMatch(resetEffectBlock, /isTaskOptionsLoading/);
});
