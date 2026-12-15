import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-personal-panel.module.css'),
  'utf8',
);

test('forest panel uses the updated figma padding', () => {
  const panelBlock = css.match(/\.panel\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(panelBlock, /padding:\s*33px 33px 33px;/);
});
