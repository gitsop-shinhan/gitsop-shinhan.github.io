import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

test('MR detail reviewer select options are derived from subgroup reviewer candidates only', () => {
  assert.match(
    mrDetailScreenSource,
    /const reviewers = resolvedData\.ui\.reviewers \?\? \[];/,
  );
  assert.match(
    mrDetailScreenSource,
    /const selectOptions = reviewers\.map\(\(user\) => \(\{/,
  );
  assert.doesNotMatch(
    mrDetailScreenSource,
    /const selectableUsers = mergeUsers\(\[\.\.\.reviewers, \.\.\.managers, \.\.\.\(requester \? \[requester\] : \[]\)\]\);/,
  );
});
