import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/index.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-personal-panel/dashboard-personal-panel.module.css'),
  'utf8',
);

test('forest character image uses the uploaded png dimensions', () => {
  assert.match(source, /width=\{214\}/);
  assert.match(source, /height=\{221\}/);

  const imageBlock = css.match(/\.characterImage\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(imageBlock, /width:\s*214px;/);
  assert.match(imageBlock, /height:\s*221px;/);
});
