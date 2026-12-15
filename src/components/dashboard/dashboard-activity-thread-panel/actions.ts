import type {
  ActivityObjectClickPayload,
} from '@/components/common/reviews/review-thread-list/types';

export type DashboardActivityThreadPanelActions = {
  onViewAll?: () => Promise<void> | void;
  onActivityObjectClick?: (payload: ActivityObjectClickPayload) => Promise<void> | void;
};

export const createDashboardActivityThreadPanelActions = (
  overrides: Partial<DashboardActivityThreadPanelActions> = {},
): DashboardActivityThreadPanelActions => ({
  onViewAll: async () => {},
  onActivityObjectClick: async () => {},
  ...overrides,
});
