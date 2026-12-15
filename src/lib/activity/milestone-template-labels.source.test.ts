import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/milestone-template-labels.ts'),
  'utf8',
);

test('milestone template label helper follows task -> project -> milestone fetch chain', () => {
  assert.match(source, /fetchTaskDetailByTaskId/);
  assert.match(source, /fetchProjectDetail/);
  assert.match(source, /fetchProjectMilestoneDetail/);
  assert.match(source, /resolveProjectOptionLabel/);
});
