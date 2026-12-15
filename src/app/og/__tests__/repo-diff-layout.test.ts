import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const globalsCssSource = readFileSync(
  join(process.cwd(), 'src/app/globals.css'),
  'utf8',
);

const repoLayoutSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.tsx',
  ),
  'utf8',
);

const repoLayoutCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.module.css',
  ),
  'utf8',
);

const commitDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/commits/commit-detail-screen/index.tsx'),
  'utf8',
);

test('defines the shared content-flexible utility shell', () => {
  assert.match(
    globalsCssSource,
    /\.content-flexible\s*\{[\s\S]*width:\s*100%;[\s\S]*min-width:\s*0;[\s\S]*padding-left:\s*120px;[\s\S]*padding-right:\s*120px;/,
  );
});

test('switches the repo layout to content-flexible for MR detail changes tab and commit detail route', () => {
  assert.match(repoLayoutSource, /content-flexible/);
  assert.match(repoLayoutSource, /content-1604-fixed/);
  assert.match(repoLayoutSource, /isMergeRequestDetailRoute = .*merge-requests/);
  assert.match(repoLayoutSource, /isMergeRequestDetailChangesTabRoute/);
  assert.match(repoLayoutSource, /activeMrDetailTab === 'changes'/);
  assert.match(repoLayoutSource, /isCommitDetailRoute = .*commits/);
  assert.match(repoLayoutSource, /shouldUseFlexibleWidth = isMergeRequestDetailChangesTabRoute \|\| isCommitDetailRoute/);
  assert.match(repoLayoutSource, /commitDetailContentShell/);
  assert.match(repoLayoutCssSource, /\.commitDetailContentShell\s*\{/);
});

test('keeps commit detail sections on the shared flexible shell', () => {
  assert.match(commitDetailScreenSource, /content-flexible/);
  assert.doesNotMatch(commitDetailScreenSource, /content-1604-fixed/);
  assert.match(commitDetailScreenSource, /styles\.metaSection/);
  assert.match(commitDetailScreenSource, /styles\.changesSection/);
});
