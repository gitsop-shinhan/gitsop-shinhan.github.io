'use client';

import { useTranslations } from 'next-intl';
import type { ApprovalStatus } from '@/types/merge-request';
import CommonStatusTag from '@/components/common/shi-tag/status';
import { approvalStatusToTone } from '@/lib/utils/status-tag';
import styles from './index.module.css';

interface ShiTag_ApprovalStatusProps {
  status: ApprovalStatus;
  className?: string;
}

export default function ShiTag_ApprovalStatus({
  status,
  className,
}: ShiTag_ApprovalStatusProps) {
  const t = useTranslations('mr');

  const i18nKeyMap: Record<ApprovalStatus, string> = {
    approved: 'status.approved',
    pending: 'status.pending',
    changes_requested: 'status.changesRequested',
    blocked: 'status.blocked',
    mergeable: 'status.mergeable',
    unknown: 'status.unknown',
  };
  const approvalStatusClassNameMap: Partial<Record<ApprovalStatus, string>> = {
    approved: styles.approved,
    pending: styles.pending,
    changes_requested: styles.changesRequested,
  };
  const statusClassName = approvalStatusClassNameMap[status];

  const tag = (
    <CommonStatusTag
      className={statusClassName}
      label={t(i18nKeyMap[status])}
      tone={approvalStatusToTone(status)}
    />
  );

  if (!className) {
    return tag;
  }

  return <span className={className}>{tag}</span>;
}

export type { ShiTag_ApprovalStatusProps };
