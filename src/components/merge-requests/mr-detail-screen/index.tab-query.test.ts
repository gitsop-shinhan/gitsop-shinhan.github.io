import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/page.tsx',
  ),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('reads the MR detail tab from the query string and passes it to the screen', () => {
  assert.match(mrDetailPageSource, /searchParams\.has\(MR_DETAIL_TAB_QUERY_KEY\)/);
  assert.match(mrDetailPageSource, /normalizeMrDetailTab\(searchParams\.get\(MR_DETAIL_TAB_QUERY_KEY\)\)/);
  assert.match(mrDetailPageSource, /activeTab=\{activeTab\}/);
  assert.match(mrDetailPageSource, /onTabChange=\{handleTabChange\}/);
});

test('updates the MR detail tab through a shared tab change handler', () => {
  assert.match(mrDetailScreenSource, /activeTab\?: MRTabKey;/);
  assert.match(mrDetailScreenSource, /onTabChange\?: \(tab: MRTabKey\) => void;/);
  assert.match(mrDetailScreenSource, /const handleTabChange = useCallback\(\(nextTab: MRTabKey\) =>/);
  assert.match(mrDetailScreenSource, /setInternalActiveTab\(nextTab\);/);
  assert.match(mrDetailScreenSource, /onTabChange\?\.\(nextTab\);/);
});

test('forces edit mode back to overview tab before opening the editor', () => {
  assert.match(mrDetailScreenSource, /const handleStartEdit = \(\) => \{/);
  assert.match(mrDetailScreenSource, /handleTabChange\('overview'\);/);
});

test('defers MR detail tab page changes behind the unsaved-changes confirm while editing', () => {
  assert.match(mrDetailScreenSource, /const handleTabChangeRequest = useCallback\(\(nextTab: MRTabKey\) => \{/);
  assert.match(
    mrDetailScreenSource,
    /if \(isEditDirty\) \{[\s\S]*openLeaveConfirm\(\(\) => \{[\s\S]*handleTabChange\(nextTab\);[\s\S]*\}\);[\s\S]*return;/,
  );
  assert.match(
    mrDetailScreenSource,
    /if \(internalActiveTab === nextTab\) \{[\s\S]*return;[\s\S]*\}[\s\S]*setInternalActiveTab\(nextTab\);[\s\S]*onTabChange\?\.\(nextTab\);/,
  );
  assert.match(mrDetailScreenSource, /onChange=\{\(value\) => handleTabChangeRequest\(value as MRTabKey\)\}/);
});
