import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveJenkinsPipelineDisplayName,
  resolveJenkinsPipelineIdentityName,
} from './jenkins-pipeline.ts';

test('resolveJenkinsPipelineIdentityName keeps single-pipeline fallback names for Jenkins detail routes', () => {
  assert.equal(
    resolveJenkinsPipelineIdentityName(
      {},
      { fallbackPipelineName: 'Deploy-Prod', pipelineIndex: 0, pipelineCount: 1 },
    ),
    'Deploy-Prod',
  );
});

test('resolveJenkinsPipelineIdentityName avoids duplicate route ids when multiple Jenkins pipelines share one fallback name', () => {
  const firstIdentity = resolveJenkinsPipelineIdentityName(
    {},
    { fallbackPipelineName: 'Deploy-Prod', pipelineIndex: 0, pipelineCount: 2 },
  );
  const secondIdentity = resolveJenkinsPipelineIdentityName(
    {},
    { fallbackPipelineName: 'Deploy-Prod', pipelineIndex: 1, pipelineCount: 2 },
  );

  assert.notEqual(firstIdentity, secondIdentity);
  assert.notEqual(
    `${firstIdentity}::1`,
    `${secondIdentity}::1`,
  );
});

test('resolveJenkinsPipelineDisplayName still prefers Jenkins job-specific names for UI labels', () => {
  assert.equal(
    resolveJenkinsPipelineDisplayName({
      jobName: 'Deploy-Blue',
      pipelineNm: 'Ignored',
      projectNm: 'Ignored Project',
    }, 'Deploy-Prod'),
    'Deploy-Blue',
  );
  assert.equal(
    resolveJenkinsPipelineDisplayName({}, 'Deploy-Prod'),
    'Deploy-Prod',
  );
});
