import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoLayoutCss = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.module.css',
  ),
  'utf8',
);

test('repo files body area does not add extra top spacing below the tabs', () => {
  const bodyFilesBlock = repoLayoutCss.match(/\.bodyFiles\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(bodyFilesBlock, /padding-top:/);
});

test('repo files tree sidebar uses a fully rounded card container', () => {
  const treeSidebarBlock = repoLayoutCss.match(/\.treeSidebar\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(treeSidebarBlock, /border-radius:\s*12px;/);
  assert.match(treeSidebarBlock, /border:\s*0;/);
  assert.doesNotMatch(treeSidebarBlock, /border-radius:\s*0 0 16px 16px;/);
});

test('repo files tree sidebar uses shi neutral-2 background token with container fallback', () => {
  const treeSidebarBlock = repoLayoutCss.match(/\.treeSidebar\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(
    treeSidebarBlock,
    /background:\s*var\(--ant-shi-color-neutral-2,\s*var\(--color-bg-container\)\);/,
  );
});
