import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

const mrCreateActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

const mrCreateFixtureSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/fixture.ts'),
  'utf8',
);

test('approver options render name/id in list, but selected tags show name only', () => {
  assert.match(
    mrCreateActionsSource,
    /const \[branchesResponse, pipelineResponse, approvalMembers, mngtProjectResponse\] = await Promise\.all\(\[[\s\S]*fetchApprovalMembersByRoute\(\{[\s\S]*mainCode:\s*payload\.mainCode,[\s\S]*subCode:\s*payload\.subCode,[\s\S]*\}\)\.catch\(\(\) => \[]\),/,
  );
  assert.match(
    mrCreateActionsSource,
    /const reviewerOptions = mapReviewerOptions\(approvalMembers\);/,
  );
  assert.match(
    mrCreateActionsSource,
    /label:\s*identity\.name === identity\.value[\s\S]*\$\{identity\.name\}\s*\(\$\{identity\.value\}\)/,
  );
  assert.match(
    mrCreateActionsSource,
    /tagLabel:\s*identity\.name/,
  );
  assert.match(
    mrCreateScreenSource,
    /const matchesSelectSearch = \([\s\S]*String\(option\?\.label \?\? ''\)[\s\S]*String\(option\?\.value \?\? ''\)[\s\S]*normalizedLabel\.includes\(normalizedInput\) \|\| normalizedValue\.includes\(normalizedInput\);/,
  );
  assert.match(
    mrCreateScreenSource,
    /filterOption=\{\(inputValue, option\) => matchesSelectSearch\(inputValue, option\)\}/,
  );
  assert.match(
    mrCreateScreenSource,
    /reviewerTagLabelByValue\.get\(String\(value\)\) \?\? label/,
  );
});

test('rinoSec plugin is read-only in MR create', () => {
  assert.match(
    mrCreateFixtureSource,
    /\{[\s\S]*id:\s*'rinoSec',[\s\S]*disabled:\s*true,[\s\S]*\}/,
  );
  assert.match(
    mrCreateActionsSource,
    /IMMUTABLE_PLUGIN_IDS\s*=\s*new Set\(\['rinoSec'\]\)/,
  );
  assert.match(
    mrCreateActionsSource,
    /if \(IMMUTABLE_PLUGIN_IDS\.has\(pluginId\)\) \{[\s\S]*return;[\s\S]*\}/,
  );
});

test('MR create bypasses unsaved-changes guard after successful submit navigation', () => {
  assert.match(
    mrCreateScreenSource,
    /allowNavigationRef\.current\s*=\s*true;[\s\S]*await actions\.onCreate\(currentValues\);/,
  );
  assert.match(
    mrCreateScreenSource,
    /catch \(error\) \{[\s\S]*allowNavigationRef\.current\s*=\s*false;/,
  );
});

test('MR create surfaces API submit failures through global message toast instead of inline alert state', () => {
  assert.match(
    mrCreateScreenSource,
    /catch \(error\) \{[\s\S]*allowNavigationRef\.current\s*=\s*false;[\s\S]*message\.error\(getErrorMessage\(error, 'MR 생성에 실패했습니다\.'\)\);/,
  );
  assert.doesNotMatch(
    mrCreateScreenSource,
    /catch \(error\) \{[\s\S]*setSubmitError\(getErrorMessage\(error, 'MR 생성에 실패했습니다\.'\)\);/,
  );
});

test('MR create actions apply type-aware source and target branch policies', () => {
  assert.match(
    mrCreateActionsSource,
    /filterSourceBranchOptionsByCreateType\(payload\.mrCreateType,\s*branchOptions\)/,
  );
  assert.match(
    mrCreateActionsSource,
    /filterTargetBranchOptionsByCreateType\(payload\.mrCreateType,\s*branchOptions\)/,
  );
  assert.match(
    mrCreateActionsSource,
    /const sourceBranchOptions =/,
  );
  assert.match(
    mrCreateActionsSource,
    /const targetBranchOptions =/,
  );
  assert.match(
    mrCreateActionsSource,
    /const sourceBranchNames = sourceBranchOptions\.map/,
  );
  assert.match(
    mrCreateActionsSource,
    /const targetBranchNames = targetBranchOptions\.map/,
  );
  assert.match(
    mrCreateActionsSource,
    /sourceBranches:\s*sourceBranchOptions,/,
  );
  assert.match(
    mrCreateActionsSource,
    /targetBranches:\s*targetBranchOptions,/,
  );
});
