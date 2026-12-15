import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pipelineListScreenSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/index.tsx'),
  'utf8',
);

const mrPipelinesTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/pipelines-tab.tsx'),
  'utf8',
);

const pipelineDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-datail-screen/index.tsx'),
  'utf8',
);

const pipelineListTableSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-list-table/index.tsx'),
  'utf8',
);

test('repository pipeline list keeps rerun actions disabled until a delayed refresh finishes', () => {
  assert.match(pipelineListScreenSource, /const RETRY_REFRESH_DELAY_MS = 500;/);
  assert.match(pipelineListScreenSource, /await new Promise\(\(resolve\) => window\.setTimeout\(resolve,\s*RETRY_REFRESH_DELAY_MS\)\);/);
  assert.match(pipelineListScreenSource, /await handleRetryLoadList\(\);/);
  assert.match(pipelineListTableSource, /retrySubmitting\?: boolean;/);
  assert.match(pipelineListTableSource, /loading=\{retrySubmitting\}/);
  assert.match(pipelineListTableSource, /disabled=\{retrySubmitting\}/);
});

test('MR pipelines tab delays the list refresh for 500ms after retry success', () => {
  assert.match(mrPipelinesTabSource, /const RETRY_REFRESH_DELAY_MS = 500;/);
  assert.match(mrPipelinesTabSource, /await new Promise\(\(resolve\) => window\.setTimeout\(resolve,\s*RETRY_REFRESH_DELAY_MS\)\);/);
  assert.match(mrPipelinesTabSource, /await onRetry\(\);/);
  assert.match(mrPipelinesTabSource, /<PipelineListTable[\s\S]*retrySubmitting=\{retrySubmitting\}/);
});

test('pipeline detail rerun waits 500ms before reloading the detail state', () => {
  assert.match(pipelineDetailScreenSource, /const RETRY_REFRESH_DELAY_MS = 500;/);
  assert.match(pipelineDetailScreenSource, /await new Promise\(\(resolve\) => window\.setTimeout\(resolve,\s*RETRY_REFRESH_DELAY_MS\)\);/);
  assert.match(pipelineDetailScreenSource, /await handleRetryLoadDetail\(\);/);
  assert.match(pipelineDetailScreenSource, /loading=\{pipelineActionSubmitting\}/);
});
