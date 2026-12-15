import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const listActionsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/_actions/pipeline-list.actions.ts'),
  'utf8',
);

const detailActionsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/[pipelineId]/_actions/pipeline-detail.actions.ts'),
  'utf8',
);

test('pipeline list actions implement manual play through the job play API', () => {
  assert.match(listActionsSource, /onPlayManualJob:\s*async\s*\(payload:/);
  assert.match(listActionsSource, /postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay\(getApiClient\(\),\s*\{/);
  assert.match(listActionsSource, /const manualJobId = toPositiveNumber\(payload\.jobId\);/);
  assert.match(listActionsSource, /jobId:\s*manualJobId/);
  assert.match(listActionsSource, /body:\s*toVariableEntries\(payload\.variables\)/);
});

test('pipeline detail actions implement manual play through the job play API', () => {
  assert.match(detailActionsSource, /onPlayManualJob:\s*async\s*\(payload:/);
  assert.match(detailActionsSource, /postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay\(getApiClient\(\),\s*\{/);
  assert.match(detailActionsSource, /const manualJobId = toPositiveNumber\(payload\.jobId\);/);
  assert.match(detailActionsSource, /jobId:\s*manualJobId/);
  assert.match(detailActionsSource, /body:\s*toVariableEntries\(payload\.variables\)/);
});
