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

test('MR detail milestone resolver ignores filtered task option snapshots and rebuilds milestone progress from milestone tasks', () => {
  const resolverBlock = source.match(
    /onResolveTaskMilestone: async \(taskValue\) => \{[\s\S]*?return buildTaskMilestoneDetail\(milestone, milestoneTasks, columns\);[\s\S]*?\n    \},/,
  )?.[0] ?? '';

  assert.match(
    resolverBlock,
    /fetchPmsProjectTasks\(parsed\.projectId, \{ milestoneId: taskDetail\.milestoneId \}\)/,
  );
  assert.doesNotMatch(resolverBlock, /cachedTaskOption\?\.milestone/);
});
