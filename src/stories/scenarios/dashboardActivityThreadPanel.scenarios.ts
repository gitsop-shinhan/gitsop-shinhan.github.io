import type { DashboardActivityThreadPanelProps } from '@/components/dashboard/dashboard-activity-thread-panel';
import { createDashboardActivityThreadPanelActions } from '@/components/dashboard/dashboard-activity-thread-panel/actions';
import type { ReviewThread } from '@/types/review';
import {
  activityRenderTypeCase1aThreads,
  activityRenderTypeCase1bMrApprovalThreads,
  activityRenderTypeCase1cAiCodeReviewThreads,
  activityRenderTypeCase1bPipelineFailedThreads,
  activityRenderTypeCase2aThreads,
  activityRenderTypeCase2bThreads,
  activityRenderTypeCase2cThreads,
  activityRenderTypeCase2dTicketThreads,
  activityRenderTypeCase2eDiffCommentInlineDiffContextByThreadId,
  activityRenderTypeCase2eDiffCommentThreads,
  activityRenderTypeCase2eLongMarkdownCollapsedThreads,
  activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId,
  activityRenderTypeCase2eMultiReplyCollapsedThreads,
  activityRenderTypeCase2eThreads,
} from './activityRenderTypes.scenarios';

type Scenario = DashboardActivityThreadPanelProps;

const baseActions = createDashboardActivityThreadPanelActions();

const threads: ReviewThread[] = [
  {
    id: 801,
    status: 'open',
    reviews: [
      {
        id: 801,
        parentId: 0,
        mrInfoSeq: '218',
        userId: 'yuna.park',
        userNm: 'Yuna Park',
        reviewText: {
          type: 'COMMITS_PUSHED',
          comment: '[a1b2c3d - Dashboard activity panel 정리]',
          activityTemplate: {
            summaryKey: 'dashboardEventTemplates.COMMITS_PUSHED.summary',
            summaryValues: {
              userLabel: 'Yuna Park',
              repositoryLabel: 'acme/dashboard/web',
              branchLabel: 'feature/dashboard-activity',
              commitSha: 'a1b2c3d',
              commitMessage: 'Dashboard activity panel 정리',
            },
            detailLines: [
              'commit a1b2c3d',
              'branch feature/dashboard-activity',
            ],
          },
        },
        createAt: '2026-03-11T01:10:00Z',
      },
    ],
  },
  {
    id: 802,
    status: 'open',
    reviews: [
      {
        id: 802,
        parentId: 0,
        mrInfoSeq: '219',
        userId: 'sec.bot',
        userNm: '지키리노',
        reviewText: {
          type: 'SECURITY_FOUND',
          comment: 'critical 2개, medium 1개',
          activityTemplate: {
            summaryKey: 'dashboardEventTemplates.SECURITY_FOUND.summary',
            summaryValues: {
              repositoryLabel: 'acme/dashboard/web',
              securityLink: '!219',
              branchLabel: 'release/2026.03',
              securitySummary: 'critical 2개, medium 1개',
            },
            detailLines: [
              'branch release/2026.03',
              'critical 2개, medium 1개',
            ],
          },
        },
        createAt: '2026-03-11T00:30:00Z',
      },
    ],
  },
  {
    id: 803,
    status: 'open',
    reviews: [
      {
        id: 803,
        parentId: 0,
        mrInfoSeq: '220',
        userId: 'minho.lee',
        userNm: 'Minho Lee',
        reviewText: {
          type: 'COMMENT_ADDED',
          comment: 'MR !220 관련해서 branch feature/refactor-dashboard 쪽 확인 부탁드려요.',
        },
        createAt: '2026-03-10T22:00:00Z',
      },
      {
        id: 804,
        parentId: 803,
        mrInfoSeq: '220',
        userId: 'yuna.park',
        userNm: 'Yuna Park',
        reviewText: {
          type: 'COMMENT_EDITED',
          comment: 'commit d4e5f6a 기준으로 수정 반영했습니다.',
        },
        createAt: '2026-03-10T22:25:00Z',
      },
    ],
  },
];

export const dashboardActivityThreadPanelScenarios: {
  happyPath: Scenario;
  emptyResult: Scenario;
  error: Scenario;
  case1a: Scenario;
  case1bMrApproval: Scenario;
  case1bPipelineFailed: Scenario;
  case1cAiCodeReview: Scenario;
  case2a: Scenario;
  case2b: Scenario;
  case2c: Scenario;
  case2dTicket: Scenario;
  case2eMrComment: Scenario;
  case2eDiffComment: Scenario;
  case2eLongMarkdownCollapsed: Scenario;
  case2eMultiReplyCollapsed: Scenario;
  case2e: Scenario;
} = {
  happyPath: {
    title: '최근 활동',
    threads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  emptyResult: {
    title: '최근 활동',
    status: 'ready',
    threads: [],
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  error: {
    title: '최근 활동',
    status: 'error',
    threads: [],
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case1a: {
    title: '최근 활동',
    threads: activityRenderTypeCase1aThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case1bMrApproval: {
    title: '최근 활동',
    threads: activityRenderTypeCase1bMrApprovalThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case1bPipelineFailed: {
    title: '최근 활동',
    threads: activityRenderTypeCase1bPipelineFailedThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case1cAiCodeReview: {
    title: '최근 활동',
    threads: activityRenderTypeCase1cAiCodeReviewThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2a: {
    title: '최근 활동',
    threads: activityRenderTypeCase2aThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2b: {
    title: '최근 활동',
    threads: activityRenderTypeCase2bThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2c: {
    title: '최근 활동',
    threads: activityRenderTypeCase2cThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2dTicket: {
    title: '최근 활동',
    threads: activityRenderTypeCase2dTicketThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2eMrComment: {
    title: '최근 활동',
    threads: activityRenderTypeCase2eMultiReplyCollapsedThreads,
    inlineDiffContextByThreadId: activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId,
    initialCollapsedThreadById: { 916: false },
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2eDiffComment: {
    title: '최근 활동',
    threads: activityRenderTypeCase2eDiffCommentThreads,
    inlineDiffContextByThreadId: activityRenderTypeCase2eDiffCommentInlineDiffContextByThreadId,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2eLongMarkdownCollapsed: {
    title: '최근 활동',
    threads: activityRenderTypeCase2eLongMarkdownCollapsedThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2eMultiReplyCollapsed: {
    title: '최근 활동',
    threads: activityRenderTypeCase2eMultiReplyCollapsedThreads,
    inlineDiffContextByThreadId: activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
  case2e: {
    title: '최근 활동',
    threads: activityRenderTypeCase2eThreads,
    emptyMessage: '표시할 활동이 없습니다.',
    errorMessage: '활동을 불러오지 못했습니다.',
    viewAllLabel: '전체보기',
    currentUserCandidateIds: ['yuna.park'],
    actions: baseActions,
  },
};
