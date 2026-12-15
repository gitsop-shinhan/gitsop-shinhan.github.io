import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/securities/security-execution-screen/security-execution-screen.tsx'),
  'utf8',
);

test('security execution summary uses ShiTagLabel for branch and pipeline navigation badges', () => {
  assert.match(screenSource, /<ShiTagLabel type="branch_single" value=\{data\.summary\.branchName\} \/>/);
  assert.match(
    screenSource,
    /<ShiTagLabel[\s\S]*type="pipeline"[\s\S]*value=\{`\$\{t\('table\.securityPipeline'\)\} #\$\{data\.summary\.pipelineBuildId\}`\}[\s\S]*showIcon=\{false\}[\s\S]*onClick=\{\(\) => \{[\s\S]*actions\.onOpenPipeline\(\)/s,
  );
  assert.doesNotMatch(screenSource, /<Button[\s\S]*>\s*\{t\('table\.securityPipeline'\)\} #\{data\.summary\.pipelineBuildId\}/s);
});

test('security execution summary renders deploy code between status tag and execution id', () => {
  assert.match(
    screenSource,
    /<PipelineStatusTag[\s\S]*\/>[\s\S]*t\('deployCodeId',\s*\{\s*id:\s*data\.summary\.deployCode\s*\}\)[\s\S]*t\('executionId',\s*\{\s*id:\s*data\.summary\.executionId\s*\}\)/s,
  );
});

test('security execution summary renders two middle-dot separators in execution row', () => {
  const dividerMatches = screenSource.match(/className=\{styles\.executionDivider\}>·<\/span>/g) ?? [];
  assert.equal(dividerMatches.length, 2);
});
