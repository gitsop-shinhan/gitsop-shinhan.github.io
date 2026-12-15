import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildSecurityPipelineTriggerQuery,
  resolveSecurityPipelineTriggerEnvironment,
} from './security-pipeline.trigger.ts';

test('resolveSecurityPipelineTriggerEnvironment returns prod for main and test', () => {
  assert.equal(resolveSecurityPipelineTriggerEnvironment('main'), 'prod');
  assert.equal(resolveSecurityPipelineTriggerEnvironment('test'), 'prod');
  assert.equal(resolveSecurityPipelineTriggerEnvironment(' Main '), 'prod');
});

test('resolveSecurityPipelineTriggerEnvironment returns dev for other branches', () => {
  assert.equal(resolveSecurityPipelineTriggerEnvironment('dev'), 'dev');
  assert.equal(resolveSecurityPipelineTriggerEnvironment('feature/login'), 'dev');
});

test('buildSecurityPipelineTriggerQuery derives env from branch', () => {
  assert.deepEqual(
    buildSecurityPipelineTriggerQuery({
      branch: 'main',
      deployCode: '11111',
      imageTag: '20260330',
    }),
    {
      branch: 'main',
      deployCode: '11111',
      imageTag: '20260330',
      env: 'prod',
    },
  );
});
