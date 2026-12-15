import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const componentSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupSearchResults.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupSearchResults.module.css'),
  'utf8',
);

test('group search result cards use a dedicated 320px empty-state height instead of the page-level utility', () => {
  assert.match(
    cssSource,
    /\.cardEmptyState\s*\{[\s\S]*min-height:\s*320px;[\s\S]*\}/,
  );

  assert.match(
    componentSource,
    /className=\{styles\.cardEmptyState\}/,
  );

  assert.doesNotMatch(
    componentSource,
    /page-empty-state/,
  );
});
