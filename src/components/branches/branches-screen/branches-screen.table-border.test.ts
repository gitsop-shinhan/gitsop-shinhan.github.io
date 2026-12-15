import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/branches/branches-screen/branches-screen.module.css',
  ),
  'utf8',
);

test('branches screen table wrap uses the same outer border treatment as git graph', () => {
  const tableWrapBlock = screenCssSource.match(/\.tableWrap\s*\{[^}]*\}/)?.[0] ?? '';

  assert.match(
    tableWrapBlock,
    /border:\s*1px solid var\(--ant-color-border\);/,
  );
  assert.match(
    tableWrapBlock,
    /border-radius:\s*var\(--ant-border-radius-lg,\s*var\(--border-radius\)\);/,
  );
  assert.match(
    tableWrapBlock,
    /overflow:\s*hidden;/,
  );
});

test('branches screen relies on the shared repo layout top spacing instead of adding its own 18px top padding', () => {
  const screenBlock = screenCssSource.match(/\.screen\s*\{[^}]*\}/)?.[0] ?? '';

  assert.doesNotMatch(screenBlock, /padding:\s*18px 0 24px;/);
  assert.doesNotMatch(screenBlock, /padding-top:\s*18px;/);
  assert.match(screenBlock, /padding:\s*0 0 24px;/);
});
