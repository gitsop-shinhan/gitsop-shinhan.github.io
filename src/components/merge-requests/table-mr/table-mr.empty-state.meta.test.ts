import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/table-mr/index.tsx',
  ),
  'utf8',
);

test('table MR empty state uses the shared repository empty illustration', () => {
  assert.match(
    tsx,
    /import \{ Avatar, Empty, Table, theme \} from 'antd';/,
  );
  assert.match(
    tsx,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.match(
    tsx,
    /const emptyContent = \(\s*<Empty[\s\S]*?className=\{styles\.emptyState\}/,
  );
  assert.match(
    tsx,
    /image=\{\(\s*<RepositoryEmptyStateImage \/>\s*\)\}/,
  );
  assert.match(
    tsx,
    /description=\{\(\s*<div className=\{styles\.emptyText\}>/,
  );
});
