import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const componentSource = readFileSync(
  join(
    process.cwd(),
    'src/components/commits/commit-detail-screen/index.tsx',
  ),
  'utf8',
);

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/components/commits/commit-detail-screen/actions.ts',
  ),
  'utf8',
);

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/commits/[ref]/page.tsx',
  ),
  'utf8',
);

test('commit detail screen renders a dedicated related pipeline row', () => {
  assert.match(componentSource, /PipelineStatusIcon/);
  assert.match(componentSource, /PipelineStageSummary/);
  assert.match(componentSource, /relatedPipeline/);
  assert.match(componentSource, /actions\.onOpenPipeline/);
});

test('commit detail actions expose pipeline navigation', () => {
  assert.match(actionsSource, /onOpenPipeline:\s*\(pipelineIid: string\)/);
});

test('commit detail page loads related pipeline data by commit sha', () => {
  assert.match(pageSource, /getBuildPipelineProjectId/);
  assert.match(pageSource, /sha:\s*resolvedCommitId/);
});
