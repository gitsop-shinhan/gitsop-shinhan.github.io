import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.tsx'),
  'utf8',
);

const dashboardActivityPageSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/activity/_components/DashboardActivityPageContent.tsx'),
  'utf8',
);

const mrDetailActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('dashboard activity surfaces use the repository-aware summary variant', () => {
  assert.match(dashboardPageSource, /summaryVariant:\s*'withRepository'/);
  assert.match(dashboardPageSource, /repositoryLabelByProjectId/);
  assert.match(dashboardActivityPageSource, /summaryVariant:\s*'withRepository'/);
});

test('MR detail activity mapping uses the repository-aware summary variant with a resolved repository label', () => {
  assert.match(mrDetailActionsSource, /summaryVariant:\s*'withRepository'/);
  assert.match(mrDetailActionsSource, /repositoryLabel:/);
});
