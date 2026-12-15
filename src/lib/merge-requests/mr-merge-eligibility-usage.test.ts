import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardPageSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/dashboard/page.tsx'),
  'utf8',
);

const useMergeRequestsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/merge-requests/_hooks/useMergeRequests.ts'),
  'utf8',
);

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('dashboard mergeable card uses the shared merge eligibility helper', () => {
  assert.match(dashboardPageSource, /resolveMrMergeEligibility/);
  assert.match(dashboardPageSource, /resolveMrApprovalsSatisfied/);
  assert.match(dashboardPageSource, /resolveMrSecurityResolutionFromResponse/);
});

test('organization merge requests mergeable tab uses the shared merge eligibility helper', () => {
  assert.match(useMergeRequestsSource, /resolveMrMergeEligibility/);
  assert.match(useMergeRequestsSource, /resolveMrApprovalsSatisfied/);
  assert.match(useMergeRequestsSource, /resolveMrSecurityResolutionFromResponse/);
});

test('mr detail screen uses the shared merge eligibility helper', () => {
  assert.match(mrDetailScreenSource, /resolveMrMergeEligibility/);
});
