import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tableMrSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/index.tsx'),
  'utf8',
);

test('title click stops propagation so one MR detail navigation is pushed per interaction', () => {
  assert.match(
    tableMrSource,
    /onClick=\{\(event\) => \{\s*event\.stopPropagation\(\);\s*actions\?\.onSelectRow\?\.\(record\.id\);\s*\}\}/,
  );
  assert.match(
    tableMrSource,
    /onRow=\{\(record\) => \(\{[\s\S]*onClick: \(\) => actions\?\.onSelectRow\?\.\(record\.id\)/,
  );
});
