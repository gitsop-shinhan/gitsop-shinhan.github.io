import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/page.tsx',
  ),
  'utf8',
);

const css = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/page.module.css',
  ),
  'utf8',
);

test('keeps the repository MR search controls on one row for desktop layouts', () => {
  const headerRightBlock = css.match(/\.headerRight\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(headerRightBlock, /flex-wrap:\s*nowrap;/);
});

test('stacks the repository MR search controls only on mobile layouts', () => {
  const mobileBlock = css.match(/@media\s*\(max-width:\s*768px\)\s*\{[\s\S]+\}\s*$/)?.[0] ?? '';

  assert.match(mobileBlock, /\.headerRight\s*\{[\s\S]*flex-direction:\s*column;/);
  assert.match(mobileBlock, /\.headerRight\s*\{[\s\S]*align-items:\s*stretch;/);
  assert.match(mobileBlock, /\.searchInput\s*\{[\s\S]*width:\s*100%;/);
});

test('hides the repository MR active tab indicator through the page-local tabs class', () => {
  assert.match(source, /<Tabs[\s\S]*className=\{styles\.tabs\}/);
  assert.match(css, /\.tabs\s*:global\(\.ant-tabs-ink-bar\)\s*\{[\s\S]*display:\s*none\s*!important;/);
  assert.match(css, /\.tabs\s*:global\(\.ant-tabs-nav::before\)\s*\{[\s\S]*display:\s*none\s*!important;/);
});
