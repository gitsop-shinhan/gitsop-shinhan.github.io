import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenTsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/index.tsx',
  ),
  'utf8',
);

const screenTypesTs = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/types.ts',
  ),
  'utf8',
);

const screenActionsTs = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/actions.ts',
  ),
  'utf8',
);

test('organization MR screen forwards the shared updated-at sort and table filter controls into TableMR', () => {
  assert.match(screenTsx, /<TableMR[\s\S]*updatedAtSortOrder=\{data\.updatedAtSortOrder\}/);
  assert.match(screenTsx, /<TableMR[\s\S]*updatedAtSortActive=\{data\.updatedAtSortActive\}/);
  assert.match(screenTsx, /<TableMR[\s\S]*onToggleUpdatedAtSort=\{actions\.onToggleUpdatedAtSort\}/);
  assert.match(screenTsx, /<TableMR[\s\S]*titleHighlightKeyword=\{data\.searchKeyword\}/);
  assert.match(screenTsx, /<TableMR[\s\S]*filters=\{data\.tableFilters\}/);
  assert.match(screenTsx, /<TableMR[\s\S]*onFiltersChange=\{actions\.onChangeTableFilters\}/);
  assert.match(screenTypesTs, /updatedAtSortOrder:\s*'desc'\s*\|\s*'asc'/);
  assert.match(screenTypesTs, /updatedAtSortActive:\s*boolean/);
  assert.match(screenTypesTs, /tableFilters:\s*TableMRFilters/);
  assert.match(screenActionsTs, /onToggleUpdatedAtSort:\s*\(\)\s*=>\s*void/);
  assert.match(screenActionsTs, /onChangeTableFilters:\s*\(filters:\s*TableMRFilters\)\s*=>\s*void/);
});
