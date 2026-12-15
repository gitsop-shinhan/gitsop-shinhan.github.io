import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('MR detail falls back to mr reviewer fields when approvers are empty in rejected approval state', () => {
  assert.match(screenSource, /const rejectedReviewerNameFromMr = resolvedData\.mr\.reviewerNm\?\.trim\(\) \?\? '';/);
  assert.match(screenSource, /const rejectedReviewerId = resolvedData\.mr\.reviewerId\?\.trim\(\) \?\? '';/);
  assert.match(screenSource, /const fallbackRejectedApprovalUser = rejectedReviewerId/);
  assert.match(screenSource, /name: rejectedReviewerNameFromMr \|\| rejectedReviewerId,/);
  assert.match(screenSource, /const rejectedApproverName =\s*\(\s*rejectedApprover\?\.name\s*\?\?\s*rejectedReviewerNameFromMr\s*\)\s*\|\|\s*rejectedReviewerId\s*\|\|\s*t\('detail\.unknown'\);/);
  assert.match(actionsSource, /reviewerNm:\s*baseMrInfo\.reviewerNm \?\? prev\.mr\.reviewerNm,/);
});

test('MR detail approvalUsers keeps fallback reviewer info when explicit approver entries are empty', () => {
  assert.match(screenSource, /const normalizedUserName = user\.userNm\?\.trim\(\) \?\? '';/);
  assert.match(screenSource, /if \(!normalizedUserId \|\| !normalizedUserName \|\| normalizedUserName === normalizedUserId\) \{/);
  assert.match(screenSource, /return mappedApproverUsers\.length > 0 \? mappedApproverUsers : fallbackRejectedApprovalUser;/);
});

test('MR detail actions never fall back to reviewer ids as approver display names', () => {
  assert.doesNotMatch(actionsSource, /displayNameByUserId\.set\(normalizedUserId,\s*user\.userNm \|\| normalizedUserId\)/);
  assert.doesNotMatch(actionsSource, /displayNameByUserId\.set\(member\.userId,\s*member\.userNm \|\| member\.userId\)/);
  assert.doesNotMatch(actionsSource, /displayNameByUserId\.set\(reviewerId,\s*detail\?\.userNm \?\? reviewerId\)/);
  assert.doesNotMatch(actionsSource, /userNm:\s*displayNameByUserId\.get\(reviewerId\) \?\? existingUser\?\.userNm \?\? reviewerId/);
});
