import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-notice-board-modal.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-notice-board-modal.module.css'),
  'utf8',
);

test('dashboard notice board modal relies on the shared shell divider instead of duplicating it', () => {
  assert.match(source, /bodyClassName=\{styles\.modalBody\}/);

  const listRowBlock = css.match(/\.listRow\s*\{[^}]+\}/)?.[0] ?? '';
  const detailHeaderBlock = css.match(/\.detailHeader\s*\{[^}]+\}/)?.[0] ?? '';
  const modalBodyBlock = css.match(/\.modalBody\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(listRowBlock, /border-top:/);
  assert.doesNotMatch(detailHeaderBlock, /border-top:/);
  assert.match(modalBodyBlock, /padding-bottom:\s*0;/);
});
