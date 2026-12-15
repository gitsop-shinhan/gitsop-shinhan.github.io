import assert from 'node:assert/strict';
import test from 'node:test';

const {
  buildPipelineJobLogBackHref,
  buildPipelineJobLogBranchHref,
  buildPipelineJobLogCommitHref,
  buildPipelineJobLogPipelineHref,
} = await import(new URL('./navigation.ts', import.meta.url).href);

const payload = {
  organizationCode: 'Gitlab',
  mainCode: 'platform',
  subCode: '-',
  repoCode: 'api',
  projectId: 10,
  pipelineIid: '3412',
  jobId: 'job-8',
  page: 3,
  ref: 'feature/log-ui',
  sha: '7bcac511668d124075790482f82e31114794a2c2',
  gitType: 'Gitlab',
} as const;

test('buildPipelineJobLogBackHref returns the current pipeline detail route with preserved query', () => {
  assert.equal(
    buildPipelineJobLogBackHref(payload),
    '/og/Gitlab/groups/platform/-/api/pipelines/3412?ref=feature%2Flog-ui&sha=7bcac511668d124075790482f82e31114794a2c2&gitType=Gitlab&page=3',
  );
});

test('buildPipelineJobLogPipelineHref matches the pipeline detail route', () => {
  assert.equal(
    buildPipelineJobLogPipelineHref(payload, '3412'),
    '/og/Gitlab/groups/platform/-/api/pipelines/3412?ref=feature%2Flog-ui&sha=7bcac511668d124075790482f82e31114794a2c2&gitType=Gitlab&page=3',
  );
});

test('buildPipelineJobLogCommitHref opens the commit detail with branch and gitType context', () => {
  assert.equal(
    buildPipelineJobLogCommitHref(payload, '7bcac511668d124075790482f82e31114794a2c2', 'feature/log-ui'),
    '/og/Gitlab/groups/platform/-/api/commits/7bcac511668d124075790482f82e31114794a2c2?branch=feature%2Flog-ui&gitType=Gitlab',
  );
});

test('buildPipelineJobLogBranchHref opens the repository root files view for the selected branch', () => {
  assert.equal(
    buildPipelineJobLogBranchHref(payload, 'feature/log-ui'),
    '/og/Gitlab/groups/platform/-/api?branch=feature%2Flog-ui&gitType=Gitlab',
  );
});
