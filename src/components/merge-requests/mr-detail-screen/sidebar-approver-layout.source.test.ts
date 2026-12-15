import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const overviewTabSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx'),
  'utf8',
);

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/mr-detail-screen.module.css'),
  'utf8',
);

test('readonly approver sidebar uses ShiTagIdLabel instead of custom avatar rows', () => {
  assert.match(overviewTabSource, /import ShiTagIdLabel from '@\/components\/common\/shi-tag\/id-label';/);
  assert.match(overviewTabSource, /<ShiTagIdLabel/);
  assert.match(overviewTabSource, /mode='mr'/);
  const readOnlySidebarBlock = overviewTabSource.match(/const renderReadOnlySidebar = \(\) => renderSidebarRail\([\s\S]*?\n  \);/)?.[0] ?? '';
  assert.doesNotMatch(readOnlySidebarBlock, /styles\.sidebarStatusTag/);
  assert.doesNotMatch(readOnlySidebarBlock, /styles\.sidebarReviewerState/);
  assert.doesNotMatch(readOnlySidebarBlock, /styles\.sidebarReviewerChip\b/);
  assert.doesNotMatch(readOnlySidebarBlock, /<Avatar/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerState\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerStateApproved\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerStatePending\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerStateRejected\s*\{/);
});
