import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/commits/commit-list-screen/index.tsx'),
  'utf8',
);

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/commits/page.tsx',
  ),
  'utf8',
);

const typesSource = readFileSync(
  join(process.cwd(), 'src/components/commits/commit-list-screen/types.ts'),
  'utf8',
);

test('commit list screen can display a one-off selected ref label in the dropdown', () => {
  assert.match(typesSource, /selectedRefLabel\?: string;/);
  assert.match(screenSource, /value=\{data\.selectedRefLabel \?\? data\.selectedBranch\}/);
});

test('commits page keeps tag state for display while querying the API by sha', () => {
  assert.match(pageSource, /const selectedTag = searchParams\.get\('tag'\)/);
  assert.match(pageSource, /selectedRefLabel:\s*selectedTag \|\| undefined/);
  assert.match(pageSource, /next\.delete\('tag'\)/);
  assert.match(pageSource, /selectedTag && branchName === selectedTag/);
  assert.match(pageSource, /next\.delete\('sha'\)/);
});
