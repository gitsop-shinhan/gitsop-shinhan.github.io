import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

test('MR create clears selected task and milestone immediately when selecting a project again', () => {
  const projectSelectionBlock = source.match(
    /if \(option\.kind === 'project' && typeof option\.projectId === 'number'\) \{[\s\S]*?return;\n\s*\}/,
  )?.[0] ?? '';

  assert.match(projectSelectionBlock, /setActiveTaskProjectId\(option\.projectId\);/);
  assert.match(projectSelectionBlock, /setTaskValue\(undefined\);/);
  assert.match(projectSelectionBlock, /setSelectedTaskDetail\(undefined\);/);
  assert.match(projectSelectionBlock, /setSelectedTaskMilestone\(undefined\);/);
});
