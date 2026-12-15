import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type {
  DashboardActivityPrimaryTabKey,
  DashboardActivitySecondaryFilterKey,
} from '@/lib/activity/dashboard-filters';
import type { ReviewThread } from '@/types/review';

export type DashboardActivityFeedInfiniteState = {
  hasNextPage: boolean;
  isInitialLoading: boolean;
  isFetchingNextPage: boolean;
  isLoadMoreError: boolean;
};

export type DashboardActivityFeedScreenData = {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  primaryTabs: Array<{
    key: DashboardActivityPrimaryTabKey;
    label: string;
  }>;
  activePrimaryTab: DashboardActivityPrimaryTabKey;
  secondaryFilters?: Array<{
    key: DashboardActivitySecondaryFilterKey;
    label: string;
  }>;
  activeSecondaryFilter?: DashboardActivitySecondaryFilterKey;
  threads: ReviewThread[];
  inlineDiffContextByThreadId?: Record<number, { oldCode: string; newCode: string }>;
  initialCollapsedThreadById?: Record<number, boolean>;
  emptyMessage: string;
  errorMessage: string;
  retryLabel: string;
  currentUserCandidateIds?: string[];
  infinite: DashboardActivityFeedInfiniteState;
  panelStatus?: 'ready' | 'loading' | 'error';
};
