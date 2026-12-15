'use client';
import { useTranslations } from 'next-intl';
import type { MergeRequestStatus } from '@/types/merge-request';
import { AppIcon } from '@/components/common/icons';
import CommonStatusTag from '@/components/common/shi-tag/status';
import { mrStatusConfig } from '@/lib/constants/mr-status';
import { mrStatusToTone } from '@/lib/utils/status-tag';
import styles from './index.module.css';

export interface MergeRequestStatusTagProps {
  status: MergeRequestStatus;
  bordered?: boolean;
  className?: string;
};

export default function MergeRequestStatusTag({
  status,
  bordered = true,
  className,
}: MergeRequestStatusTagProps) {
  const t = useTranslations('mr');
  const config = mrStatusConfig[status];
  const label = t(config.i18nKey);

  return (
    <CommonStatusTag
      bordered={bordered}
      className={className}
      label={(
        <span className={styles.labelContent}>
          <AppIcon
            name={config.iconName}
            className={styles.icon}
            style={{ color: config.iconColor }}
            aria-hidden='true'
          />
          <span>{label}</span>
        </span>
      )}
      tone={mrStatusToTone(status)}
    />
  );
}
