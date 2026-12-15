import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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
const sharedTablePath = join(
  process.cwd(),
  'src/components/pipelines/common/pipeline-list-table/index.tsx',
);

test('repository pipelines screen and MR pipelines tab both depend on the shared pipeline list table', () => {
  assert.equal(existsSync(sharedTablePath), true);
  assert.match(
    pipelineListScreenSource,
    /import\s+PipelineListTable\s+from\s+'@\/components\/pipelines\/common\/pipeline-list-table';/,
  );
  assert.match(
    mrPipelinesTabSource,
    /import\s+PipelineListTable\s+from\s+'@\/components\/pipelines\/common\/pipeline-list-table';/,
  );
});

test('MR pipelines tab no longer defines its own antd table columns', () => {
  assert.doesNotMatch(mrPipelinesTabSource, /const\s+columns:\s*ColumnsType<PipelineListItem>/);
  assert.doesNotMatch(mrPipelinesTabSource, /import\s+type\s*\{\s*ColumnsType\s*\}\s*from\s*'antd\/es\/table';/);
  assert.doesNotMatch(mrPipelinesTabSource, /<Table[\s\S]*columns=\{columns\}/);
});
