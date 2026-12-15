'use client';

import type { CSSProperties } from 'react';
import { Badge, Button, Divider, Typography, theme } from 'antd';
import { useTranslations } from 'next-intl';
import type { ListMRItemData } from '@/types/merge-request';
import type { ApprovalStatus } from '@/types/merge-request';
import { pipelineStatusConfig } from '@/lib/constants/mr-status';
import ShiTag_Labels from '@/components/common/shi-tag/labels';
import styles from './index.module.css';

const { Text } = Typography;

type CardCase = 'mergeable' | 'pendingApproval' | 'approvalNeeded' | 'rejected' | 'unknown';
type TranslateFn = ReturnType<typeof useTranslations>;

type ExtendedToken = ReturnType<typeof theme.useToken>['token'] & {
  colorBgCard?: string;
  borderRadiusXXLG?: number;
  boxShadowSecondary?: string;
  boxShadowTertiary?: string;
  green8?: string;
  gold8?: string;
  red8?: string;
};

const STATUS_CLASS_MAP: Record<CardCase, string> = {
  mergeable: styles.statusMergeable,
  pendingApproval: styles.statusPendingApproval,
  approvalNeeded: styles.statusApprovalNeeded,
  rejected: styles.statusRejected,
  unknown: styles.statusUnknown,
};

const PROGRESS_CLASS_MAP: Record<CardCase, string> = {
  mergeable: styles.progressDefault,
  pendingApproval: styles.progressPendingApproval,
  approvalNeeded: styles.progressApprovalNeeded,
  rejected: styles.progressRejected,
  unknown: styles.progressDefault,
};

const joinClassNames = (...classNames: Array<string | false | null | undefined>) =>
  classNames.filter(Boolean).join(' ');

const fallbackCaseByStatus = (status?: ApprovalStatus): CardCase => {
  switch (status) {
    case 'approved':
    case 'mergeable':
      return 'mergeable';
    case 'changes_requested':
    case 'blocked':
      return 'rejected';
    case 'pending':
      return 'pendingApproval';
    case 'unknown':
    default:
      return 'unknown';
  }
};

const resolveCardCase = (
  buttonText: string | undefined,
  status: ApprovalStatus | undefined,
  t: TranslateFn,
): CardCase => {
  const buttonCaseMap: Array<[string, CardCase]> = [
    [t('myMR.buttonMergeable'), 'mergeable'],
    [t('myMR.buttonPendingApproval'), 'pendingApproval'],
    [t('myMR.buttonApprovalNeeded'), 'approvalNeeded'],
    [t('myMR.buttonRejected'), 'rejected'],
  ];

  const matchedCase = buttonCaseMap.find(([label]) => label === buttonText)?.[1];
  if (matchedCase) {
    return matchedCase;
  }

  return fallbackCaseByStatus(status);
};

const resolveStatusLabel = (
  cardCase: CardCase,
  t: TranslateFn,
) => {
  switch (cardCase) {
    case 'mergeable':
      return t('myMR.cardStatus.mergeable');
    case 'approvalNeeded':
      return t('myMR.cardStatus.approvalNeeded');
    case 'pendingApproval':
      return t('myMR.cardStatus.pendingApproval');
    case 'rejected':
      return t('myMR.cardStatus.rejected');
    case 'unknown':
    default:
      return t('myMR.cardStatus.unknown');
  }
};

const shouldShowProgress = (cardCase: CardCase, progress: string | undefined) => {
  if (!progress) {
    return false;
  }

  switch (cardCase) {
    case 'pendingApproval':
      return true;
    case 'approvalNeeded':
    case 'mergeable':
    case 'rejected':
    case 'unknown':
    default:
      return false;
  }
};

interface ShiCard_MyMRProps {
  data: ListMRItemData;
  buttonText?: string;
  buttonDisabled?: boolean;
  onClick?: () => void;
  onButtonClick?: () => void;
}

export default function ShiCard_MyMR({
  data,
  buttonText,
  buttonDisabled = false,
  onClick,
  onButtonClick,
}: ShiCard_MyMRProps) {
  const t = useTranslations('mr');
  const { token: rawToken } = theme.useToken();
  const token = rawToken as ExtendedToken;

  const pipelineConfig = data.pipelineStatus
    ? pipelineStatusConfig[data.pipelineStatus]
    : null;
  const cardCase = resolveCardCase(buttonText, data.approvalStatus, t);
  const statusLabel = resolveStatusLabel(cardCase, t);
  const showProgress = shouldShowProgress(cardCase, data.approvalProgress);
  const projectLineHeight = token.fontSizeLG * token.lineHeightLG;
  const titleLineHeight = Number(token.fontSizeHeading5) * token.lineHeightHeading5;
  const metaLineHeight = token.fontSize * token.lineHeight;
  const timeLineHeight = token.fontSizeSM * token.lineHeightSM;
  const cardStyle: CSSProperties = {
    ['--shi-my-mr-bg' as string]: token.colorBgCard ?? token.colorBgContainer,
    ['--shi-my-mr-radius' as string]: `${token.borderRadiusXXLG ?? token.borderRadiusLG}px`,
    ['--shi-my-mr-shadow' as string]: token.boxShadowTertiary ?? token.boxShadowSecondary ?? 'var(--shadow-dropdown)',
    ['--shi-my-mr-shadow-hover' as string]: token.boxShadowSecondary ?? 'var(--shadow-dropdown)',
    ['--shi-my-mr-divider' as string]: token.colorSplit,
    ['--shi-my-mr-text' as string]: token.colorText,
    ['--shi-my-mr-text-secondary' as string]: token.colorTextSecondary,
    ['--shi-my-mr-text-tertiary' as string]: token.colorTextTertiary,
    ['--shi-my-mr-primary' as string]: token.colorPrimaryText,
    ['--shi-my-mr-success' as string]: token.green8 ?? token.colorSuccessText,
    ['--shi-my-mr-warning' as string]: token.gold8 ?? token.colorWarningText,
    ['--shi-my-mr-error' as string]: token.red8 ?? token.colorErrorText,
    ['--shi-my-mr-project-size' as string]: `${token.fontSizeLG}px`,
    ['--shi-my-mr-project-line' as string]: `${projectLineHeight}px`,
    ['--shi-my-mr-project-weight' as string]: `${token.fontWeightStrong - 100}`,
    ['--shi-my-mr-title-size' as string]: `${token.fontSizeHeading5}px`,
    ['--shi-my-mr-title-line' as string]: `${titleLineHeight}px`,
    ['--shi-my-mr-title-weight' as string]: `${token.fontWeightStrong}`,
    ['--shi-my-mr-meta-size' as string]: `${token.fontSize}px`,
    ['--shi-my-mr-meta-line' as string]: `${metaLineHeight}px`,
    ['--shi-my-mr-meta-weight' as string]: `${token.fontWeightStrong}`,
    ['--shi-my-mr-time-size' as string]: `${token.fontSizeSM}px`,
    ['--shi-my-mr-time-line' as string]: `${timeLineHeight}px`,
    ['--shi-my-mr-button-radius' as string]: `${token.borderRadiusLG}px`,
  };

  return (
    <div
      className={joinClassNames(styles.card, onClick && styles.clickable)}
      onClick={onClick}
      style={cardStyle}
    >
      <div className={styles.header}>
        <Text className={styles.projectName}>
          {data.projectName}
        </Text>
        <Text
          className={styles.title}
          ellipsis
        >
          {data.title}
        </Text>
      </div>

      <div className={styles.branchRow}>
        <ShiTag_Labels
          className={styles.branchPair}
          sourceBranch={data.sourceBranch}
          targetBranch={data.targetBranch}
        />
      </div>

      <Divider className={styles.divider} />

      <div className={styles.footer}>
        <div className={styles.footerMeta}>
          <div className={styles.metaSlot}>
            {pipelineConfig && data.pipelineStatus && (
              <span className={styles.pipelineDot}>
                <Badge
                  status={pipelineConfig.badgeStatus}
                  text=""
                />
              </span>
            )}
          </div>
          <div className={styles.statusGroup}>
            <Text className={joinClassNames(styles.statusText, STATUS_CLASS_MAP[cardCase])}>
              {statusLabel}
            </Text>
            {showProgress && (
              <Text className={joinClassNames(styles.approvalProgress, PROGRESS_CLASS_MAP[cardCase])}>
                {data.approvalProgress}
              </Text>
            )}
          </div>
          <Text className={styles.updatedAt}>
            {data.updatedAt}
          </Text>
        </div>

        {buttonText && (
          <div className={styles.footerAction}>
            <Button
              type="primary"
              className={styles.actionButton}
              disabled={buttonDisabled}
              onClick={(e) => {
                e.stopPropagation();
                onButtonClick?.();
              }}
            >
              {buttonText}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export type { ShiCard_MyMRProps };
