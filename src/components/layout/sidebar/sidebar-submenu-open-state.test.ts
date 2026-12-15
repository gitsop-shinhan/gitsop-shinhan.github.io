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

test('keeps parent submenu open while navigating within submenu routes', () => {
  assert.match(sidebarSource, /const expandedMenuKey = resolveParentMenuKey\(selectedKey\);/);
  assert.match(sidebarSource, /if \(!expandedMenuKey\) {\s*return \[\];\s*}/s);
  assert.match(sidebarSource, /return \[expandedMenuKey\];/);
});

test('does not reset open submenu state on every route change', () => {
  assert.doesNotMatch(sidebarSource, /routeKeyRef/);
  assert.doesNotMatch(sidebarSource, /const routeKey = `\$\{pathname\}\?\$\{currentQueryString\}`;/);
});
