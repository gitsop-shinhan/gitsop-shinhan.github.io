import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const sidebarSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/sidebar/index.tsx',
  ),
  'utf8',
);

const globalsCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/globals.css',
  ),
  'utf8',
);

test('sidebar root uses the Ant Menu item background token instead of a hardcoded sidebar background variable', () => {
  assert.match(sidebarSource, /className=\"ant-menu-css-var\"/);
  assert.match(sidebarSource, /background:\s*'var\(--ant-menu-item-bg\)'/);
  assert.doesNotMatch(sidebarSource, /background:\s*'var\(--color-bg-sidebar\)'/);
});

test('globals do not define the deprecated sidebar background variable', () => {
  assert.doesNotMatch(globalsCssSource, /--color-bg-sidebar:/);
});
