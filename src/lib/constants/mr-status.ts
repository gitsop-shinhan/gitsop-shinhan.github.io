import { sitePath } from '@/lib/utils/site-path';
import type { AppIconName } from '@/components/common/icons';
import type {
  MergeRequestState,
  MergeRequestStatus,
  PipelineStatus,
  ApprovalStatus,
} from '@/types/merge-request';

// ---------------------------------------------------------------------------
// MR API 코드값 상수
// ---------------------------------------------------------------------------

/** MR 승인 상태 (API approveStatus 코드값) */
export const MR_APPROVE_STATUS = {
  REQUEST: 'R',
  REJECTED: 'R1',
  APPROVED: 'RP',
  MERGED: 'RM',
} as const;

export type MrApproveStatusCode = typeof MR_APPROVE_STATUS[keyof typeof MR_APPROVE_STATUS];

/** MR 상태 (API mrStatus 코드값) */
export const MR_STATUS = {
  OPEN: 'O',
  CLOSED: 'C',
  MERGED: 'M',
} as const;

export type MrStatusCode = typeof MR_STATUS[keyof typeof MR_STATUS];

// ---------------------------------------------------------------------------
// MR 상태 설정
// ---------------------------------------------------------------------------

/**
 * i18nKey는 useTranslations('mr') 기준 상대 경로.
 * 예: i18nKey: 'state.open' → t('state.open')
 */
export const mrStateConfig: Record<
  MergeRequestState,
  {
    color: string;
    i18nKey: string;
    backgroundColor: string;
    iconName: AppIconName;
    iconColor: string;
  }
> = {
  open: {
    color: 'green',
    i18nKey: 'state.open',
    backgroundColor: '#F6FFED',
    iconName: 'PullRequestOutlined',
    iconColor: '#848FA2',
  },
  merged: {
    color: 'purple',
    i18nKey: 'state.merged',
    backgroundColor: '#F9F0FF',
    iconName: 'MergeOutlined',
    iconColor: '#6837B5',
  },
  closed: {
    color: 'red',
    i18nKey: 'state.closed',
    backgroundColor: '#FFF2F0',
    iconName: 'ShiIconPullRequestClosedOutlined',
    iconColor: '#FF4D4F',
  },
  draft: {
    color: 'default',
    i18nKey: 'state.draft',
    backgroundColor: '#FAFAFA',
    iconName: 'ShiIconGitCommitLine',
    iconColor: '#000000',
  },
};

/** MergeRequestStatus('unknown' 포함) 용 확장 설정 */
export const mrStatusConfig: Record<
  MergeRequestStatus,
  {
    color: string;
    i18nKey: string;
    iconName: AppIconName;
    iconColor: string;
  }
> = {
  ...mrStateConfig,
  unknown: {
    color: 'default',
    i18nKey: 'state.unknown',
    iconName: 'QuestionCircleOutlined',
    iconColor: '#6C747E',
  },
};

// ---------------------------------------------------------------------------
// 파이프라인 상태 설정
// ---------------------------------------------------------------------------

export const pipelineStatusConfig: Record<
  PipelineStatus,
  {
    badgeStatus: 'success' | 'error' | 'processing' | 'default' | 'warning';
    i18nKey: string;
    iconName?: AppIconName;
    iconSrc?: string;
    iconColor?: string;
    bgColor: string;
    textColor: string;
  }
> = {
  running: {
    badgeStatus: 'processing',
    i18nKey: 'running',
    iconSrc: sitePath('/assets/images/progress-circle-filled.svg'),
    bgColor: '#E6ECFF',
    textColor: '#354C99',
  },
  passed: {
    badgeStatus: 'success',
    i18nKey: 'passed',
    iconName: 'CheckCircleFilled',
    iconColor: '#237804',
    bgColor: '#D9F7BE',
    textColor: '#237804',
  },
  failed: {
    badgeStatus: 'error',
    i18nKey: 'failed',
    iconName: 'CloseCircleFilled',
    iconColor: '#A8071A',
    bgColor: '#FFCCC7',
    textColor: '#A8071A',
  },
  canceled: {
    badgeStatus: 'warning',
    i18nKey: 'canceled',
    iconSrc: sitePath('/assets/images/stop-circle-filled.svg'),
    bgColor: '#D6DBE1',
    textColor: '#000000',
  },
  pending: {
    badgeStatus: 'default',
    i18nKey: 'pending',
    iconSrc: sitePath('/assets/images/pause-circle-filled.svg'),
    bgColor: '#FFF1B8',
    textColor: '#AD6800',
  },
  manual: {
    badgeStatus: 'default',
    i18nKey: 'manual',
    iconName: 'SettingFilled',
    iconColor: '#000000',
    bgColor: '#D6DBE1',
    textColor: '#000000',
  },
  no_pipeline: {
    badgeStatus: 'default',
    i18nKey: 'pipeline.noPipeline',
    iconSrc: '',
    bgColor: '#F0F0F0',
    textColor: '#6C747E',
  },
};

// ---------------------------------------------------------------------------
// 승인 상태 설정
// ---------------------------------------------------------------------------

export const approvalStatusConfig: Record<
  ApprovalStatus,
  { color: string; i18nKey: string }
> = {
  approved: { color: 'success', i18nKey: 'status.approved' },
  pending: { color: 'default', i18nKey: 'status.pending' },
  changes_requested: { color: 'warning', i18nKey: 'status.changesRequested' },
  blocked: { color: 'error', i18nKey: 'status.blocked' },
  mergeable: { color: 'processing', i18nKey: 'status.mergeable' },
  unknown: { color: 'default', i18nKey: 'status.unknown' },
};
