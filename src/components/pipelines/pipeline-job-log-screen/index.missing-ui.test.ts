import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-job-log-screen/index.tsx'),
  'utf8',
);

test('pipeline job log screen renders the missing figma metadata affordances', () => {
  assert.match(source, /actions:\s*PipelineJobLogActions;/);
  assert.match(source, /actions\.onBackToPipelineDetail/);
  assert.match(source, /actions\.onOpenCommit/);
  assert.match(source, /actions\.onOpenBranch/);
  assert.match(source, /actions\.onOpenPipeline/);
  assert.match(source, /meta\.pipeline/);
  assert.match(source, /resolvedData\.pipelineIid/);
  assert.match(source, /resolvedData\.branchName/);
  assert.match(source, /CheckOutlined/);
});
