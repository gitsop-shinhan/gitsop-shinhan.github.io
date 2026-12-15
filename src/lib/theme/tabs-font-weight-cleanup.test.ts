import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailCss = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css'),
  'utf8',
);

const pipelineDetailCss = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-datail-screen/pipeline-datail-screen.module.css'),
  'utf8',
);

test('mr detail tabs rely on the global tab font-weight defaults', () => {
  const tabButtonBlock = mrDetailCss.match(/\.detailTabs\s+:global\(\.ant-tabs-tab-btn\)\s*\{[^}]+\}/)?.[0] ?? '';
  const activeTabButtonBlock = mrDetailCss.match(/\.detailTabs\s+:global\(\.ant-tabs-tab-active \.ant-tabs-tab-btn\)\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(tabButtonBlock, /font-weight:/);
  assert.equal(activeTabButtonBlock, '');
});

test('pipeline detail tabs rely on the global active tab font-weight', () => {
  const tabButtonBlock = pipelineDetailCss.match(/\.mainTabs\s+:global\(\.ant-tabs-tab \.ant-tabs-tab-btn\)\s*\{[^}]+\}/)?.[0] ?? '';
  const activeTabButtonBlock = pipelineDetailCss.match(/\.mainTabs\s+:global\(\.ant-tabs-tab\.ant-tabs-tab-active \.ant-tabs-tab-btn\)\s*\{[^}]+\}/)?.[0] ?? '';

  assert.doesNotMatch(tabButtonBlock, /font-weight:/);
  assert.doesNotMatch(activeTabButtonBlock, /font-weight:/);
});
