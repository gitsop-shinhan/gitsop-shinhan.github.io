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

const headerSearchSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/app-header/header-repository-search.tsx',
  ),
  'utf8',
);

const headerProfileMenuSource = readFileSync(
  join(
    process.cwd(),
    'src/components/layout/app-header/header-profile-menu.tsx',
  ),
  'utf8',
);

test('marks sidebar navigation items as unsaved-change-aware navigation targets', () => {
  assert.match(sidebarSource, /UNSAVED_CHANGES_NAVIGATION_CLASSNAME/);
  assert.match(sidebarSource, /className: UNSAVED_CHANGES_NAVIGATION_CLASSNAME/);
});

test('marks header search result buttons as unsaved-change-aware navigation targets', () => {
  assert.match(headerSearchSource, /unsavedChangesNavigationProps/);
  assert.match(headerSearchSource, /\{\.\.\.unsavedChangesNavigationProps\}/);
});

test('marks logout action as an unsaved-change-aware navigation target', () => {
  assert.match(headerProfileMenuSource, /unsavedChangesNavigationProps/);
  assert.match(headerProfileMenuSource, /\{\.\.\.unsavedChangesNavigationProps\}/);
});
