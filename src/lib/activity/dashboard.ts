import { normalizeActivityToken } from '@/lib/activity/feed';
import { resolveDashboardActivityTemplateLabels } from '@/lib/activity/dashboard-activity-context';
import {
  type ActivityPipelineInfo,
  mapActivityListToReviewData,
  type ActivitySecurityPipelineInfo,
  type ActivityListItem,
} from '@/lib/activity/review-threads';
import type { ActivitySummaryVariant } from '@/lib/activity/template-keys';
import type { ReviewThread } from '@/types/review';

export type DashboardActivityApiItem = ActivityListItem;
export type DashboardActivityThreadSortKey = 'time' | 'type';
export type DashboardActivityThreadMapOptions = {
  repositoryLabelByProjectId?: Record<number, string>;
  pmsProjectLabelByProjectId?: Record<number, string>;
  pmsTicketLabelByTaskId?: Record<number, string>;
  pmsTicketProjectLabelByTaskId?: Record<number, string>;
  pmsTicketProjectIdByTaskId?: Record<number, number>;
  pmsProjectIdByMilestoneTaskId?: Record<number, number>;
  pmsLabelByTaskId?: Record<number, string>;
  milestoneLabelByTaskId?: Record<number, string>;
  milestoneIdByTaskId?: Record<number, number>;
  latestPipelineByProjectId?: Record<number, ActivityPipelineInfo>;
  securityPipelineByProjectId?: Record<number, ActivitySecurityPipelineInfo>;
  securityBranchNameByProjectIdAndMrInfoSeq?: Record<string, string>;
  securitySummaryByProjectIdAndMrInfoSeq?: Record<string, string>;
  summaryVariant?: ActivitySummaryVariant;
};

const toTimestamp = (value?: string) => {
  if (!value) {
    return 0;
  }
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const resolveActivitySortType = (eventType?: string) => {
  const normalizedEventType = normalizeActivityToken(eventType);
  if (normalizedEventType.includes('COMMENT')) {
    return 'comment';
  }
  if (normalizedEventType.includes('COMMIT') || normalizedEventType.includes('BRANCH')) {
    return 'commit';
  }
  if (normalizedEventType.includes('ISSUE')) {
    return 'issue';
  }
  return 'mr';
};

export const mapDashboardActivityThreads = (
  activityList: DashboardActivityApiItem[] = [],
  options: DashboardActivityThreadMapOptions = {},
): ReviewThread[] => (
  mapActivityListToReviewData(activityList, {
    context: {
      fallbackMrInfoSeq: '',
      summaryVariant: options.summaryVariant ?? 'base',
    },
    resolveContext: (item) => {
      const object = String(item.object ?? '').trim().toUpperCase();
      const isTaskLinkedProjectActivity =
        object === 'TICKET'
        || object === 'TICKET_COMMENT'
        || object === 'MILESTONE';
      const projectId = typeof item.projectId === 'number' ? item.projectId : Number(item.projectId);
      const mrInfoSeq = String(item.mrInfoSeq ?? '').trim();
      const securityKey = Number.isFinite(projectId) && projectId > 0 && mrInfoSeq
        ? `${String(projectId)}:${mrInfoSeq}`
        : '';
      if ((!Number.isFinite(projectId) || projectId <= 0) && !isTaskLinkedProjectActivity) {
        return undefined;
      }

      return {
        projectId: Number.isFinite(projectId) && projectId > 0 ? projectId : undefined,
        repositoryLabel: options.repositoryLabelByProjectId?.[projectId],
        latestPipeline: options.latestPipelineByProjectId?.[projectId],
        latestSecurityPipeline: options.securityPipelineByProjectId?.[projectId],
        branchName: options.securityBranchNameByProjectIdAndMrInfoSeq?.[securityKey],
        securitySummary: options.securitySummaryByProjectIdAndMrInfoSeq?.[securityKey],
        ...resolveDashboardActivityTemplateLabels(item, {
          projectLabels: options.pmsProjectLabelByProjectId,
          ticketLabels: options.pmsTicketLabelByTaskId,
          ticketProjectLabelsByTaskId: options.pmsTicketProjectLabelByTaskId,
          ticketProjectIdsByTaskId: options.pmsTicketProjectIdByTaskId,
          milestoneProjectIdsByTaskId: options.pmsProjectIdByMilestoneTaskId,
          pmsLabelsByTaskId: options.pmsLabelByTaskId,
          milestoneLabelsByTaskId: options.milestoneLabelByTaskId,
          milestoneIdsByTaskId: options.milestoneIdByTaskId,
        }),
      };
    },
    fallbackReviewIdStart: 700000,
  }).threads
);

export const sortDashboardActivityThreads = (
  threads: ReviewThread[],
  sortKey: DashboardActivityThreadSortKey,
) => {
  const copied = [...threads];

  if (sortKey === 'type') {
    return copied.sort((left, right) => {
      const leftType = resolveActivitySortType(left.reviews[left.reviews.length - 1]?.reviewText?.type);
      const rightType = resolveActivitySortType(right.reviews[right.reviews.length - 1]?.reviewText?.type);
      return leftType.localeCompare(rightType);
    });
  }

  return copied.sort((left, right) => {
    const leftTime = toTimestamp(left.reviews[left.reviews.length - 1]?.createAt);
    const rightTime = toTimestamp(right.reviews[right.reviews.length - 1]?.createAt);
    return rightTime - leftTime;
  });
};
