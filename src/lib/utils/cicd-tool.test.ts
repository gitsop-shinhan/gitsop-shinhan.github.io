import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isJenkinsCicdToolName,
  supportsPipelineActionsForCicdTool,
} from './cicd-tool.ts';

test('isJenkinsCicdToolName treats cicd tool labels case-insensitively', () => {
  assert.equal(isJenkinsCicdToolName('jenkins'), true);
  assert.equal(isJenkinsCicdToolName('Jenkins'), true);
  assert.equal(isJenkinsCicdToolName('JENKINS'), true);
  assert.equal(isJenkinsCicdToolName(' Jenkins '), true);
  assert.equal(isJenkinsCicdToolName('gitlab-runner'), false);
  assert.equal(isJenkinsCicdToolName(undefined), false);
});

test('supportsPipelineActionsForCicdTool disables actions for Jenkins regardless of casing', () => {
  assert.equal(supportsPipelineActionsForCicdTool('jenkins'), false);
  assert.equal(supportsPipelineActionsForCicdTool('Jenkins'), false);
  assert.equal(supportsPipelineActionsForCicdTool('JENKINS'), false);
  assert.equal(supportsPipelineActionsForCicdTool('gitlab-runner'), true);
  assert.equal(supportsPipelineActionsForCicdTool(undefined), true);
});
