import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/page.tsx',
  ),
  'utf8',
);

const pipelineDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/[pipelineId]/page.tsx',
  ),
  'utf8',
);

const pipelineListPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/page.tsx',
  ),
  'utf8',
);

const pipelineListActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/_actions/pipeline-list.actions.ts',
  ),
  'utf8',
);

const pipelineDetailActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/[pipelineId]/_actions/pipeline-detail.actions.ts',
  ),
  'utf8',
);

test('MR detail pipeline navigation opens pipeline detail with default dev branch query', () => {
  assert.match(mrDetailPageSource, /onSelectPipeline:\s*\(pipelineIid:\s*string\)\s*=>\s*\{/);
  assert.match(mrDetailPageSource, /router\.push\(`\$\{basePath\}\/pipelines\/\$\{encodeURIComponent\(pipelineIid\)\}\?branch=dev`\)/);
});

test('pipeline detail page reads the returnTo query into its load payload', () => {
  assert.match(pipelineDetailPageSource, /const ref = searchParams\.get\('ref'\) \?\? searchParams\.get\('branch'\) \?\? undefined;/);
  assert.match(pipelineDetailPageSource, /const returnTo = searchParams\.get\('returnTo'\) \?\? undefined;/);
  assert.match(pipelineDetailPageSource, /returnTo,/);
});

test('pipeline detail back action prefers the preserved origin route over the list page', () => {
  assert.match(pipelineDetailActionsSource, /if \(payload\.returnTo\) \{/);
  assert.match(pipelineDetailActionsSource, /options\.push\(payload\.returnTo\);/);
});

test('pipeline list page passes the current route into list actions as returnTo context', () => {
  assert.match(pipelineListPageSource, /const currentRoute = useMemo\(\(\) => \{/);
  assert.match(pipelineListPageSource, /const query = searchParams\.toString\(\);/);
  assert.match(pipelineListPageSource, /return query \? `\$\{pathname\}\?\$\{query\}` : pathname;/);
  assert.match(pipelineListPageSource, /getReturnTo:\s*\(\)\s*=>\s*currentRoute,/);
});

test('pipeline list navigation appends returnTo when opening pipeline detail', () => {
  assert.match(pipelineListActionsSource, /getReturnTo\?: \(\) => string \| undefined;/);
  assert.match(pipelineListActionsSource, /if \(options\?\.returnTo\) \{/);
  assert.match(pipelineListActionsSource, /query\.set\('returnTo', options\.returnTo\);/);
  assert.match(pipelineListActionsSource, /returnTo:\s*options\.getReturnTo\?\.\(\),/);
});
