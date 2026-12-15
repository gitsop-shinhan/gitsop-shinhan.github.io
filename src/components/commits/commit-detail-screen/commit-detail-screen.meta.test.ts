import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/commits/commit-detail-screen/index.tsx',
  ),
  'utf8',
);

test('commit meta row keeps spacing without rendering the commit glyph icon', () => {
  const metaBlock = tsx.match(
    /<div className=\{styles\.metaPrimary\}>[\s\S]*?<div className=\{styles\.commitTagGroup\}>[\s\S]*?<\/div>\s*<\/div>/,
  )?.[0] ?? '';

  assert.match(metaBlock, /<Text strong>\{t\('commitLabel'\)\}<\/Text>/);
  assert.doesNotMatch(metaBlock, /ShiIconGitCommitLine/);
});

test('commit relation card applies layout background token to antd card body', () => {
  assert.match(
    tsx,
    /<Card[\s\S]*className=\{styles\.relationsCard\}[\s\S]*styles=\{\{\s*body:\s*\{\s*padding:\s*0,\s*backgroundColor:\s*token\.colorBgLayout\s*\}\s*\}\}/,
  );
});
