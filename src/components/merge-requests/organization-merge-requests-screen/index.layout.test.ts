import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const cssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/index.module.css',
  ),
  'utf8',
);

test('keeps the merge requests content area as a simple vertical stack shell', () => {
  const contentAreaBlock = cssSource.match(/\.contentArea\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(contentAreaBlock, /gap:\s*40px;/);
});

test('keeps organization MR tabs flat without nav separator or ink bar', () => {
  const tabsNavBlock = cssSource.match(/\.flatTabs\s*:global\(\.ant-tabs-nav\)\s*\{[^}]+\}/)?.[0] ?? '';
  const tabsInkBarBlock = cssSource.match(/\.flatTabs\s*:global\(\.ant-tabs-ink-bar\)\s*\{[^}]+\}/)?.[0] ?? '';
  const tabsNavBeforeBlock = cssSource.match(/\.flatTabs\s*:global\(\.ant-tabs-nav::before\)\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(tabsNavBlock, /margin:\s*0\s*!important;/);
  assert.match(tabsInkBarBlock, /display:\s*none\s*!important;/);
  assert.match(tabsNavBeforeBlock, /display:\s*none\s*!important;/);
});

test('keeps the lower MR list section inset without painting over the dashboard gap', () => {
  const mrListSectionBlock = cssSource.match(/\.mrListSection\s*\{[^}]+\}/)?.[0] ?? '';
  const mrListSectionBeforeBlock = cssSource.match(/\.mrListSection::before\s*\{[^}]+\}/)?.[0] ?? '';
  const mrListSurfaceBlock = cssSource.match(/\.mrListSurface\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(mrListSectionBlock, /position:\s*relative;/);
  assert.match(mrListSectionBlock, /isolation:\s*isolate;/);
  assert.match(mrListSectionBeforeBlock, /content:\s*'';/);
  assert.match(mrListSectionBeforeBlock, /background:\s*var\(--color-bg-container\);/);
  assert.match(mrListSectionBeforeBlock, /box-shadow:\s*0\s+100vh\s+0\s+100vh\s+var\(--color-bg-container\);/);
  assert.doesNotMatch(mrListSectionBeforeBlock, /height:\s*calc\(100%\s*\+\s*100vh\);/);
  assert.match(mrListSectionBeforeBlock, /left:\s*calc\(50%\s*-\s*50vw\);/);
  assert.match(mrListSectionBeforeBlock, /right:\s*calc\(50%\s*-\s*50vw\);/);
  assert.match(mrListSurfaceBlock, /gap:\s*16px;/);
  assert.match(mrListSurfaceBlock, /padding-top:\s*40px;/);
});
