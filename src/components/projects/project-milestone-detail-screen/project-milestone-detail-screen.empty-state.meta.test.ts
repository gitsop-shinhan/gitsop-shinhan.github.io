import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-detail-screen/index.tsx',
  ),
  'utf8',
);

test('milestone detail screen empty state uses the shared repository empty illustration', () => {
  assert.match(
    tsx,
    /import \{\s*Button,\s*Empty,\s*Result,\s*theme,\s*\} from 'antd';/,
  );
  assert.match(
    tsx,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.doesNotMatch(tsx, /resolveProjectMilestoneDetailEmptyState/);
  assert.match(
    tsx,
    /emptyTicketRenderer=\{\(\s*<Empty[\s\S]*?className=\{styles\.emptyState\}/,
  );
  assert.match(
    tsx,
    /image=\{\(\s*<RepositoryEmptyStateImage \/>\s*\)\}/,
  );
  assert.match(
    tsx,
    /description=\{\(\s*<span className=\{styles\.emptyStateDescription\}>\s*\{t\('ticketEmpty'\)\}/,
  );
});
