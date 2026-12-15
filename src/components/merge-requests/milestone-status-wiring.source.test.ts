import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

const mrDetailActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

const overviewTabSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/overview-tab.tsx',
  ),
  'utf8',
);

test('MR create and detail actions derive milestone status labels from the shared helper', () => {
  assert.match(mrCreateActionsSource, /getTaskMilestoneStatusLabel\(getTaskMilestoneStatus\(\{/);
  assert.match(mrDetailActionsSource, /getTaskMilestoneStatusLabel\(getTaskMilestoneStatus\(\{/);
});

test('MR detail screen converts milestone summaries with the shared helper and exposes the expired label', () => {
  assert.match(mrDetailScreenSource, /statusLabel: getTaskMilestoneStatusLabel\(summary\.status\)/);
  assert.match(mrDetailScreenSource, /status: getTaskMilestoneStatus\(\{/);
  assert.match(overviewTabSource, /expired: t\('detail\.milestoneStatusExpired'\)/);
});
