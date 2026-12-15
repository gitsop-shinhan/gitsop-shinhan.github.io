import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const componentSource = readFileSync(
  join(
    process.cwd(),
    'src/components/common/commit-list/index.tsx',
  ),
  'utf8',
);

test('commit list items support multiple tags while keeping pipeline status badges', () => {
  assert.match(componentSource, /tags\?: string\[\]/);
  assert.match(componentSource, /item\.tags\?\.map/);
  assert.match(componentSource, /PipelineStatusTag status=\{item\.pipelineStatus\}/);
});

test('commit list keeps file action controls available after metadata enrichment', () => {
  assert.match(componentSource, /onViewFiles/);
  assert.match(componentSource, /FolderOpenOutlined/);
});
