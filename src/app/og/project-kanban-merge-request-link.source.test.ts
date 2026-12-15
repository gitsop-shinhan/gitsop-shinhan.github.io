import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/projects/kanban/_components/ProjectKanbanPageContent.tsx'),
  'utf8',
);

test('ticket panel merge request opener types the merge request id parameter', () => {
  assert.match(
    source,
    /onOpenTicketPanelMergeRequest:\s*async\s*\(mergeRequestId:\s*string\)\s*=>/,
  );
});
