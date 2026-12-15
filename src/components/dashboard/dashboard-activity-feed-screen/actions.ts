import type {
  ActivityObjectClickPayload,
} from '@/components/common/reviews/review-thread-list/types';
import type {
  DashboardActivityPrimaryTabKey,
  DashboardActivitySecondaryFilterKey,
} from '@/lib/activity/dashboard-filters';

export type DashboardActivityFeedScreenActions = {
  onSelectPrimaryTab: (tabKey: DashboardActivityPrimaryTabKey) => Promise<void> | void;
  onSelectSecondaryFilter?: (filterKey: DashboardActivitySecondaryFilterKey) => Promise<void> | void;
  onLoadMore: () => Promise<void> | void;
  onActivityObjectClick?: (payload: ActivityObjectClickPayload) => Promise<void> | void;
};

export const createDashboardActivityFeedScreenActions = (
  overrides: Partial<DashboardActivityFeedScreenActions> = {},
): DashboardActivityFeedScreenActions => ({
  onSelectPrimaryTab: async () => {},
  onSelectSecondaryFilter: async () => {},
  onLoadMore: async () => {},
  onActivityObjectClick: async () => {},
  ...overrides,
});
