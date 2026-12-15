import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx',
  ),
  'utf8',
);
const css = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css',
  ),
  'utf8',
);
const themeSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.theme.ts',
  ),
  'utf8',
);

test('uses a Files-aligned sidebar shell for changes navigation', () => {
  const sidebarBlock = css.match(/(?:^|\n)\.sidebar\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const workspaceBlock = css.match(/\.workspace\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const fullModeSidebarBlock = css.match(/\.fullModeSidebarColumn \.sidebar\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(sidebarBlock, /width:\s*392px;/);
  assert.match(
    sidebarBlock,
    /background:\s*var\(--ant-shi-color-neutral-2,\s*var\(--color-bg-container\)\);/,
  );
  assert.match(sidebarBlock, /padding:\s*16px;/);
  assert.match(sidebarBlock, /border:\s*0;/);
  assert.match(sidebarBlock, /border-radius:\s*12px;/);
  assert.match(sidebarBlock, /gap:\s*12px;/);
  assert.match(sidebarBlock, /overflow:\s*visible;/);
  assert.match(workspaceBlock, /column-gap:\s*16px;/);
  assert.match(fullModeSidebarBlock, /min-height:\s*100%;/);
  assert.match(fullModeSidebarBlock, /height:\s*auto;/);
});

test('renders the files panel header inside the sidebar', () => {
  assert.match(tsx, /className=\{styles\.filesPanelHeader\}/);
  assert.match(tsx, /className=\{styles\.filesPanelTitle\}/);
  assert.match(tsx, /className=\{styles\.filesPanelButton\}/);
});

test('uses the same Files title markup and tokenized styling as the repository tree header', () => {
  const filesPanelTitleBlock = css.match(/\.filesPanelTitle\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(tsx, /<Typography\.Title level=\{4\} className=\{styles\.filesPanelTitle\}>/);
  assert.match(filesPanelTitleBlock, /color:\s*var\(--repo-tree-header-title-color\) !important;/);
  assert.match(filesPanelTitleBlock, /font-size:\s*var\(--repo-tree-header-title-font-size\) !important;/);
  assert.match(filesPanelTitleBlock, /line-height:\s*var\(--repo-tree-header-title-line-height\) !important;/);
  assert.match(themeSource, /'--repo-tree-header-title-color':/);
  assert.match(themeSource, /'--repo-tree-header-title-font-size':/);
  assert.match(themeSource, /'--repo-tree-header-title-line-height':/);
});

test('does not override tree row typography and state colors in ChangesTab', () => {
  assert.doesNotMatch(css, /\.fileTreeViewer :global\(\.ant-tree\)\s*\{[\s\S]*font-size:/);
  assert.doesNotMatch(
    css,
    /\.fileTreeViewer :global\(\.ant-tree-node-content-wrapper\.ant-tree-node-selected\)\s*\{/,
  );
  assert.doesNotMatch(
    css,
    /\.fileTreeViewer :global\(\.ant-tree-node-content-wrapper:hover\)\s*\{/,
  );
  assert.doesNotMatch(css, /\.fileTreeViewer :global\(\.ant-tree-title\)\s*\{[\s\S]*font-size:/);
});

test('places the collapsed Files button before the summary title in summary mode', () => {
  assert.match(
    tsx,
    /<div className=\{styles\.summaryToolbarLeading\}>\s*\{isSidebarCollapsed \? openFilesButton : null\}\s*<div className=\{styles\.summarySectionTitle\}>\{summaryHeaderTitle\}<\/div>/,
  );
});

test('removes layout gap when the sidebar is collapsed', () => {
  const toolbarClosedBlock = css.match(/\.toolbarClosed\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const workspaceClosedBlock = css.match(/\.workspaceClosed\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(toolbarClosedBlock, /column-gap:\s*0;/);
  assert.match(workspaceClosedBlock, /column-gap:\s*0;/);
});

test('lets the full changes sidebar span the toolbar and diff content rows', () => {
  const fullModeLayoutBlock = css.match(/\.fullModeLayout\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const fullModeSidebarColumnBlock = css.match(/\.fullModeSidebarColumn\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(tsx, /styles\.fullModeLayout/);
  assert.match(tsx, /styles\.fullModeSidebarColumn/);
  assert.match(fullModeLayoutBlock, /grid-template-rows:\s*auto minmax\(0,\s*1fr\);/);
  assert.match(fullModeSidebarColumnBlock, /grid-row:\s*1\s*\/\s*span 2;/);
});

test('places the collapsed Files button before the back button in full mode', () => {
  const fullModeClosedBlock = css.match(/\.fullModeLayoutClosed\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(
    tsx,
    /<div className=\{styles\.toolbarLeading\}>\s*\{!isSummaryToolbar && isSidebarCollapsed \? openFilesButton : null\}\s*<BackButton/,
  );
  assert.match(fullModeClosedBlock, /grid-template-columns:\s*minmax\(0,\s*1fr\);/);
});

test('toggles folder expansion when a directory title is selected in changes trees', () => {
  assert.match(
    tsx,
    /if \(key\.startsWith\('folder:'\)\) \{\s*setExpandedKeys\(\(prev\) =>\s*prev\.includes\(key\)\s*\?\s*prev\.filter\(\(expandedKey\) => expandedKey !== key\)\s*:\s*\[\.\.\.prev, key\],\s*\);\s*return;\s*\}/,
  );
});
