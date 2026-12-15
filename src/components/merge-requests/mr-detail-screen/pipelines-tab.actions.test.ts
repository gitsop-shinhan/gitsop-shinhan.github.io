import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pipelinesTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/pipelines-tab.tsx'),
  'utf8',
);

const actionsSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/actions.ts'),
  'utf8',
);

test('MR pipelines tab exposes repository-parity pipeline actions to the shared pipeline list table', () => {
  assert.match(actionsSource, /onOpenBranch\?:\s*\(branchName:\s*string\)\s*=>/);
  assert.match(actionsSource, /onOpenCommit\?:\s*\(commitSha:\s*string,\s*branchName\?:\s*string\)\s*=>/);
  assert.match(actionsSource, /onShouldPromptRetryVariables\?:\s*\(pipelineIid:\s*string\)\s*=>\s*Promise<boolean>/);
  assert.match(actionsSource, /onRetryPipeline\?:\s*\(payload:\s*PipelineRetryPayload\)\s*=>\s*Promise<void>/);
  assert.match(actionsSource, /onCancelPipeline\?:\s*\(pipelineIid:\s*string\)\s*=>\s*Promise<void>/);
});

test('MR pipelines tab forwards shared-table navigation and action handlers', () => {
  assert.match(pipelinesTabSource, /<PipelineListTable[\s\S]*onOpenBranch=\{actions\.onOpenBranch\}/);
  assert.match(pipelinesTabSource, /<PipelineListTable[\s\S]*onOpenCommit=\{actions\.onOpenCommit\}/);
  assert.match(pipelinesTabSource, /<PipelineListTable[\s\S]*supportsPipelineActions=\{Boolean\(actions\.onRetryPipeline && actions\.onCancelPipeline\)\}/);
  assert.match(pipelinesTabSource, /onRetryPipeline=\{\(pipeline\)\s*=>\s*\{\s*void handleRetryPipelineAction\(pipeline\);/);
  assert.match(pipelinesTabSource, /onCancelPipeline=\{\(pipeline\)\s*=>\s*setCancelTargetPipeline\(pipeline\)/);
});

test('MR pipelines tab uses a dedicated i18n key for the empty pipelines copy', () => {
  assert.match(pipelinesTabSource, /import \{ useTranslations \} from 'next-intl';/);
  assert.match(pipelinesTabSource, /const t = useTranslations\('mr'\);/);
  assert.match(
    pipelinesTabSource,
    /items\.length === 0 \? \(\s*<div className=\{styles\.embeddedEmptyState\}>\s*<Empty image=\{\(<RepositoryEmptyStateImage \/>\)\} description=\{t\('detail\.emptyPipelines'\)\} \/>\s*<\/div>/,
  );
  assert.doesNotMatch(pipelinesTabSource, /description="No pipelines yet"/);
});

test('MR pipelines tab renders without an outer card shell', () => {
  assert.doesNotMatch(pipelinesTabSource, /import \{ Button, Card, Empty, Input, Spin, Typography, message \} from 'antd';/);
  assert.doesNotMatch(pipelinesTabSource, /className=\{styles\.embeddedPanel\}/);
  assert.doesNotMatch(pipelinesTabSource, /<Card[\s\S]*variant="borderless"/);
});
