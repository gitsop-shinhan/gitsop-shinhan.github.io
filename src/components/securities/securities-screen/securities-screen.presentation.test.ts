import assert from 'node:assert/strict';
import test from 'node:test';

import { getSecurityPipelineCellMode } from './securities-screen.presentation.ts';

test('getSecurityPipelineCellMode returns loading while pipeline detail query is fetching', () => {
  assert.equal(
    getSecurityPipelineCellMode({
      isPipelineLoading: true,
      pipelineDetail: undefined,
    }),
    'loading',
  );
});

test('getSecurityPipelineCellMode returns detail when pipeline detail exists', () => {
  assert.equal(
    getSecurityPipelineCellMode({
      isPipelineLoading: false,
      pipelineDetail: { stages: [{ id: 'scan', status: 'success' }] },
    }),
    'detail',
  );
});

test('getSecurityPipelineCellMode returns empty when there is no pipeline detail', () => {
  assert.equal(
    getSecurityPipelineCellMode({
      isPipelineLoading: false,
      pipelineDetail: undefined,
    }),
    'empty',
  );
});
