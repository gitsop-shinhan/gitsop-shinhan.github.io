import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/project-milestone-browser.runtime.ts',
  ),
  'utf8',
);

test('milestone browser ticket detail activity fetch passes current PMS project and task context', () => {
  assert.match(
    source,
    /fetchPmsTicketActivityData\(\{[\s\S]*taskId:\s*input\.task\.taskId,[\s\S]*project:\s*input\.projectResource\.project,[\s\S]*task:\s*input\.task,[\s\S]*\}\)/,
  );
});
