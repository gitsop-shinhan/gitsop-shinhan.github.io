import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenTsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/index.tsx',
  ),
  'utf8',
);

test('organization MR screen renders the upper my-MR empty state with the shared repository empty illustration', () => {
  assert.match(
    screenTsx,
    /const myMREmptyMessageKeyMap: Record<MyMRTabKey, string> = \{/,
  );
  assert.match(
    screenTsx,
    /mergeable: 'myMR\.emptyMergeable'/,
  );
  assert.match(
    screenTsx,
    /pendingApproval: 'myMR\.emptyPendingApproval'/,
  );
  assert.match(
    screenTsx,
    /approvalNeeded: 'myMR\.emptyApprovalNeeded'/,
  );
  assert.match(
    screenTsx,
    /rejected: 'myMR\.emptyRejected'/,
  );
  assert.match(
    screenTsx,
    /if \(items\.length === 0\) \{\s*return \(\s*<Empty[\s\S]*?className=\{styles\.myMREmptyState\}/,
  );
  assert.match(
    screenTsx,
    /import RepositoryEmptyStateImage from '@\/components\/common\/repository-empty-state-image';/,
  );
  assert.match(
    screenTsx,
    /if \(items\.length === 0\) \{[\s\S]*?image=\{\(\s*<RepositoryEmptyStateImage \/>\s*\)\}/,
  );
  assert.match(
    screenTsx,
    /if \(items\.length === 0\) \{[\s\S]*?description=\{t\(myMREmptyMessageKeyMap\[tabKey\]\)\}/,
  );
});
