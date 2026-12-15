import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

test('comment and diff comment activity commit sha links navigate to the MR while preserving commit sha text', () => {
  assert.match(source, /const activityObject = activityTemplate\?\.object\?\.trim\(\)\.toUpperCase\(\) \?\? '';/);
  assert.match(source, /const shouldLinkCommitToMr = activityObject === 'COMMENT' \|\| activityObject === 'DIFF_COMMENT';/);
  assert.match(source, /const commitToken = shouldLinkCommitToMr \? resolveMrToken\(review\.mrInfoSeq\) \?\? `commit \$\{commitSha\}` : `commit \$\{commitSha\}`;/);
  assert.match(source, /appendToken\(commitSha, commitSha && commitSha !== '-' \? commitToken : undefined\);/);
});
