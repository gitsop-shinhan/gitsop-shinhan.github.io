import type { DashboardActivityFeedScreenData } from '@/components/dashboard/dashboard-activity-feed-screen';
import { createDashboardActivityFeedScreenActions } from '@/components/dashboard/dashboard-activity-feed-screen/actions';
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

type Scenario = {
  data: DashboardActivityFeedScreenData;
  actions: ReturnType<typeof createDashboardActivityFeedScreenActions>;
};

const baseActions = createDashboardActivityFeedScreenActions();

const baseData: Omit<DashboardActivityFeedScreenData, 'threads' | 'panelStatus'> = {
  breadcrumbItems: [
    { label: 'Home', href: '/og/acme' },
    { label: 'Activity' },
  ],
  title: 'Activity',
  primaryTabs: [
    { key: 'all', label: 'All' },
    { key: 'git', label: 'Git Repository Activity' },
    { key: 'project', label: 'Project Activity' },
  ],
  activePrimaryTab: 'all',
  secondaryFilters: [
    { key: 'all', label: 'All' },
    { key: 'mr', label: 'MR' },
    { key: 'pipeline', label: 'Pipeline' },
    { key: 'comment', label: 'Comment' },
  ],
  activeSecondaryFilter: 'all',
  emptyMessage: 'No activity',
  errorMessage: 'Failed to load activity.',
  retryLabel: 'Retry',
  currentUserCandidateIds: ['haejin.kim'],
  infinite: {
    hasNextPage: false,
    isInitialLoading: false,
    isFetchingNextPage: false,
    isLoadMoreError: false,
  },
};

const createScenario = (threadsForScenario: ReviewThread[], overrides: Partial<DashboardActivityFeedScreenData> = {}): Scenario => ({
  data: {
    ...baseData,
    threads: threadsForScenario,
    panelStatus: 'ready',
    ...overrides,
  },
  actions: baseActions,
});

const threads: ReviewThread[] = [
  activityRenderTypeCase1aThreads[0],
  activityRenderTypeCase2aThreads[0],
  activityRenderTypeCase2cThreads[0],
];

export const dashboardActivityFeedScreenScenarios: {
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
  happyPath: createScenario(threads, {
    infinite: {
      hasNextPage: true,
      isInitialLoading: false,
      isFetchingNextPage: false,
      isLoadMoreError: false,
    },
  }),
  emptyResult: {
    data: {
      ...baseData,
      activePrimaryTab: 'git',
      threads: [],
      panelStatus: 'ready',
    },
    actions: baseActions,
  },
  error: {
    data: {
      ...baseData,
      activePrimaryTab: 'project',
      threads: [],
      panelStatus: 'error',
    },
    actions: baseActions,
  },
  case1a: createScenario(activityRenderTypeCase1aThreads),
  case1bMrApproval: createScenario(activityRenderTypeCase1bMrApprovalThreads),
  case1bPipelineFailed: createScenario(activityRenderTypeCase1bPipelineFailedThreads),
  case1cAiCodeReview: createScenario(activityRenderTypeCase1cAiCodeReviewThreads),
  case2a: createScenario(activityRenderTypeCase2aThreads),
  case2b: createScenario(activityRenderTypeCase2bThreads),
  case2c: createScenario(activityRenderTypeCase2cThreads),
  case2dTicket: createScenario(activityRenderTypeCase2dTicketThreads),
  case2eMrComment: createScenario(activityRenderTypeCase2eMultiReplyCollapsedThreads, {
    inlineDiffContextByThreadId: activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId,
    initialCollapsedThreadById: { 916: false },
  }),
  case2eDiffComment: createScenario(activityRenderTypeCase2eDiffCommentThreads, {
    inlineDiffContextByThreadId: activityRenderTypeCase2eDiffCommentInlineDiffContextByThreadId,
  }),
  case2eLongMarkdownCollapsed: createScenario(activityRenderTypeCase2eLongMarkdownCollapsedThreads),
  case2eMultiReplyCollapsed: createScenario(activityRenderTypeCase2eMultiReplyCollapsedThreads, {
    inlineDiffContextByThreadId: activityRenderTypeCase2eMultiReplyCollapsedInlineDiffContextByThreadId,
  }),
  case2e: createScenario(activityRenderTypeCase2eThreads),
};
