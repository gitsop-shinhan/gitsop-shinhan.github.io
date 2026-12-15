import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const helperSource = readFileSync(
  join(process.cwd(), 'src/lib/merge-requests/approver-help-text.ts'),
  'utf8',
);

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const overviewTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx'),
  'utf8',
);

test('defines reusable release-transfer MR approver help helpers', () => {
  assert.match(helperSource, /export const isReleaseTransferMrCreateType = \(mrCreateType\?: MRCreateType\) =>/);
  assert.match(helperSource, /export const isReleaseTransferMrTargetBranch = \(targetBranch\?: string\) =>/);
  assert.match(helperSource, /export const getMrApproverHelpText = \(/);
  assert.match(helperSource, /Git 프로젝트 모든 PL\/PM이 승인을 할 수 있어요\./);
  assert.match(helperSource, /Git 프로젝트 모든 사용자가 승인을 할 수 있어요\./);
});

test('MR create screen resolves approver help text from the MR create type helper', () => {
  assert.match(mrCreateScreenSource, /import \{ getMrApproverHelpText \} from '@\/lib\/merge-requests\/approver-help-text';/);
  assert.match(mrCreateScreenSource, /const approverHelpText = useMemo\([\s\S]*getMrApproverHelpText\(\{ createType: loadPayload\?\.mrCreateType \}\)[\s\S]*\[loadPayload\?\.mrCreateType\][\s\S]*\);/);
  assert.match(mrCreateScreenSource, /<div className=\{styles\.sidebarFieldHelp\}>\{approverHelpText\}<\/div>/);
});

test('MR detail edit mode resolves approver help text from the target branch helper', () => {
  assert.match(mrDetailScreenSource, /import \{ getMrApproverHelpText, isReleaseTransferMrTargetBranch \} from '@\/lib\/merge-requests\/approver-help-text';/);
  assert.match(mrDetailScreenSource, /const isReleaseTransferMr = isReleaseTransferMrTargetBranch\(resolvedData\.mr\.targetBranchNm\);/);
  assert.match(mrDetailScreenSource, /const reviewerHelpText = getMrApproverHelpText\(\{ targetBranch: resolvedData\.mr\.targetBranchNm \}\);/);
  assert.match(overviewTabSource, /reviewerHelpText\?: string;/);
  assert.match(overviewTabSource, /reviewerHelpText,/);
  assert.match(overviewTabSource, /<Text className=\{styles\.sidebarHelpText\}>\{reviewerHelpText\}<\/Text>/);
});
