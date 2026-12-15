import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ticketDetailPanelSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-ticket-detail-panel/index.tsx'),
  'utf8',
);

test('ticket detail edit assignee select renders names without employee number suffix', () => {
  assert.match(
    ticketDetailPanelSource,
    /name='assigneeIds'[\s\S]*options=\{panel\.editForm\.assigneeOptions\.map\(\(option\) => \(\{[\s\S]*value: option\.value,[\s\S]*label: option\.label,[\s\S]*}\)\)\}/,
  );
  assert.doesNotMatch(
    ticketDetailPanelSource,
    /label:\s*option\.secondaryLabel/,
  );
  assert.doesNotMatch(
    ticketDetailPanelSource,
    /\$\{option\.label\}\s*\(\$\{option\.secondaryLabel\}\)/,
  );
});
