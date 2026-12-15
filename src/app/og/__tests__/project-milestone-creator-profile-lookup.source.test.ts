import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const detailPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/[milestoneId]/_components/ProjectMilestoneDetailPageContent.tsx',
  ),
  'utf8',
);

const browserPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_components/ProjectMilestoneBrowserPageContent.tsx',
  ),
  'utf8',
);

test('milestone detail profile lookup includes milestone creator user id', () => {
  assert.match(detailPageSource, /apiDetailQuery\.data\.milestone\.createdByUserId/);
});

test('milestone browser profile lookup includes milestone creator user ids', () => {
  assert.match(browserPageSource, /projectResourceQuery\.data\?\.milestones/);
  assert.match(browserPageSource, /milestone\.createdByUserId/);
});
