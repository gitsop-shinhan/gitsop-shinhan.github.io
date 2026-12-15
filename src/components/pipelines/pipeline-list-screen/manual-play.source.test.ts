import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const listScreenSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/index.tsx'),
  'utf8',
);

const listActionsSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/actions.ts'),
  'utf8',
);

const stageSummarySource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-stage-summary/index.tsx'),
  'utf8',
);

test('pipeline list screen exposes a dedicated manual play action and target state', () => {
  assert.match(listActionsSource, /type\s+PipelineManualPlayPayload\s*=\s*\{/);
  assert.match(listActionsSource, /jobId:\s*string;/);
  assert.match(listActionsSource, /onPlayManualJob:\s*\(payload:\s*PipelineManualPlayPayload\)\s*=>\s*Promise<void>;/);
  assert.match(listScreenSource, /const\s+\[manualPlayTarget,\s*setManualPlayTarget\]\s*=\s*useState/);
});

test('pipeline list screen opens a manual play modal when a selectable manual job is clicked', () => {
  assert.match(listScreenSource, /canPlayManualPipelineJob/);
  assert.match(listScreenSource, /const\s+handleSelectJob\s*=\s*\(pipeline:\s*PipelineListItem,\s*jobId:\s*string\)/);
  assert.match(listScreenSource, /setManualPlayTarget\(\{/);
  assert.match(listScreenSource, /selectedJobStatus:\s*selectedJob\?\.status/);
  assert.match(listScreenSource, /await actions\.onPlayManualJob\(\{/);
  assert.match(listScreenSource, /jobId:\s*manualPlayTarget\.jobId/);
  assert.match(listScreenSource, /title=\{manualPlayTarget[\s\S]*tPipeline\('list\.modals\.manualPlay\.titleWithIid'/);
});

test('stage summary still routes job clicks through the list screen callback', () => {
  assert.match(stageSummarySource, /onSelectJob\?\:\s*\(jobId:\s*string\)\s*=>\s*void/);
  assert.match(stageSummarySource, /onClick=\{\(event\)\s*=>\s*\{[\s\S]*onSelectJob\(job\.id\);/);
});
