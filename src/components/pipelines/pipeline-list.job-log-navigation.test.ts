import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pipelineListActionsSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/actions.ts'),
  'utf8',
);

const pipelineListScreenSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/index.tsx'),
  'utf8',
);

const pipelineListTableSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/common/pipeline-list-table/index.tsx'),
  'utf8',
);

const pipelineListPageActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/pipelines/_actions/pipeline-list.actions.ts',
  ),
  'utf8',
);

const mrDetailActionsSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/actions.ts'),
  'utf8',
);

const mrPipelinesTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/pipelines-tab.tsx'),
  'utf8',
);

const mrDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/page.tsx',
  ),
  'utf8',
);

const pipelineListScenarioSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/pipelineList.scenarios.ts'),
  'utf8',
);

test('shared pipeline list actions and table expose job selection for log navigation', () => {
  assert.match(pipelineListActionsSource, /onSelectJob:\s*\(pipelineIid:\s*string,\s*jobId:\s*string\)/);
  assert.match(pipelineListTableSource, /onSelectJob\?:\s*\(pipelineIid:\s*string,\s*jobId:\s*string\)\s*=>\s*void;/);
  assert.match(pipelineListTableSource, /<PipelineStageSummary[\s\S]*onSelectJob=\{\(jobId\)\s*=>\s*onSelectJob\?\.\(record\.iid,\s*jobId\)\}/);
});

test('repository pipelines screen forwards the shared job selection action', () => {
  assert.match(pipelineListScreenSource, /<PipelineListTable[\s\S]*onSelectJob=\{actions\.onSelectJob\}/);
  assert.match(pipelineListPageActionsSource, /onSelectJob:\s*\(pipelineIid:\s*string,\s*jobId:\s*string\)\s*=>\s*\{/);
  assert.match(pipelineListPageActionsSource, /options\.push\(buildJobLogPath\(payload,\s*pipelineIid,\s*jobId,\s*\{/);
  assert.match(pipelineListScenarioSource, /const baseActions:\s*PipelineListActions\s*=\s*\{[\s\S]*onSelectJob:\s*\(\)\s*=>\s*\{\}/);
});

test('MR pipelines tab forwards job selection and routes it to the pipeline job log page', () => {
  assert.match(mrDetailActionsSource, /onSelectJob\?:\s*\(pipelineIid:\s*string,\s*jobId:\s*string\)\s*=>/);
  assert.match(
    mrPipelinesTabSource,
    /Pick<[\s\S]*MergeRequestDetailActions,[\s\S]*'onSelectPipeline'[\s\S]*'onSelectJob'[\s\S]*'onOpenBranch'/,
  );
  assert.match(mrPipelinesTabSource, /<PipelineListTable[\s\S]*onSelectJob=\{\(pipelineIid,\s*jobId\)\s*=>\s*actions\.onSelectJob\?\.\(pipelineIid,\s*jobId\)\}/);
  assert.match(mrDetailPageSource, /onSelectJob:\s*\(pipelineIid:\s*string,\s*jobId:\s*string\)\s*=>\s*\{/);
  assert.match(mrDetailPageSource, /router\.push\(`\$\{basePath\}\/pipelines\/\$\{encodeURIComponent\(pipelineIid\)\}\/jobs\/\$\{encodeURIComponent\(jobId\)\}\/log`\)/);
});
