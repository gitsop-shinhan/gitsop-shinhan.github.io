import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoFilesPageCss = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/page.module.css',
  ),
  'utf8',
);

test('repo files page does not override Ant middle table header/body cell padding', () => {
  assert.doesNotMatch(
    repoFilesPageCss,
    /\.fileTable :global\(\.ant-table-wrapper \.ant-table\.ant-table-middle \.ant-table-thead > tr > th\)/,
  );
  assert.doesNotMatch(
    repoFilesPageCss,
    /\.fileTable :global\(\.ant-table-wrapper \.ant-table\.ant-table-middle \.ant-table-tbody > tr > td\)/,
  );
  assert.doesNotMatch(repoFilesPageCss, /\.fileNameCell\s*\{[\s\S]*padding-left:\s*20px;/);
  assert.doesNotMatch(repoFilesPageCss, /th:first-child\)\s*\{[\s\S]*padding-left:\s*20px;/);
  assert.doesNotMatch(repoFilesPageCss, /td:first-child\)\s*\{[\s\S]*padding-left:\s*20px;/);
});
