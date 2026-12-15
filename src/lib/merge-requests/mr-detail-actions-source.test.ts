import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('mapSecuritySummaryFromResponse reads status and approveCheck only from secList items', () => {
  assert.match(
    source,
    /scanStatus:\s*representative\.status,\s*approveCheck:\s*representative\.approveCheck,/s,
  );
  assert.doesNotMatch(source, /secInfoData\)\?\.status/);
  assert.doesNotMatch(source, /secInfoData\)\?\.approveCheck/);
});

test('MR detail reviewer candidates come from subgroup approval members instead of current approver history only', () => {
  assert.match(
    source,
    /const projectMembers = await fetchApprovalMembersByRoute\(\{[\s\S]*mainCode:\s*currentLoadPayload\?\.mainCode,[\s\S]*subCode:\s*currentLoadPayload\?\.subCode,[\s\S]*\}\);/,
  );
  assert.match(
    source,
    /const buildReviewerCandidates = \(members: ProjectMemberItem\[\]\) => \{/,
  );
  assert.match(
    source,
    /reviewers:\s*buildReviewerCandidates\(projectMembers\)/,
  );
  assert.match(
    source,
    /reviewers:\s*projectMembersCache\.length > 0[\s\S]*\?\s*buildReviewerCandidates\(projectMembersCache\)[\s\S]*:\s*prev\.ui\.reviewers/,
  );
  assert.match(
    source,
    /const projectMembers = await fetchApprovalMembersByRoute\(\{[\s\S]*mainCode:\s*currentLoadPayload\?\.mainCode,[\s\S]*subCode:\s*currentLoadPayload\?\.subCode,[\s\S]*\}\);[\s\S]*displayNameByUserId\.set\(member\.userId, member\.userNm \|\| member\.userId\);/,
  );
});
