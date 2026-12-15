import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getDefaultSecurityPipelineImageTag,
  isValidSecurityPipelineImageTag,
} from './securities-screen.presentation.ts';

test('getDefaultSecurityPipelineImageTag formats date as YYYYMMDD', () => {
  assert.equal(
    getDefaultSecurityPipelineImageTag(new Date('2026-03-30T00:00:00Z')),
    '20260330',
  );
});

test('isValidSecurityPipelineImageTag accepts eight digit dates', () => {
  assert.equal(isValidSecurityPipelineImageTag('20260330'), true);
});

test('isValidSecurityPipelineImageTag rejects non-date text', () => {
  assert.equal(isValidSecurityPipelineImageTag('2026-03-30'), false);
});
