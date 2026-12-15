import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/dashboard.ts'),
  'utf8',
);

const reviewThreadsSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

const securitySummarySource = readFileSync(
  join(process.cwd(), 'src/lib/activity/use-dashboard-activity-security-summary.ts'),
  'utf8',
);

const renderMapSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/activity-render-map.ts'),
  'utf8',
);

test('dashboard activity mapping forwards security branch and severity summary by project/mr key', () => {
  assert.match(dashboardSource, /securityBranchNameByProjectIdAndMrInfoSeq/);
  assert.match(dashboardSource, /securitySummaryByProjectIdAndMrInfoSeq/);
  assert.match(dashboardSource, /const mrInfoSeq = String\(item\.mrInfoSeq \?\? ''\)\.trim\(\)/);
  assert.match(reviewThreadsSource, /input\.context\.securitySummary\?\.trim\(\)/);
});

test('security activity summary resolves repository project id from mrInfoSeq before querying mngt sec', () => {
  assert.match(securitySummarySource, /getGitMergeRequestsRequestId/);
  assert.match(securitySummarySource, /getMngtSec/);
  assert.match(securitySummarySource, /getApiClient\(\)/);
  assert.match(securitySummarySource, /const requestId = toPositiveInteger\(target\.mrInfoSeq\)/);
  assert.match(securitySummarySource, /pathParams:\s*\{\s*requestId,?\s*\}/);
  assert.match(securitySummarySource, /sourceBranchNm/);
  assert.match(securitySummarySource, /const sourceBranchName = toText\(mrDetailResponse\?\.result\?\.mrInfo\?\.sourceBranchNm\)/);
  assert.match(securitySummarySource, /branchName:\s*sourceBranchName\s*\|\|\s*normalized\.branchName/);
  assert.match(securitySummarySource, /candidateProjectIds/);
  assert.match(securitySummarySource, /getMngtSec\(getApiClient\(\),/);
  assert.match(securitySummarySource, /prjId:\s*candidateProjectId/);
  assert.match(securitySummarySource, /deployCode:\s*target\.mrInfoSeq/);
  assert.doesNotMatch(securitySummarySource, /fetch\(/);
  assert.doesNotMatch(securitySummarySource, /systemEnv:/);
  assert.doesNotMatch(securitySummarySource, /vulnType:/);
  assert.doesNotMatch(securitySummarySource, /gitType:/);
  assert.doesNotMatch(securitySummarySource, /perPage:/);
  assert.doesNotMatch(securitySummarySource, /page:/);
});

test('security activity summary no longer falls back to plain status strings', () => {
  assert.doesNotMatch(securitySummarySource, /status \$\{securityStatus\}/);
});

test('security activity summary keeps source branch even when security API returns no representative result', () => {
  assert.match(securitySummarySource, /const EMPTY_SECURITY_SUMMARY = formatSecuritySummary\(/);
  assert.match(securitySummarySource, /return \{\s*branchName:\s*sourceBranchName,\s*summary:\s*EMPTY_SECURITY_SUMMARY,\s*\}/);
});

test('security activity summary keeps a mock compatibility fallback for mrInfoSeq-specific security project ids', () => {
  assert.match(securitySummarySource, /ACTIVITY_SECURITY_PROJECT_ID_FALLBACK_BY_MR_INFO_SEQ/);
  assert.match(securitySummarySource, /'1624':\s*'687'/);
});

test('Tech AI actor aliases normalize into the ai code review bot bucket', () => {
  assert.match(renderMapSource, /TECHAI/);
});
