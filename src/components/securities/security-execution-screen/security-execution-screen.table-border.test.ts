import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/securities/security-execution-screen/security-execution-screen.module.css',
  ),
  'utf8',
);

test('security execution screen table wrap uses the same outer border treatment as branches', () => {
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
