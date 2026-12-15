import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { resolveActivityRenderLayout } from '../../lib/activity/activity-render-rules.ts';
import type { ReviewThread } from '../../types/review';
import {
  activityRenderTypeCase1aThreads,
  activityRenderTypeCase1bMrApprovalThreads,
  activityRenderTypeCase1bPipelineFailedThreads,
  activityRenderTypeCase1cAiCodeReviewThreads,
  activityRenderTypeCase2dTicketThreads,
  activityRenderTypeCase2eDiffCommentThreads,
  activityRenderTypeCase2eLongMarkdownCollapsedThreads,
  activityRenderTypeCase2eMrCommentThreads,
} from '../scenarios/activityRenderTypes.scenarios.ts';

const feedStorySource = readFileSync(
  join(process.cwd(), 'src/stories/dashboard/DashboardActivityFeedScreen.stories.tsx'),
  'utf8',
);

const threadStorySource = readFileSync(
  join(process.cwd(), 'src/stories/dashboard/DashboardActivityThreadPanel.stories.tsx'),
  'utf8',
);

const feedScenariosSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/dashboardActivityFeedScreen.scenarios.ts'),
  'utf8',
);

const threadScenariosSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/dashboardActivityThreadPanel.scenarios.ts'),
  'utf8',
);

const feedScreenComponentSource = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-feed-screen/index.tsx'),
  'utf8',
);

const threadPanelComponentSource = readFileSync(
  join(process.cwd(), 'src/components/dashboard/dashboard-activity-thread-panel/index.tsx'),
  'utf8',
);

const resolveThreadLayout = (thread: ReviewThread) => {
  const rootReview = thread.reviews[0];
  const activityTemplate = rootReview.reviewText?.activityTemplate;
  const layout = resolveActivityRenderLayout({
    preset: 'dashboardFeed',
    eventCode: rootReview.reviewText?.type,
    actorName: rootReview.userNm,
    userId: rootReview.userId,
    actor: activityTemplate?.actor,
    object: activityTemplate?.object,
    action: activityTemplate?.action,
    context: activityTemplate?.context,
    hasExplicitComment: activityTemplate?.hasExplicitComment,
    hasBody: Boolean(rootReview.reviewText?.comment),
    hasDetailLines: Boolean(activityTemplate?.detailLines?.length),
    hasInlineDiff: Boolean(thread.position),
    hasReplies: thread.reviews.length > 1,
  });

  assert.ok(layout);
  return layout;
};

test('dashboard activity stories use figma-aligned 1a-2e names', () => {
  assert.match(feedStorySource, /export const Case1A:/);
  assert.match(feedStorySource, /export const Case1BMrApproval:/);
  assert.match(feedStorySource, /export const Case1BPipelineFailed:/);
  assert.match(feedStorySource, /export const Case1CAiCodeReview:/);
  assert.match(feedStorySource, /export const Case2A:/);
  assert.match(feedStorySource, /export const Case2B:/);
  assert.match(feedStorySource, /export const Case2C:/);
  assert.match(feedStorySource, /export const Case2DTicket:/);
  assert.match(feedStorySource, /export const Case2EMrComment:/);
  assert.match(feedStorySource, /export const Case2EDiffComment:/);
  assert.match(feedStorySource, /export const Case2ELongMarkdownCollapsed:/);
  assert.match(feedStorySource, /export const Case2E:/);

  assert.match(threadStorySource, /export const Case1A:/);
  assert.match(threadStorySource, /export const Case1BMrApproval:/);
  assert.match(threadStorySource, /export const Case1BPipelineFailed:/);
  assert.match(threadStorySource, /export const Case1CAiCodeReview:/);
  assert.match(threadStorySource, /export const Case2A:/);
  assert.match(threadStorySource, /export const Case2B:/);
  assert.match(threadStorySource, /export const Case2C:/);
  assert.match(threadStorySource, /export const Case2DTicket:/);
  assert.match(threadStorySource, /export const Case2EMrComment:/);
  assert.match(threadStorySource, /export const Case2EDiffComment:/);
  assert.match(threadStorySource, /export const Case2ELongMarkdownCollapsed:/);
  assert.match(threadStorySource, /export const Case2E:/);

  assert.doesNotMatch(feedStorySource, /CaseSystemGeneral|CaseSystemSpecific|CaseCommentCommit|CaseCommentPipeline|CaseCommentSecurity|CaseCommentTicket|CaseCommentUser|CaseCommentMrUser|CaseCommentDiffUser|CaseLongMarkdown/);
  assert.doesNotMatch(threadStorySource, /CaseSystemGeneral|CaseSystemSpecific|CaseCommentCommit|CaseCommentPipeline|CaseCommentSecurity|CaseCommentTicket|CaseCommentUser|CaseCommentMrUser|CaseCommentDiffUser|CaseLongMarkdown/);
});

test('dashboard activity scenario catalogs expose case1a-style keys', () => {
  assert.match(feedScenariosSource, /case1a:/);
  assert.match(feedScenariosSource, /case1bMrApproval:/);
  assert.match(feedScenariosSource, /case1bPipelineFailed:/);
  assert.match(feedScenariosSource, /case1cAiCodeReview:/);
  assert.match(feedScenariosSource, /case2a:/);
  assert.match(feedScenariosSource, /case2b:/);
  assert.match(feedScenariosSource, /case2c:/);
  assert.match(feedScenariosSource, /case2dTicket:/);
  assert.match(feedScenariosSource, /case2eMrComment:/);
  assert.match(feedScenariosSource, /case2eDiffComment:/);
  assert.match(feedScenariosSource, /case2eLongMarkdownCollapsed:/);
  assert.match(feedScenariosSource, /case2e:/);

  assert.match(threadScenariosSource, /case1a:/);
  assert.match(threadScenariosSource, /case1bMrApproval:/);
  assert.match(threadScenariosSource, /case1bPipelineFailed:/);
  assert.match(threadScenariosSource, /case1cAiCodeReview:/);
  assert.match(threadScenariosSource, /case2a:/);
  assert.match(threadScenariosSource, /case2b:/);
  assert.match(threadScenariosSource, /case2c:/);
  assert.match(threadScenariosSource, /case2dTicket:/);
  assert.match(threadScenariosSource, /case2eMrComment:/);
  assert.match(threadScenariosSource, /case2eDiffComment:/);
  assert.match(threadScenariosSource, /case2eLongMarkdownCollapsed:/);
  assert.match(threadScenariosSource, /case2e:/);

  assert.doesNotMatch(feedScenariosSource, /caseSystemGeneral|caseSystemSpecific|caseCommentCommit|caseCommentPipeline|caseCommentSecurity|caseCommentTicket|caseCommentUser|caseCommentMrUser|caseCommentDiffUser|caseLongMarkdown/);
  assert.doesNotMatch(threadScenariosSource, /caseSystemGeneral|caseSystemSpecific|caseCommentCommit|caseCommentPipeline|caseCommentSecurity|caseCommentTicket|caseCommentUser|caseCommentMrUser|caseCommentDiffUser|caseLongMarkdown/);
});

test('case2eMrComment stories point to the collapsed multi-reply review fixture for figma parity', () => {
  assert.match(feedScenariosSource, /case2eMrComment:\s*createScenario\(activityRenderTypeCase2eMultiReplyCollapsedThreads,\s*\{/);
  assert.match(feedScenariosSource, /case2eMrComment:[\s\S]*inlineDiffContextByThreadId:\s*activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId/);
  assert.match(feedScenariosSource, /case2eMrComment:[\s\S]*initialCollapsedThreadById:\s*\{\s*916:\s*false\s*\}/);
  assert.match(threadScenariosSource, /case2eMrComment:\s*\{[\s\S]*threads:\s*activityRenderTypeCase2eMultiReplyCollapsedThreads,/);
  assert.match(threadScenariosSource, /case2eMrComment:[\s\S]*inlineDiffContextByThreadId:\s*activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId/);
  assert.match(threadScenariosSource, /case2eMrComment:[\s\S]*initialCollapsedThreadById:\s*\{\s*916:\s*false\s*\}/);
  assert.match(feedScenariosSource, /activityRenderTypeCase2eMultiReplyCollapsedThreads/);
});

test('collapsed multi-reply fixture uses the diff-comment template mapping instead of a handwritten summary string', () => {
  const fixtureSource = readFileSync(
    join(process.cwd(), 'src/stories/scenarios/activityRenderTypes.scenarios.ts'),
    'utf8',
  );

  assert.match(fixtureSource, /type:\s*'DIFF_COMMENT_ADDED'/);
  assert.match(fixtureSource, /summaryKey:\s*'dashboardEventTemplates\.DIFF_COMMENT_ADDED\.summary'/);
  assert.doesNotMatch(fixtureSource, /summaryText:\s*'김신한님이 commit 코멘트 7e14d754를 작성했습니다\.'/);
});

test('named dashboard activity fixtures resolve to their advertised render layouts', () => {
  const case1aLayout = resolveThreadLayout(activityRenderTypeCase1aThreads[0]);
  assert.equal(case1aLayout.renderType, '1a');
  assert.equal(case1aLayout.variant, 'systemGeneral');

  const case1bMrApprovalLayout = resolveThreadLayout(activityRenderTypeCase1bMrApprovalThreads[0]);
  assert.equal(case1bMrApprovalLayout.renderType, '1b');
  assert.equal(case1bMrApprovalLayout.variant, 'mrApproval');

  const case1bPipelineFailedLayout = resolveThreadLayout(activityRenderTypeCase1bPipelineFailedThreads[0]);
  assert.equal(case1bPipelineFailedLayout.renderType, '1b');
  assert.equal(case1bPipelineFailedLayout.variant, 'pipelineFailed');

  const case1cAiCodeReviewLayout = resolveThreadLayout(activityRenderTypeCase1cAiCodeReviewThreads[0]);
  assert.equal(case1cAiCodeReviewLayout.renderType, '1c');
  assert.equal(case1cAiCodeReviewLayout.variant, 'aiCodeReview');

  const case2dTicketLayout = resolveThreadLayout(activityRenderTypeCase2dTicketThreads[0]);
  assert.equal(case2dTicketLayout.renderType, '2d');
  assert.equal(case2dTicketLayout.variant, 'ticketChange');

  const case2eMrCommentLayout = resolveThreadLayout(activityRenderTypeCase2eMrCommentThreads[0]);
  assert.equal(case2eMrCommentLayout.renderType, '2e');
  assert.equal(case2eMrCommentLayout.variant, 'mrComment');

  const case2eDiffCommentLayout = resolveThreadLayout(activityRenderTypeCase2eDiffCommentThreads[0]);
  assert.equal(case2eDiffCommentLayout.renderType, '2e');
  assert.equal(case2eDiffCommentLayout.variant, 'diffComment');

  const case2eLongMarkdownCollapsedLayout = resolveThreadLayout(
    activityRenderTypeCase2eLongMarkdownCollapsedThreads[0],
  );
  assert.equal(case2eLongMarkdownCollapsedLayout.renderType, '2e');
  assert.equal(case2eLongMarkdownCollapsedLayout.surface, 'threadCard');
});

test('dashboard diff-comment scenarios carry inline diff context required by ReviewThreadList', () => {
  assert.match(
    feedScenariosSource,
    /inlineDiffContextByThreadId:\s*activityRenderTypeCase2eDiffCommentInlineDiffContextByThreadId/,
  );
  assert.match(
    threadScenariosSource,
    /inlineDiffContextByThreadId:\s*activityRenderTypeCase2eDiffCommentInlineDiffContextByThreadId/,
  );
  assert.match(
    feedScreenComponentSource,
    /inlineDiffContextByThreadId=\{data\.inlineDiffContextByThreadId\}/,
  );
  assert.match(
    threadPanelComponentSource,
    /inlineDiffContextByThreadId=\{inlineDiffContextByThreadId\}/,
  );
});
