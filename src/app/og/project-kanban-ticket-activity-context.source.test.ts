import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/kanban/_components/ProjectKanbanPageContent.tsx',
  ),
  'utf8',
);

test('kanban ticket detail activity fetch passes current PMS project and task context', () => {
  assert.match(
    source,
    /fetchPmsTicketActivityData\(\{[\s\S]*taskId:\s*selectedTask\?\.taskId\s*\?\?\s*0,[\s\S]*project:\s*selectedProject,[\s\S]*task:\s*selectedTask,[\s\S]*\}\)/,
  );
});
