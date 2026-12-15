import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const overviewTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx'),
  'utf8',
);

test('merge status panel ready state does not render merge option checkboxes', () => {
  const readyMergePanelBlock = overviewTabSource.match(
    /: \(\n\s+<div className=\{styles\.mergeBody\}>[\s\S]*?canCurrentUserMerge && \([\s\S]*?<\/div>\n\s+\)\}/,
  )?.[0] ?? '';

  assert.match(readyMergePanelBlock, /canCurrentUserMerge && \(/);
  assert.doesNotMatch(readyMergePanelBlock, /deleteSourceBranchAfterMerge/);
  assert.doesNotMatch(readyMergePanelBlock, /squashCommits/);
  assert.doesNotMatch(readyMergePanelBlock, /<Checkbox/);
});
