import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type ActivityMessages = {
  activity: {
    eventTemplates: Record<string, { summary: string; detail?: string }>;
    dashboardEventTemplates: Record<string, { summary: string; detail?: string }>;
  };
};

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as ActivityMessages;

const activityRenderTypeScenarioSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/activityRenderTypes.scenarios.ts'),
  'utf8',
);

test('Korean activity templates reflect the synced sheet wording for supported keys', () => {
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MR_MERGED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 MR {mrId}을 병합했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REBASE_REQUIRED.summary,
    'Git 저장소{repositoryLabel}의 MR {mrId}에서 Rebase가 필요합니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.COMMITS_PUSHED.summary,
    '{userLabel}님이 Branch{branchLabel}에 푸시했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.COMMITS_PUSHED.detail,
    '[{commitSha} ∙ {commitMessage}]',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.PIPELINE_SUCCEEDED.summary,
    'Git 저장소{repositoryLabel}에서 Pipeline{pipelineLabel}이 성공했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.SECURITY_FOUND.summary,
    '지키리노가 Git 저장소{repositoryLabel}에서 취약점{securityLink}을 감지했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.SECURITY_FOUND.detail,
    '[{branchLabel}∙{securitySummary}]',
  );
  assert.equal(
    koMessages.activity.eventTemplates.COMMENT_ADDED.summary,
    '{userLabel}님이 코멘트{mrId}를 작성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.DIFF_COMMENT_EDITED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 Commit 코멘트{commitSha}를 수정했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.GROUP_MEMBER_ADDED.summary,
    '{userLabel}님이 그룹 멤버를 추가했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.GROUP_MEMBER_ADDED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 그룹 멤버를 추가했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.GROUP_MEMBER_REMOVED.summary,
    '{userLabel}님이 그룹 멤버를 제거했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.GROUP_MEMBER_REMOVED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 그룹 멤버를 제거했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.REPOSITORY_CREATE_REQUESTED.summary,
    '{userLabel}님이 저장소 생성을 요청했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REPOSITORY_CREATE_REQUESTED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 생성을 요청했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.REPOSITORY_APPROVAL.summary,
    '{userLabel}님이 저장소 생성을 승인했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REPOSITORY_APPROVAL.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 생성을 승인했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.REPOSITORY_APPROVAL_REJECT.summary,
    '{userLabel}님이 저장소 생성을 승인 반려했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REPOSITORY_APPROVAL_REJECT.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 생성을 승인 반려했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.REPOSITORY_CANCELED.summary,
    '{userLabel}님이 저장소 생성 요청을 취소했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REPOSITORY_CANCELED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 생성 요청을 취소했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.REPOSITORY_UPDATED.summary,
    '{userLabel}님이 저장소 제목/설명/설정을 저장했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REPOSITORY_UPDATED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 제목/설명/설정을 저장했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TAG_CREATED.summary,
    '{userLabel}님이 태그를 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TAG_CREATED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 태그를 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TAG_DELETED.summary,
    '{userLabel}님이 태그를 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TAG_DELETED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 태그를 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.AI_CODE_REVIEW.summary,
    '{userLabel}님이 AI 코드 리뷰를 남겼습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.AI_CODE_REVIEW.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 AI 코드 리뷰를 남겼습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.PROJECT_CREATED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.PROJECT_CREATED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.PROJECT_APPROVED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 승인했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.PROJECT_APPROVED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 승인했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.PROJECT_REJECT.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 승인 반려했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.PROJECT_REJECT.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 승인 반려했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.PROJECT_CHANGED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.PROJECT_CHANGED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.PROJECT_CANCELED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 요청 취소했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.PROJECT_CANCELED.summary,
    '{userLabel}님이 프로젝트{projectLabel}를 요청 취소했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_CREATED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_CREATED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_DELETED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_DELETED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_CHANGED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_CHANGED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_CLOSED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 완료했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_CLOSED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 티켓{ticketLabel}를 완료했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_COMMENT_CREATED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 댓글{ticketLabel}을 작성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_COMMENT_CREATED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 댓글{ticketLabel}을 작성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_COMMENT_CHANGED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 댓글{ticketLabel}을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_COMMENT_CHANGED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 댓글{ticketLabel}을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TICKET_COMMENT_DELETED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 댓글{ticketLabel}을 수정했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TICKET_COMMENT_DELETED.summary,
    '{userLabel}님이 프로젝트{projectLabel}에서 댓글{ticketLabel}을 수정했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_CREATED.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_CREATED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 테스트 적용 요청{mrId}을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_APPROVED.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 승인했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_APPROVED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 테스트 적용 요청{mrId}을 승인했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_REJECT.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 승인 반려했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_REJECT.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 테스트 적용 요청{mrId}을 승인 반려했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_MERGED.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 병합했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_MERGED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}을 병합했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_CANCELED.summary,
    '{userLabel}님이 테스트 적용 요청 {mrId}을 승인 취소했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_CANCELED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 테스트 적용 요청 {mrId}을 승인 취소했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_CLOSED.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 닫았습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_CLOSED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}을 닫았습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_REQUESTED.summary,
    '테스트 적용 요청{mrId}에서 Rebase가 필요합니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_REQUESTED.summary,
    'Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}에서 Rebase가 필요합니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_CHANGED.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_CHANGED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_SUCCEEDED.summary,
    '테스트 적용 요청{mrId}이 성공했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_SUCCEEDED.summary,
    'Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}이 성공했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.TESTMR_CHECKED.summary,
    '{userLabel}님이 테스트 적용 요청{mrId}을 확인했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.TESTMR_CHECKED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}을 확인했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.ITBPI_SUCCEEDED.summary,
    '테스트 적용 요청{mrId}의 ITBPI가 성공했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.ITBPI_SUCCEEDED.summary,
    'Git 저장소{repositoryLabel}의 테스트 적용 요청{mrId}의 ITBPI가 성공했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.BOARD_CREATED.summary,
    '{userLabel}님이 게시판을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.BOARD_CREATED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 게시판을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.BOARD_CHANGED.summary,
    '{userLabel}님이 게시판을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.BOARD_CHANGED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 게시판을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.BOARD_DELETED.summary,
    '{userLabel}님이 게시판을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.BOARD_DELETED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 게시판을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_CREATED.summary,
    '{userLabel}님이 마일스톤을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_CREATED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 마일스톤을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel}님이 마일스톤을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 마일스톤을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_DELETED.summary,
    '{userLabel}님이 마일스톤을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_DELETED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 마일스톤을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel}님이 마일스톤을 내보냈습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}에서 마일스톤을 내보냈습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.SETTINGS_CHANGED.summary,
    '{userLabel}님이 저장소 설정을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.SETTINGS_CHANGED.summary,
    '{userLabel}님이 Git 저장소{repositoryLabel}의 설정을 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.REPOSITORY_CHANGED.summary,
    '{userLabel}님이 운영관리에서 저장소{repositoryLabel}를 변경했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.REPOSITORY_CHANGED.summary,
    '{userLabel}님이 운영관리에서 저장소{repositoryLabel}를 변경했습니다.',
  );
});

test('activity render type scenarios do not hardcode summaryText for synced activity fixtures', () => {
  assert.doesNotMatch(activityRenderTypeScenarioSource, /summaryText:/);
});
