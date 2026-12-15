import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css',
  ),
  'utf8',
);

test('mr detail header does not draw a divider below the pipeline meta row', () => {
  const headerBlock = css.match(/\.headerBlock\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.doesNotMatch(headerBlock, /border-bottom:/);
});

test('mr detail tabs do not override the Ant tabs nav separator pseudo element', () => {
  assert.doesNotMatch(
    css,
    /\.detailTabs\s*:global\(\.ant-tabs-nav::before\)\s*\{[\s\S]*?\n\}/,
  );
});
