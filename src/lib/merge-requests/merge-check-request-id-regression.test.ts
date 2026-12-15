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

const mrDetailActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('dashboard merge check queries use mrInfoSeq as the requestId source', () => {
  assert.match(
    dashboardPageSource,
    /pathParams: \{ projectId: Number\(item\.prjId\), requestId: item\.mrInfoSeq \}/,
  );
  assert.doesNotMatch(
    dashboardPageSource,
    /pathParams: \{ projectId: Number\(item\.prjId\), requestId: Number\(item\.mergeRequestIid\) \}/,
  );
});

test('merge request list merge check queries use mrInfoSeq as the requestId source', () => {
  assert.match(
    useMergeRequestsSource,
    /pathParams: \{ projectId: Number\(item\.prjId\), requestId: item\.mrInfoSeq \}/,
  );
  assert.doesNotMatch(
    useMergeRequestsSource,
    /pathParams: \{ projectId: Number\(item\.prjId\), requestId: Number\(item\.mergeRequestIid\) \}/,
  );
});

test('mr detail merge check query uses resolved requestId instead of merge request iid', () => {
  assert.match(
    mrDetailActionsSource,
    /pathParams: \{ projectId, requestId: resolvedRequestId \}/,
  );
  assert.doesNotMatch(
    mrDetailActionsSource,
    /pathParams: \{ projectId, requestId: resolvedMergeRequestIidNumber \}/,
  );
});
