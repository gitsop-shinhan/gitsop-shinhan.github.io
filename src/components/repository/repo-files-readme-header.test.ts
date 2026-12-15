import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoFilesPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/page.tsx',
  ),
  'utf8',
);

const repoFilesPageCss = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/(files-content)/page.module.css',
  ),
  'utf8',
);

test('repo files page does not render the separate README title and bookmark header block', () => {
  assert.doesNotMatch(repoFilesPageSource, /<div className=\{styles\.readmeTitle\}>/);
  assert.doesNotMatch(repoFilesPageSource, /<ReadFilled[^>]+aria-label="README"/);
  assert.doesNotMatch(repoFilesPageCss, /\.readmeTitle\s*\{/);
});
