import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.module.css'),
  'utf8',
);

test('groups page toolbar owns the 16px spacing below the title row', () => {
  const tsx = readFileSync(
    join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.tsx'),
    'utf8',
  );
  const toolbarBlock = css.match(/\.toolbar\s*\{[^}]+\}/)?.[0] ?? '';
  const contentAreaBlock = css.match(/\.contentArea\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(toolbarBlock, /margin-top:\s*var\(--ant-margin,\s*16px\);/);
  assert.match(contentAreaBlock, /margin-top:\s*var\(--ant-margin,\s*16px\);/);
  assert.doesNotMatch(css, /\.headerWithToolbar\s*\{[^}]*margin-bottom:/);
  assert.match(tsx, /<div className=\{styles\.toolbar\}>/);
  assert.match(tsx, /<div className=\{styles\.toolbarControls\}>/);
  assert.doesNotMatch(tsx, /<Flex align="center" justify="space-between" className=\{styles\.toolbar\}>/);
});
