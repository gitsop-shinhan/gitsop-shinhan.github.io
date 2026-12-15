import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tableMrSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/index.tsx'),
  'utf8',
);

const tableMrActionsSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/table-mr/actions.ts'),
  'utf8',
);

const mrTypesSource = readFileSync(
  join(process.cwd(), 'src/types/merge-request.ts'),
  'utf8',
);

test('MR table row and table actions expose pipeline selection metadata', () => {
  assert.match(mrTypesSource, /pipelineIid\?:\s*string;/);
  assert.match(tableMrActionsSource, /onSelectPipeline\?:\s*\(row:\s*MRTableRow\)\s*=>\s*void;/);
});

test('TableMR renders pipeline tags as clickable controls when a pipeline is available', () => {
  assert.match(tableMrSource, /render:\s*\(status:\s*PipelineStatus\s*\|\s*undefined,\s*record:\s*MRTableRow\)\s*=>\s*\{/);
  assert.match(tableMrSource, /if\s*\(!status\s*\|\|\s*status\s*===\s*'no_pipeline'\s*\|\|\s*!record\.pipelineIid\s*\|\|\s*!actions\?\.onSelectPipeline\)/);
  assert.match(tableMrSource, /className=\{styles\.pipelineButton\}/);
  assert.match(tableMrSource, /actions\?\.onSelectPipeline\?\.\(record\);/);
});
