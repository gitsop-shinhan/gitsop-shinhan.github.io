import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/_components/GroupSearchResults.tsx',
  ),
  'utf8',
);

test('group search result cards render pagination chrome only when totals are greater than zero', () => {
  assert.match(
    tsx,
    /\{repositoryPagination && repositoryPagination\.total > 0 \? \(\s*<div className=\{styles\.pagination\}>[\s\S]*?<SolPagination[\s\S]*?total=\{repositoryPagination\.total\}/,
  );
  assert.match(
    tsx,
    /\{groupPagination && groupPagination\.total > 0 \? \(\s*<div className=\{styles\.pagination\}>[\s\S]*?<SolPagination[\s\S]*?total=\{groupPagination\.total\}/,
  );
});
