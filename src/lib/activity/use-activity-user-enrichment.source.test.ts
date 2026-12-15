import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/use-activity-user-enrichment.ts'),
  'utf8',
);

test('user enrichment keeps the current activity list while profile lookup is loading', () => {
  assert.doesNotMatch(source, /if \(isLoading\) \{\s*return \[\] as ActivityListItem\[\];\s*\}/);
  assert.match(source, /return overlayActivityResolvedUsers\(activityList, resolvedUserById\);/);
});
