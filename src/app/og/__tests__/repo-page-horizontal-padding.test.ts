import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const branchesScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/branches/branches-screen/branches-screen.module.css'),
  'utf8',
);

const tagsScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/tags/tags-screen/tags-screen.module.css'),
  'utf8',
);

const pipelineListScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css'),
  'utf8',
);

const pipelineDetailScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-datail-screen/pipeline-datail-screen.module.css'),
  'utf8',
);

const pipelineJobLogScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/pipelines/pipeline-job-log-screen/pipeline-job-log-screen.module.css'),
  'utf8',
);

const repoDeploymentsPlaceholderCssSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoDeploymentsPlaceholder.module.css',
  ),
  'utf8',
);

const repoSettingsScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/settings/repo-settings-screen/repo-settings-screen.module.css'),
  'utf8',
);

const repoSettingsEditScreenCssSource = readFileSync(
  join(process.cwd(), 'src/components/settings/repo-settings-edit-screen/repo-settings-edit-screen.module.css'),
  'utf8',
);

test('removes extra horizontal padding from repo screen roots that sit under the shared shell', () => {
  assert.match(branchesScreenCssSource, /\.screen\s*\{[\s\S]*padding:\s*0 0 24px;/);
  assert.match(tagsScreenCssSource, /\.screen\s*\{[\s\S]*padding:\s*0 0 24px;/);
  assert.match(pipelineListScreenCssSource, /\.screen\s*\{[\s\S]*padding:\s*0 0 24px;/);
  assert.match(pipelineDetailScreenCssSource, /\.screen\s*\{[\s\S]*padding:\s*0 0 24px;/);
  assert.match(pipelineJobLogScreenCssSource, /\.screen\s*\{[\s\S]*padding:\s*0 0 24px;/);

  assert.doesNotMatch(branchesScreenCssSource, /padding:\s*18px 24px 24px;/);
  assert.doesNotMatch(tagsScreenCssSource, /padding:\s*18px 24px 24px;/);
  assert.doesNotMatch(pipelineListScreenCssSource, /padding:\s*18px 24px 24px;/);
  assert.doesNotMatch(pipelineDetailScreenCssSource, /padding:\s*18px 24px 24px;/);
  assert.doesNotMatch(pipelineJobLogScreenCssSource, /padding:\s*18px 24px 24px;/);
  assert.doesNotMatch(branchesScreenCssSource, /padding-top:\s*18px;/);
  assert.doesNotMatch(tagsScreenCssSource, /padding-top:\s*18px;/);
  assert.doesNotMatch(pipelineListScreenCssSource, /padding-top:\s*18px;/);
  assert.doesNotMatch(pipelineDetailScreenCssSource, /padding-top:\s*18px;/);
  assert.doesNotMatch(pipelineJobLogScreenCssSource, /padding-top:\s*18px;/);
});

test('keeps deployment and settings shells without extra horizontal page padding', () => {
  assert.match(repoDeploymentsPlaceholderCssSource, /\.root\s*\{[\s\S]*padding:\s*80px 0 24px;/);
  assert.match(repoDeploymentsPlaceholderCssSource, /\.embedded\s*\{[\s\S]*padding:\s*16px 0;/);
  assert.doesNotMatch(repoDeploymentsPlaceholderCssSource, /padding:\s*80px 24px 24px;/);
  assert.doesNotMatch(repoDeploymentsPlaceholderCssSource, /padding:\s*16px 24px;/);

  assert.match(repoSettingsScreenCssSource, /\.shell\s*\{[\s\S]*padding:\s*0 0 var\(--repo-settings-padding-xl\);/);
  assert.match(repoSettingsEditScreenCssSource, /\.shell\s*\{[\s\S]*padding:\s*var\(--repo-settings-edit-padding-xl\) 0;/);
});
