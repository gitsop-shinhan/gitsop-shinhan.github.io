import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tableMrSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/index.tsx'),
  'utf8',
);

const tableMrCssSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/index.module.css'),
  'utf8',
);

test('TableMR delegates updated-at sorting UI to Ant Design default sorter affordance', () => {
  assert.match(tableMrSource, /sorter:\s*onToggleUpdatedAtSort\s*\?\s*true\s*:\s*undefined/);
  assert.match(tableMrSource, /updatedAtSortActive\?: boolean/);
  assert.match(tableMrSource, /sortDirections:\s*onToggleUpdatedAtSort\s*\?\s*\[\s*'ascend',\s*'descend',\s*'ascend'\s*\]\s*:\s*undefined/);
  assert.match(
    tableMrSource,
    /sortOrder:\s*onToggleUpdatedAtSort && updatedAtSortActive[\s\S]*updatedAtSortOrder === 'asc'\s*\?\s*'ascend'\s*:\s*'descend'[\s\S]*:\s*undefined/,
  );
  assert.match(tableMrSource, /extra\.action === 'sort'/);
  assert.match(tableMrSource, /extra\.action === 'filter'/);
  assert.doesNotMatch(tableMrSource, /SortAscendingOutlined/);
  assert.doesNotMatch(tableMrSource, /SortDescendingOutlined/);
  assert.doesNotMatch(tableMrSource, /SortNeutralOutlined/);
  assert.doesNotMatch(tableMrSource, /sortHeaderButton/);
  assert.doesNotMatch(tableMrCssSource, /\.sortIcon\s*\{/);
  assert.doesNotMatch(tableMrCssSource, /\.sortHeaderButton\s*\{/);
});
