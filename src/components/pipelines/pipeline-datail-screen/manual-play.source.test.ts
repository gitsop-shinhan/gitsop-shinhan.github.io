import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const detailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-datail-screen/index.tsx'),
  'utf8',
);

const detailActionsSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-datail-screen/actions.ts'),
  'utf8',
);

test('pipeline detail actions expose a dedicated manual play action payload', () => {
  assert.match(detailActionsSource, /type\s+PipelineDatailManualPlayPayload\s*=\s*\{/);
  assert.match(detailActionsSource, /jobId:\s*string;/);
  assert.match(detailActionsSource, /onPlayManualJob:\s*\(payload:\s*PipelineDatailManualPlayPayload\)\s*=>\s*Promise<void>;/);
});

test('pipeline detail screen conditionally opens a manual play modal on job selection', () => {
  assert.match(detailScreenSource, /canPlayManualPipelineJob/);
  assert.match(detailScreenSource, /const\s+\[manualPlayTarget,\s*setManualPlayTarget\]\s*=\s*useState/);
  assert.match(detailScreenSource, /const\s+handleSelectJob\s*=\s*(useCallback\()?\(jobId:\s*string\)/);
  assert.match(detailScreenSource, /setManualPlayTarget\(\{/);
  assert.match(detailScreenSource, /selectedJobStatus:\s*selectedJob\?\.status/);
  assert.match(detailScreenSource, /await actions\.onPlayManualJob\(\{/);
  assert.match(detailScreenSource, /jobId:\s*manualPlayTarget\.jobId/);
  assert.match(detailScreenSource, /title=\{manualPlayTarget[\s\S]*tDetail\('modals\.manualPlay\.titleWithIid'/);
});
