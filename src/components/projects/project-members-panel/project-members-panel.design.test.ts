import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/projects/project-members-panel/index.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-members-panel/project-members-panel.module.css'),
  'utf8',
);

test('project members panel supports edit-screen loading and empty states', () => {
  assert.match(source, /selectedMembersLoading\?: boolean;/);
  assert.match(source, /emptyContent\?: ReactNode;/);
  assert.match(source, /selectedMembersLoading && \(value\?\.length \?\? 0\) > 0/);
  assert.match(source, /emptyContent \? \(/);
});

test('project members panel uses the Figma-aligned search and removal controls', () => {
  assert.match(source, /className=\{styles\.searchSelect\}/);
  assert.match(source, /shape=\"circle\"/);
  assert.match(source, /size=\"small\"/);
  assert.match(source, /className=\{styles\.removeButton\}/);
  assert.match(source, /icon=\{<CloseOutlined className=\{styles\.removeIcon\} \/>\}/);
});

test('project members panel keeps the member surface on tokenized elevated styling', () => {
  const memberColumnBlock = cssSource.match(/\.memberColumn\s*\{[^}]+\}/)?.[0] ?? '';
  const memberCardBlock = cssSource.match(/\.memberCard\s*\{[^}]+\}/)?.[0] ?? '';
  const memberListItemBlock = cssSource.match(/\.memberListItem\s*\{[^}]+\}/)?.[0] ?? '';
  const memberIdentityBlock = cssSource.match(/\.memberIdentity\s*\{[^}]+\}/)?.[0] ?? '';
  const memberPanelTitleBlock = cssSource.match(/\.memberPanelTitle\s*\{[^}]+\}/)?.[0] ?? '';
  const removeButtonBlock = cssSource.match(/\.removeButton\s*\{[^}]+\}/)?.[0] ?? '';
  const removeIconBlock = cssSource.match(/\.removeIcon\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(memberColumnBlock, /width:\s*100%;/);
  assert.match(memberColumnBlock, /max-width:\s*389px;/);
  assert.match(memberCardBlock, /background:\s*var\(--project-members-panel-bg\);/);
  assert.match(memberCardBlock, /border:\s*none;/);
  assert.match(memberCardBlock, /border-radius:\s*var\(--project-members-panel-radius\);/);
  assert.match(memberCardBlock, /box-sizing:\s*border-box;/);
  assert.match(memberListItemBlock, /padding:\s*var\(--ant-padding-sm,\s*12px\)\s+0;/);
  assert.doesNotMatch(memberListItemBlock, /border-bottom:/);
  assert.match(memberIdentityBlock, /gap:\s*var\(--ant-margin-xs,\s*8px\);/);
  assert.match(memberPanelTitleBlock, /color:\s*var\(--project-members-panel-title-color\);/);
  assert.match(removeButtonBlock, /border:\s*none;/);
  assert.match(removeButtonBlock, /box-shadow:\s*none;/);
  assert.match(removeIconBlock, /font-size:\s*var\(--project-members-remove-icon-size\);/);
  assert.match(removeIconBlock, /color:\s*var\(--project-members-remove-icon-color\);/);
});

test('project members panel sources the panel background from fill quaternary and keeps tertiary title tone', () => {
  assert.match(
    source,
    /'--project-members-panel-bg':\s*extendedToken\.colorFillQuaternary\s*\?\?\s*token\.colorBgElevated\s*\?\?\s*token\.colorBgContainer,/,
  );
  assert.match(source, /'--project-members-panel-title-color':\s*tertiaryTextColor,/);
  assert.match(source, /'--project-members-remove-icon-size':\s*'14px',/);
});

test('project members panel no longer depends on ant-card-body overrides', () => {
  assert.doesNotMatch(cssSource, /ant-card-body/);
});
