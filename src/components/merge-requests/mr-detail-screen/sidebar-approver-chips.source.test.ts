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

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('readonly approver sidebar renders horizontal reviewer chips without avatars', () => {
  const readOnlySidebarBlock = overviewTabSource.match(/const renderReadOnlySidebar = \(\) => renderSidebarRail\([\s\S]*?\n  \);/)?.[0] ?? '';
  assert.match(readOnlySidebarBlock, /styles\.sidebarReviewerChips/);
  assert.match(overviewTabSource, /import ShiTagIdLabel from '@\/components\/common\/shi-tag\/id-label';/);
  assert.match(readOnlySidebarBlock, /<ShiTagIdLabel/);
  assert.match(readOnlySidebarBlock, /kind='git'/);
  assert.match(readOnlySidebarBlock, /mode='mr'/);
  assert.match(readOnlySidebarBlock, /showLabel=\{false\}/);
  assert.doesNotMatch(readOnlySidebarBlock, /sidebarReviewerAvatar/);
  assert.doesNotMatch(readOnlySidebarBlock, /<Avatar/);
  assert.doesNotMatch(readOnlySidebarBlock, /approvalCurrentUserSuffix/);
  assert.match(cssSource, /\.sidebarReviewerChips\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerChip\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerChipApproved\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerChipPending\s*\{/);
  assert.doesNotMatch(cssSource, /\.sidebarReviewerChipRejected\s*\{/);
  assert.doesNotMatch(screenSource, /--mr-detail-chip-radius/);
  assert.doesNotMatch(screenSource, /--mr-detail-chip-padding-block/);
  assert.doesNotMatch(screenSource, /--mr-detail-chip-padding-inline/);
});
