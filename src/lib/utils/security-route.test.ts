import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildRepositorySecurityTabPath,
  buildSecurityExecutionPath,
  buildSecurityPipelineDetailPath,
} from './security-route.ts';

test('buildRepositorySecurityTabPath points to repo security tab with deployCode and branch', () => {
  assert.equal(
    buildRepositorySecurityTabPath({
      organizationCode: 'Gitlab',
      routeInfo: {
        mainCode: 'RFD',
        subCode: '',
        repoCode: 'aic-bpt-backend-com',
      },
      scanType: 'sast',
      branchName: 'mock/request-1624',
      deployCode: '1624',
    }),
    '/og/Gitlab/groups/RFD/-/aic-bpt-backend-com/securities?scanType=sast&branch=mock%2Frequest-1624&deployCode=1624',
  );
});

test('buildSecurityExecutionPath uses placeholder segment for root-group repositories', () => {
  assert.equal(
    buildSecurityExecutionPath({
      organizationCode: 'Gitlab',
      routeInfo: {
        mainCode: 'RFD',
        subCode: '',
        repoCode: 'aic-bpt-backend-com',
      },
      secId: 'sec-1',
      scanType: 'sast',
      branchName: 'dev',
    }),
    '/og/Gitlab/groups/RFD/-/aic-bpt-backend-com/securities/sec-1?scanType=sast&branch=dev',
  );
});

test('buildSecurityExecutionPath preserves subgroup segment for subgroup repositories', () => {
  assert.equal(
    buildSecurityExecutionPath({
      organizationCode: 'Gitlab',
      routeInfo: {
        mainCode: 'RFD',
        subCode: 'CHB',
        repoCode: 'aic-bpt-backend-com',
      },
      secId: 'sec-2',
      scanType: 'sast',
    }),
    '/og/Gitlab/groups/RFD/CHB/aic-bpt-backend-com/securities/sec-2?scanType=sast',
  );
});

test('buildSecurityPipelineDetailPath preserves branch and systemEnv query state', () => {
  assert.equal(
    buildSecurityPipelineDetailPath({
      organizationCode: 'Gitlab',
      routeInfo: {
        mainCode: 'GMD',
        subCode: 'CHB',
        repoCode: 'aic-bpt-backend-com',
      },
      secId: 'sec-99',
      buildId: '2201',
      branchName: 'dev',
      systemEnv: 'dev',
    }),
    '/og/Gitlab/groups/GMD/CHB/aic-bpt-backend-com/securities/sec-99/pipelines/2201?branch=dev&systemEnv=dev',
  );
});
