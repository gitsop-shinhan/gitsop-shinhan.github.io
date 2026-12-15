import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/common/file-tree-sidebar/index.tsx',
  ),
  'utf8',
);
const css = readFileSync(
  join(
    process.cwd(),
    'src/components/common/file-tree-sidebar/file-tree-sidebar.module.css',
  ),
  'utf8',
);

test('renders the file tree without virtual scrolling so its height fits content', () => {
  assert.match(tsx, /<Tree[\s\S]*virtual=\{false\}/);
});

test('keeps the scrollable tree wrapper horizontal-only so it does not create its own vertical scrollbar', () => {
  const wrapperBlock = css.match(/\.treeWrapperScrollable\s*\{[^}]+\}/)?.[0] ?? '';
  const holderBlock = css.match(
    /\.treeWrapperScrollable :global\(\.ant-tree-list\),[\s\S]*?\.treeWrapperScrollable :global\(\.ant-tree-list-holder-inner\)\s*\{[^}]+\}/,
  )?.[0] ?? '';

  assert.match(wrapperBlock, /overflow-x:\s*auto;/);
  assert.match(wrapperBlock, /overflow-y:\s*hidden;/);
  assert.match(holderBlock, /height:\s*auto !important;/);
  assert.match(holderBlock, /max-height:\s*none !important;/);
});

test('does not hide Ant Tree leaf connector lines', () => {
  assert.doesNotMatch(
    css,
    /\.treeWrapper\s*:global\(\.ant-tree-switcher-leaf-line\)\s*\{[\s\S]*display:\s*none !important;[\s\S]*\}/,
  );
});

test('keeps the tree content wrapper aligned with Ant Tree default horizontal flow', () => {
  const contentWrapperBlock = css.match(
    /\.treeWrapper\s*:global\(\.ant-tree-node-content-wrapper\)\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';

  assert.doesNotMatch(contentWrapperBlock, /padding-inline-start:/);
});

test('positions indent guide lines for the compact 12px indent width', () => {
  const indentBlock = css.match(
    /\.treeWrapper\s*:global\(\.ant-tree-indent-unit\)\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';
  const indentBeforeBlock = css.match(
    /\.treeWrapper\s*:global\(\.ant-tree-indent-unit::before\)\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';

  assert.match(indentBlock, /width:\s*12px !important;/);
  assert.match(indentBeforeBlock, /inset-inline-end:\s*5px !important;/);
});

test('positions leaf connector lines for the compact 12px switcher width', () => {
  const leafBeforeBlock = css.match(
    /\.treeWrapper\s*:global\(\.ant-tree-switcher-leaf-line::before\)\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';
  const leafAfterBlock = css.match(
    /\.treeWrapper\s*:global\(\.ant-tree-switcher-leaf-line::after\)\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';

  assert.match(leafBeforeBlock, /inset-inline-end:\s*5px !important;/);
  assert.match(leafAfterBlock, /width:\s*6px !important;/);
});

test('keeps scrollable tree rows on the same content-wrapper alignment as the default tree', () => {
  const scrollableContentWrapperBlock = css.match(
    /\.treeWrapperScrollable\s*:global\(\.ant-tree-node-content-wrapper\)\s*\{[\s\S]*?\n\}/,
  )?.[0] ?? '';

  assert.doesNotMatch(scrollableContentWrapperBlock, /width:\s*max-content;/);
  assert.doesNotMatch(scrollableContentWrapperBlock, /flex:\s*0 0 auto !important;/);
});
