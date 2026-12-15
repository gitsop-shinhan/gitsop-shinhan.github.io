import type {
  ForestQuarterPeriod,
  MyForestPanelData,
} from '@/lib/dashboard/my-forest';
import type { DashboardPersonalPanelActions } from './actions';

export type DashboardPersonalPanelViewKey = 'forest' | 'gamification';

export type DashboardPersonalPanelStatus = 'ready' | 'loading' | 'empty' | 'error';

export type DashboardPersonalPanelNoticeModalLabels = {
  title?: string;
  listEmptyMessage?: string;
  listErrorMessage?: string;
  detailErrorMessage?: string;
  backButtonAriaLabel?: string;
};

export type DashboardPersonalPanelProps = {
  activeViewKey?: DashboardPersonalPanelViewKey;
  initialTutorialOpen?: boolean;
  onToggleView?: () => void;
  className?: string;
  userId?: string;
  initialViewKey?: DashboardPersonalPanelViewKey;
  initialPeriod?: ForestQuarterPeriod;
  title?: string;
  switchLabel?: string;
  noticeLabel?: string;
  previousQuarterAriaLabel?: string;
  nextQuarterAriaLabel?: string;
  emptyMessage?: string;
  errorMessage?: string;
  loadingMessage?: string;
  noticeModalLabels?: DashboardPersonalPanelNoticeModalLabels;
  data?: MyForestPanelData;
  actions?: DashboardPersonalPanelActions;
};
