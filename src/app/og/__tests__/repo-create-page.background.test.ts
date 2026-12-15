import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoCreatePageCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/new/CreateRepoPage.module.css',
  ),
  'utf8',
);

test('repo create page does not override the shared organization content background', () => {
  assert.doesNotMatch(
    repoCreatePageCssSource,
    /\.page\s*\{[\s\S]*background:\s*var\(--ant-color-bg-layout\);/,
  );
});
