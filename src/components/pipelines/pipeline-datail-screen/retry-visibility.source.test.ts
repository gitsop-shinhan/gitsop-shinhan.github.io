import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-datail-screen/index.tsx'),
  'utf8',
);

test('pipeline detail rerun visibility matches list rules', () => {
  assert.match(source, /const canShowRerunAction = canRenderPipelineAction[\s\S]*resolvedData\.status === 'failed'[\s\S]*resolvedData\.status === 'canceled'[\s\S]*resolvedData\.status === 'manual'/);
  assert.match(source, /const canShowCancelAction = canRenderPipelineAction[\s\S]*resolvedData\.status === 'running'[\s\S]*resolvedData\.status === 'pending'/);
  assert.doesNotMatch(source, /resolvedData\.status !== 'running'/);
});
