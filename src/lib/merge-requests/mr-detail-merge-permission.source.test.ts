import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('MR detail merge permission does not depend on matching the requester identity', () => {
  assert.match(
    source,
    /const resolveCanCurrentUserMerge = \([\s\S]*?\) => \{[\s\S]*if \(!currentUser \|\| currentUser\.candidateIds\.length === 0 \|\| !mrInfo\) \{[\s\S]*return false;[\s\S]*\}[\s\S]*return true;[\s\S]*\};/s,
  );
  assert.doesNotMatch(source, /const authorCandidateIds = collectRequesterCandidateIds\(mrInfo\);/);
  assert.doesNotMatch(source, /authorCandidateIds\.length === 0/);
  assert.doesNotMatch(source, /authorCandidateIds\.some\(/);
});
