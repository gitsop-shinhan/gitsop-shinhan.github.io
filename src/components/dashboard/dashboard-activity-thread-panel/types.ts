import type { DashboardActivityThreadPanelActions } from './actions';
import type { ReviewThread } from '@/types/review';

export type DashboardActivityThreadPanelStatus = 'ready' | 'loading' | 'error';

export type DashboardActivityThreadPanelProps = {
  title?: string;
  status?: DashboardActivityThreadPanelStatus;
  threads?: ReviewThread[];
  inlineDiffContextByThreadId?: Record<number, { oldCode: string; newCode: string }>;
  initialCollapsedThreadById?: Record<number, boolean>;
  emptyMessage?: string;
  errorMessage?: string;
  viewAllLabel?: string;
  currentUserCandidateIds?: string[];
  className?: string;
  actions?: DashboardActivityThreadPanelActions;
};
