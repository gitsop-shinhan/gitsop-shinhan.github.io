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

test('MR detail edit refreshes milestone summary for newly selected tickets instead of trusting the option snapshot', () => {
  const resolveMilestoneBlock = mrDetailScreenSource.match(
    /useEffect\(\(\) => \{\s*const onResolveTaskMilestone = actions\.onResolveTaskMilestone;[\s\S]*?onResolveTaskMilestone\(taskValue\)[\s\S]*?\n  \}, \[[\s\S]*?\]\);/,
  )?.[0] ?? '';

  assert.match(resolveMilestoneBlock, /if \(taskValue === initialTaskValue && selectedTaskMilestone\) \{/);
  assert.doesNotMatch(resolveMilestoneBlock, /if \(selectedTaskDetail\?\.milestone\) \{/);
});
