import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('MR create does not reset selected branches when branch commit metadata refreshes', () => {
  const resetEffectBlock = source.match(
    /useEffect\(\(\) => \{\s*setSourceBranch\(initialValues\.sourceBranch\);[\s\S]*?\n  \}, \[[\s\S]*?\]\);/,
  )?.[0] ?? '';

  assert.match(resetEffectBlock, /setSourceBranch\(initialValues\.sourceBranch\);/);
  assert.match(resetEffectBlock, /setTargetBranch\(initialValues\.targetBranch\);/);
  assert.doesNotMatch(resetEffectBlock, /\}, \[initialValues\]\);/);
  assert.match(resetEffectBlock, /initialValues\.sourceBranch/);
  assert.match(resetEffectBlock, /initialValues\.targetBranch/);
});
