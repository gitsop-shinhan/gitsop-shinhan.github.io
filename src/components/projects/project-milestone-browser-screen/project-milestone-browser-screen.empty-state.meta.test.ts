import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

test('milestone detail drawer empty state uses the shared repository empty illustration', () => {
  assert.match(
    tsx,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.doesNotMatch(tsx, /resolveProjectMilestoneDetailEmptyState/);
  assert.match(
    tsx,
    /emptyTicketRenderer=\{\(\s*<Empty[\s\S]*?className=\{styles\.detailDrawerEmptyState\}/,
  );
  assert.match(
    tsx,
    /image=\{\(\s*<RepositoryEmptyStateImage \/>\s*\)\}/,
  );
  assert.match(
    tsx,
    /description=\{\(\s*<span className=\{styles\.detailDrawerEmptyStateDescription\}>\s*\{t\('ticketEmpty'\)\}/,
  );
});
