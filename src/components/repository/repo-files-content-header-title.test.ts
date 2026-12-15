import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const contentsHeaderSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/_components/ContentsHeader.tsx',
  ),
  'utf8',
);

test('repo files content header shows title row only when a folder or file path is selected', () => {
  assert.match(contentsHeaderSource, /isBlobPage \? \(/);
  assert.match(contentsHeaderSource, /<ShiIconFileList[^>]*>/);
  assert.match(contentsHeaderSource, /<FolderOpenOutlined[^>]*>/);
  assert.match(contentsHeaderSource, /<h3 className=\{styles\.contentTitle\}>\{contentTitle\}<\/h3>/);
  assert.match(
    contentsHeaderSource,
    /\{pathSegments\.length > 0 && \(\s*<div className=\{styles\.contentsRow2\}>/,
  );
});
