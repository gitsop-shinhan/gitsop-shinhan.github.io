import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/dashboard.ts'),
  'utf8',
);

test('dashboard task-linked project activities do not depend on raw projectId to resolve PMS labels', () => {
  assert.match(source, /const object = String\(item\.object \?\? ''\)\.trim\(\)\.toUpperCase\(\)/);
  assert.match(
    source,
    /const isTaskLinkedProjectActivity =[\s\S]*object === 'TICKET'[\s\S]*object === 'TICKET_COMMENT'[\s\S]*object === 'MILESTONE'/,
  );
  assert.match(source, /if \(\(!Number\.isFinite\(projectId\) \|\| projectId <= 0\) && !isTaskLinkedProjectActivity\) \{/);
  assert.match(source, /ticketLabels:\s*options\.pmsTicketLabelByTaskId/);
  assert.match(source, /ticketProjectLabelsByTaskId:\s*options\.pmsTicketProjectLabelByTaskId/);
  assert.match(source, /milestoneLabelsByTaskId:\s*options\.milestoneLabelByTaskId/);
});
